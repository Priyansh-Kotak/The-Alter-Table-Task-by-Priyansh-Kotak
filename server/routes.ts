/**
 * API ROUTES
 * 
 * This file defines all the API endpoints for the analytics engine.
 * Each route handles specific functionality like authentication, event collection, and analytics.
 * 
 * For Node.js beginners:
 * - Routes define what happens when someone visits a URL (endpoint)
 * - app.get() handles GET requests (retrieving data)
 * - app.post() handles POST requests (sending/creating data)
 * - Middleware functions run before route handlers (for auth, validation, etc.)
 */

import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";

import { storage } from "./storage";
import { setupAuth, requireAuth, getAuthUser } from "./auth";
import { redisClient, cache, cacheKeys } from "./redis";
import {
  generateApiKey,
  hashApiKey,
  verifyApiKey,
  getClientIp,
  parseUserAgent,
  errorResponse,
  successResponse,
} from "./utils";
import { insertAppSchema, insertEventSchema, type ApiKey } from "@shared/schema";

/**
 * API KEY AUTHENTICATION MIDDLEWARE
 * 
 * This middleware validates API keys sent in the request header.
 * Used for protecting the event collection endpoint.
 * 
 * Clients must send: Authorization: Bearer <api-key>
 */
async function authenticateApiKey(req: Request, res: Response, next: any) {
  try {
    // Extract API key from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errorResponse(res, 401, "Missing or invalid Authorization header. Use: Authorization: Bearer <your-api-key>");
    }

    const apiKey = authHeader.substring(7); // Remove "Bearer " prefix

    // Get all active API keys and verify against each one
    // Note: bcrypt hashes include random salt, so we can't do direct hash lookup
    // We must use bcrypt.compare() to verify the key
    const activeKeys = await storage.getAllActiveApiKeys();
    
    let validKey: ApiKey | null = null;

    for (const key of activeKeys) {
      // Verify this key matches the provided API key
      const isValid = await verifyApiKey(apiKey, key.keyHash);
      
      if (isValid) {
        // Check expiration
        if (key.expiresAt && new Date(key.expiresAt) < new Date()) {
          return errorResponse(res, 401, "API key has expired");
        }
        
        validKey = key;
        break;
      }
    }

    if (!validKey) {
      return errorResponse(res, 401, "Invalid API key");
    }

    // Attach app ID to request for use in route handler
    (req as any).appId = validKey.appId;
    next();
  } catch (error: any) {
    console.error("API key authentication error:", error);
    errorResponse(res, 500, "Authentication failed");
  }
}

/**
 * RATE LIMITING CONFIGURATION
 * 
 * Prevents abuse by limiting the number of requests per IP address.
 * Different limits for different endpoints based on their resource intensity.
 */
function createRateLimiter(maxRequests: number, windowMinutes: number) {
  const config: any = {
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later." },
  };

  // Use Redis for distributed rate limiting if available
  if (redisClient) {
    config.store = new RedisStore({
      client: redisClient as any,
      prefix: "rate-limit:",
    });
  }

  return rateLimit(config);
}

// Different rate limiters for different endpoints
const authRateLimiter = createRateLimiter(10, 15); // 10 requests per 15 minutes
const eventRateLimiter = createRateLimiter(1000, 1); // 1000 events per minute
const analyticsRateLimiter = createRateLimiter(100, 1); // 100 queries per minute

/**
 * REGISTER API ROUTES
 */
