/**
 * SWAGGER API DOCUMENTATION
 * 
 * This file configures Swagger UI to provide interactive API documentation.
 * Users can view all endpoints, see examples, and even test the API directly.
 * 
 * For Node.js beginners:
 * - Swagger generates beautiful, interactive API docs
 * - Developers can test endpoints without writing code
 * - Helps others understand how to use your API
 */

import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import type { Express } from "express";

/**
 * Swagger Configuration
 */
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "EventFlow Analytics API",
      version: "1.0.0",
      description: `
# Unified Event Analytics Engine

A powerful, scalable analytics API for tracking events from web and mobile applications.

## Features

- 🔐 **Google OAuth Authentication** - Secure user registration and login
- 🔑 **API Key Management** - Generate, regenerate, and revoke API keys
- 📊 **Event Collection** - Track any custom event with flexible metadata
- 📈 **Real-time Analytics** - Query event summaries and user statistics
- ⚡ **Redis Caching** - Lightning-fast responses with intelligent caching
- 🛡️ **Rate Limiting** - Built-in protection against abuse
- 🎯 **Device Tracking** - Automatic detection of browser, OS, and device type

## Getting Started

1. **Register** - Sign in with Google OAuth
2. **Create an App** - Register your website or mobile app
3. **Get API Key** - Generate an API key for authentication
4. **Start Tracking** - Send events from your application

## Authentication

Most endpoints require Google OAuth authentication. Event collection uses API key authentication.

- **OAuth Endpoints**: Include session cookie
- **Event Collection**: Include API key in Authorization header: \`Bearer pk_live_...\`

## Rate Limits

- **Auth Endpoints**: 10 requests per 15 minutes
- **Event Collection**: 1000 events per minute
- **Analytics Queries**: 100 requests per minute
      `,
      contact: {
        name: "EventFlow API Support",
        email: "support@eventflow.com",
      },
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Development server",
      },
      {
        url: "https://your-production-url.com",
        description: "Production server",
      },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "API Key",
          description: "Enter your API key (pk_live_...)",
        },
        CookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "connect.sid",
          description: "Session cookie from Google OAuth",
        },
      },
      schemas: {
        App: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid" },
            name: { type: "string", example: "My Web App" },
            description: { type: "string", example: "Analytics for my website" },
            domain: { type: "string", example: "example.com" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        ApiKey: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            appId: { type: "string", format: "uuid" },
            keyPrefix: { type: "string", example: "pk_live_abc..." },
            isActive: { type: "boolean" },
            expiresAt: { type: "string", format: "date-time", nullable: true },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Event: {
          type: "object",
          required: ["event", "url", "device"],
          properties: {
            event: {
              type: "string",
              example: "login_form_cta_click",
              description: "Event name (custom, any string)",
            },
            url: {
              type: "string",
              format: "uri",
              example: "https://example.com/page",
              description: "URL where the event occurred",
            },
            referrer: {
              type: "string",
              example: "https://google.com",
              description: "Where the user came from (optional)",
            },
            device: {
              type: "string",
              enum: ["mobile", "desktop", "tablet"],
              example: "mobile",
            },
            ipAddress: {
              type: "string",
              example: "192.168.1.1",
              description: "Auto-detected if not provided",
            },
            userId: {
              type: "string",
              example: "user123",
              description: "Track specific users across sessions (optional)",
            },
            metadata: {
              type: "object",
              example: {
                browser: "Chrome",
                os: "Android",
                screenSize: "1080x1920",
              },
              description: "Flexible JSON metadata - add any data you need",
            },
          },
        },
        EventSummary: {
          type: "object",
          properties: {
            event: { type: "string", example: "click" },
            count: { type: "integer", example: 3400 },
            uniqueUsers: { type: "integer", example: 1200 },
            deviceData: {
              type: "object",
              example: {
                mobile: 2200,
                desktop: 1200,
              },
            },
          },
        },
        UserStats: {
          type: "object",
          properties: {
            userId: { type: "string", example: "user789" },
            totalEvents: { type: "integer", example: 150 },
            deviceDetails: {
              type: "object",
              example: {
                browser: "Chrome",
                os: "Android",
              },
            },
            ipAddress: { type: "string", example: "192.168.1.1" },
          },
        },
      },
    },
  },
  apis: [], // We'll add inline documentation in routes.ts if needed
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

/**
 * Setup Swagger UI
 */
export function setupSwagger(app: Express): void {
  // Serve Swagger UI at /api/docs
  app.use(
    "/api/docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customCss: ".swagger-ui .topbar { display: none }",
      customSiteTitle: "EventFlow API Documentation",
    })
  );

  // Serve OpenAPI spec as JSON at /api/docs.json
  app.get("/api/docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  console.log("📚 API Documentation available at http://localhost:5000/api/docs");
}