export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  setupAuth(app);

  /**
   * ========================================
   * AUTHENTICATION & API KEY MANAGEMENT ROUTES
   * ========================================
   */

  /**
   * Google OAuth Routes
   */
  app.get(
    "/api/auth/google",
    passport.authenticate("google", { scope: ["profile", "email"] })
  );

  app.get(
    "/api/auth/google/callback",
    passport.authenticate("google", { failureRedirect: "/login" }),
    (req, res) => {
      // Successful authentication, redirect to dashboard
      res.redirect("/dashboard");
    }
  );

  /**
   * GET /api/auth/me
   * Returns the currently authenticated user
   */
  app.get("/api/auth/me", (req, res) => {
    const user = getAuthUser(req);
    if (user) {
      successResponse(res, { user });
    } else {
      errorResponse(res, 401, "Not authenticated");
    }
  });

  /**
   * POST /api/auth/logout
   * Logs out the current user
   */
  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      successResponse(res, { message: "Logged out successfully" });
    });
  });

  /**
   * POST /api/auth/register
   * Registers a new app and generates an API key
   * 
   * Request body:
   * {
   *   "name": "My Web App",
   *   "description": "Analytics for my website",
   *   "domain": "example.com" (optional)
   * }
   * 
   * Response:
   * {
   *   "app": { ... },
   *   "apiKey": "pk_live_...",
   *   "message": "App registered successfully"
   * }
   */
  app.post("/api/auth/register", requireAuth, authRateLimiter, async (req, res) => {
    try {
      const user = getAuthUser(req);
      if (!user) {
        return errorResponse(res, 401, "Authentication required");
      }

      // Validate request body
      const appData = insertAppSchema.parse({
        ...req.body,
        userId: user.id,
      });

      // Create app
      const app = await storage.createApp(appData);

      // Generate API key
      const { key, prefix } = generateApiKey();
      const keyHash = await hashApiKey(key);

      // Set expiration to 1 year from now (or null for no expiration)
      const expiresAt = req.body.expiresAt
        ? new Date(req.body.expiresAt)
        : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

      // Store API key
      await storage.createApiKey({
        appId: app.id,
        keyHash,
        keyPrefix: prefix,
        isActive: true,
        expiresAt,
      });

      successResponse(
        res,
        {
          app,
          apiKey: key, // Only time we return the full key
          message: "App registered successfully. Save your API key - it won't be shown again!",
        },
        201
      );
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return errorResponse(res, 400, "Validation failed", fromZodError(error).toString());
      }
      console.error("App registration error:", error);
      errorResponse(res, 500, "Failed to register app");
    }
  });

  /**
   * GET /api/auth/api-key
   * Retrieves API keys for the authenticated user's apps
   * 
   * Query parameters:
   * - appId (optional): Filter by specific app
   * 
   * Response:
   * {
   *   "apiKeys": [
   *     {
   *       "id": "...",
   *       "appId": "...",
   *       "keyPrefix": "pk_live_abc...",
   *       "isActive": true,
   *       "expiresAt": "2025-01-01",
   *       "createdAt": "2024-01-01"
   *     }
   *   ]
   * }
   */
  app.get("/api/auth/api-key", requireAuth, async (req, res) => {
    try {
      const user = getAuthUser(req);
      const { appId } = req.query;

      let apiKeys: any[] = [];

      if (appId) {
        // Get keys for specific app
        const app = await storage.getAppById(appId as string);
        if (!app || app.userId !== user.id) {
          return errorResponse(res, 404, "App not found");
        }
        apiKeys = await storage.getApiKeysByAppId(appId as string);
      } else {
        // Get keys for all user's apps
        const apps = await storage.getAppsByUserId(user.id);
        for (const app of apps) {
          const keys = await storage.getApiKeysByAppId(app.id);
          apiKeys.push(...keys);
        }
      }

      // Remove sensitive data (key hash) before sending
      const sanitizedKeys = apiKeys.map(({ keyHash, ...rest }) => rest);

      successResponse(res, { apiKeys: sanitizedKeys });
    } catch (error: any) {
      console.error("Get API keys error:", error);
      errorResponse(res, 500, "Failed to retrieve API keys");
    }
  });

  /**
   * POST /api/auth/regenerate
   * Regenerates an API key
   * 
   * Request body:
   * {
   *   "keyId": "api-key-id"
   * }
   * 
   * Response:
   * {
   *   "apiKey": "pk_live_new_key...",
   *   "message": "API key regenerated successfully"
   * }
   */
  app.post("/api/auth/regenerate", requireAuth, authRateLimiter, async (req, res) => {
    try {
      const user = getAuthUser(req);
      const { keyId } = req.body;

      if (!keyId) {
        return errorResponse(res, 400, "keyId is required");
      }

      // Verify ownership (get key and check if app belongs to user)
      const existingKey = await storage.getApiKeyById(keyId);
      
      if (!existingKey) {
        return errorResponse(res, 404, "API key not found");
      }

      const app = await storage.getAppById(existingKey.appId);
      if (!app || app.userId !== user.id) {
        return errorResponse(res, 403, "Not authorized to regenerate this key");
      }

      // Revoke old key
      await storage.updateApiKeyStatus(keyId, false, new Date());

      // Generate new key
      const { key, prefix } = generateApiKey();
      const keyHash = await hashApiKey(key);

      // Create new key with same expiration
      await storage.createApiKey({
        appId: existingKey.appId,
        keyHash,
        keyPrefix: prefix,
        isActive: true,
        expiresAt: existingKey.expiresAt,
      });

      successResponse(res, {
        apiKey: key,
        message: "API key regenerated successfully. Save it - it won't be shown again!",
      });
    } catch (error: any) {
      console.error("Regenerate API key error:", error);
      errorResponse(res, 500, "Failed to regenerate API key");
    }
  });

  /**
   * POST /api/auth/revoke
   * Revokes an API key
   * 
   * Request body:
   * {
   *   "keyId": "api-key-id"
   * }
   */
  app.post("/api/auth/revoke", requireAuth, authRateLimiter, async (req, res) => {
    try {
      const user = getAuthUser(req);
      const { keyId } = req.body;

      if (!keyId) {
        return errorResponse(res, 400, "keyId is required");
      }

      // Verify ownership
      const existingKey = await storage.getApiKeyById(keyId);
      
      if (!existingKey) {
        return errorResponse(res, 404, "API key not found");
      }

      const app = await storage.getAppById(existingKey.appId);
      if (!app || app.userId !== user.id) {
        return errorResponse(res, 403, "Not authorized to revoke this key");
      }

      // Revoke the key
      await storage.updateApiKeyStatus(keyId, false, new Date());

      successResponse(res, { message: "API key revoked successfully" });
    } catch (error: any) {
      console.error("Revoke API key error:", error);
      errorResponse(res, 500, "Failed to revoke API key");
    }
  });

  /**
   * ========================================
   * EVENT COLLECTION ROUTE
   * ========================================
   */

  /**
   * POST /api/analytics/collect
   * Collects analytics events from websites and mobile apps
   * 
   * Requires API key authentication via Authorization header
   * 
   * Request body (example):
   * {
   *   "event": "login_form_cta_click",
   *   "url": "https://example.com/page",
   *   "referrer": "https://google.com",
   *   "device": "mobile",
   *   "ipAddress": "192.168.1.1" (optional - auto-detected if not provided),
   *   "userId": "user123" (optional),
   *   "metadata": {
   *     "browser": "Chrome",
   *     "os": "Android",
   *     "screenSize": "1080x1920"
   *   }
   * }
   */
  app.post(
    "/api/analytics/collect",
    eventRateLimiter,
    authenticateApiKey,
    async (req, res) => {
      try {
        const appId = (req as any).appId;

        // Get client IP if not provided
        const ipAddress = req.body.ipAddress || getClientIp(req);

        // Parse user agent if metadata not fully provided
        const userAgent = req.headers["user-agent"] || "";
        const parsedUA = parseUserAgent(userAgent);

        const metadata = {
          ...parsedUA,
          ...req.body.metadata,
        };

        // Validate and create event
        const eventData = insertEventSchema.parse({
          ...req.body,
          appId,
          ipAddress,
          metadata,
        });

        const event = await storage.createEvent(eventData);

        // Invalidate related caches
        await cache.invalidatePattern(`event-summary:${appId}:*`);
        await cache.invalidatePattern(`app-events:${appId}`);

        successResponse(
          res,
          {
            eventId: event.id,
            message: "Event collected successfully",
          },
          201
        );
      } catch (error: any) {
        if (error instanceof z.ZodError) {
          return errorResponse(res, 400, "Validation failed", fromZodError(error).toString());
        }
        console.error("Event collection error:", error);
        errorResponse(res, 500, "Failed to collect event");
      }
    }
  );

  /**
   * ========================================
   * ANALYTICS ROUTES
   * ========================================
   */

  /**
   * GET /api/analytics/event-summary
   * Retrieves analytics summary for a specific event type
   * 
   * Query parameters:
   * - event (required): Event name to summarize
   * - startDate (optional): Filter events after this date (ISO format)
   * - endDate (optional): Filter events before this date (ISO format)
   * - appId (optional): Filter by specific app (if not provided, aggregates across all user's apps)
   * 
   * Response:
   * {
   *   "event": "click",
   *   "count": 3400,
   *   "uniqueUsers": 1200,
   *   "deviceData": {
   *     "mobile": 2200,
   *     "desktop": 1200
   *   }
   * }
   */
  app.get(
    "/api/analytics/event-summary",
    requireAuth,
    analyticsRateLimiter,
    async (req, res) => {
      try {
        const user = getAuthUser(req);
        const { event, startDate, endDate, appId } = req.query;

        if (!event) {
          return errorResponse(res, 400, "event parameter is required");
        }

        // Verify app ownership if appId provided
        if (appId) {
          const app = await storage.getAppById(appId as string);
          if (!app || app.userId !== user.id) {
            return errorResponse(res, 404, "App not found");
          }
        }

        // Check cache first
        const cacheKey = cacheKeys.eventSummary(
          appId as string || "all",
          event as string,
          startDate as string,
          endDate as string
        );

        const cached = await cache.get(cacheKey);
        if (cached) {
          return successResponse(res, { ...cached, cached: true });
        }

        // Query database
        const summary = await storage.getEventSummary({
          appId: appId as string,
          event: event as string,
          startDate: startDate ? new Date(startDate as string) : undefined,
          endDate: endDate ? new Date(endDate as string) : undefined,
        });

        // Cache for 5 minutes
        await cache.set(cacheKey, summary, 300);

        successResponse(res, { event, ...summary });
      } catch (error: any) {
        console.error("Event summary error:", error);
        errorResponse(res, 500, "Failed to retrieve event summary");
      }
    }
  );

  /**
   * GET /api/analytics/user-stats
   * Returns stats based on unique users
   * 
   * Query parameters:
   * - userId (required): User ID to get stats for
   * - appId (optional): Filter by specific app
   * 
   * Response:
   * {
   *   "userId": "user789",
   *   "totalEvents": 150,
   *   "deviceDetails": {
   *     "browser": "Chrome",
   *     "os": "Android"
   *   },
   *   "ipAddress": "192.168.1.1"
   * }
   */
  app.get(
    "/api/analytics/user-stats",
    requireAuth,
    analyticsRateLimiter,
    async (req, res) => {
      try {
        const { userId, appId } = req.query;

        if (!userId) {
          return errorResponse(res, 400, "userId parameter is required");
        }

        // Check cache first
        const cacheKey = cacheKeys.userStats(userId as string);
        const cached = await cache.get(cacheKey);
        if (cached) {
          return successResponse(res, { ...cached, cached: true });
        }

        // Query database
        const stats = await storage.getUserStats(
          userId as string,
          appId as string
        );

        // Cache for 5 minutes
        await cache.set(cacheKey, stats, 300);

        successResponse(res, stats);
      } catch (error: any) {
        console.error("User stats error:", error);
        errorResponse(res, 500, "Failed to retrieve user stats");
      }
    }
  );

  /**
   * Health check endpoint
   */
  app.get("/api/health", (req, res) => {
    successResponse(res, {
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
