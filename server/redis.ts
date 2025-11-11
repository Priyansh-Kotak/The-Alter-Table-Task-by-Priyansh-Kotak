/**
 * REDIS CLIENT SETUP
 * 
 * Redis is an in-memory data store that we use for two purposes:
 * 1. CACHING: Store frequently accessed analytics data to reduce database queries
 * 2. RATE LIMITING: Track API request counts to prevent abuse
 * 
 * For Node.js beginners:
 * - Redis stores data in RAM (very fast) vs PostgreSQL stores on disk (slower)
 * - Perfect for temporary data like caches and counters
 * - Data has a TTL (Time To Live) and expires automatically
 */

import Redis from "ioredis";

/**
 * Create Redis client
 * 
 * Why use Redis for analytics?
 * - Analytics queries can be slow (aggregating millions of events)
 * - Results don't change every second, so caching makes sense
 * - 10x-100x faster response times with caching
 */

// Check if Redis URL is provided (for production with external Redis)
// For local development, we'll use in-memory fallback
const REDIS_URL = process.env.REDIS_URL;

let redis: Redis | null = null;

/**
 * Initialize Redis connection
 * In production: Connect to external Redis server
 * In development: Create local Redis instance (if available)
 */
export function createRedisClient(): Redis | null {
  if (redis) {
    return redis; // Return existing connection
  }

  try {
    if (REDIS_URL) {
      // Production: Use external Redis (e.g., from Redis Cloud, Upstash)
      console.log("📦 Connecting to Redis...");
      redis = new Redis(REDIS_URL, {
        maxRetriesPerRequest: 3,
        retryStrategy(times) {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
      });

      redis.on("connect", () => {
        console.log("✅ Redis connected successfully");
      });

      redis.on("error", (err) => {
        console.error("❌ Redis connection error:", err.message);
      });

      return redis;
    } else {
      // Development: No Redis configured, will use in-memory cache fallback
      console.log("⚠️  No REDIS_URL found - caching will use in-memory fallback");
      return null;
    }
  } catch (error) {
    console.error("❌ Failed to create Redis client:", error);
    return null;
  }
}

/**
 * In-Memory Cache Fallback
 * 
 * If Redis is not available, we use a simple Map for caching
 * This is less powerful than Redis but works for development
 */
class InMemoryCache {
  private cache: Map<string, { value: any; expires: number }> = new Map();

  async get(key: string): Promise<string | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    
    // Check if expired
    if (Date.now() > item.expires) {
      this.cache.delete(key);
      return null;
    }
    
    return JSON.stringify(item.value);
  }

  async set(key: string, value: string, mode?: string, duration?: number): Promise<void> {
    const ttl = duration || 300; // Default 5 minutes
    const expires = Date.now() + (ttl * 1000);
    this.cache.set(key, {
      value: JSON.parse(value),
      expires,
    });
  }

  async del(key: string | string[]): Promise<void> {
    const keys = Array.isArray(key) ? key : [key];
    keys.forEach(k => this.cache.delete(k));
  }

  async keys(pattern: string): Promise<string[]> {
    // Simple pattern matching for in-memory cache
    const regex = new RegExp(pattern.replace(/\*/g, ".*"));
    return Array.from(this.cache.keys()).filter(k => regex.test(k));
  }
}

// Create fallback cache
const memoryCache = new InMemoryCache();

/**
 * Cache Helper Functions
 * 
 * These functions provide a unified interface for caching,
 * working with either Redis or in-memory fallback
 */

export const cache = {
  /**
   * Get cached value
   * @param key - Cache key (e.g., "event-summary:app123:click")
   * @returns Cached value or null if not found/expired
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const client = redis || memoryCache;
      const value = await client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Cache get error:", error);
      return null;
    }
  },

  /**
   * Set cached value with expiration
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttlSeconds - Time to live in seconds (default: 300 = 5 minutes)
   */
  async set(key: string, value: any, ttlSeconds: number = 300): Promise<void> {
    try {
      const client = redis || memoryCache;
      await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
    } catch (error) {
      console.error("Cache set error:", error);
    }
  },

  /**
   * Delete cached value(s)
   * @param key - Single key or array of keys to delete
   */
  async del(key: string | string[]): Promise<void> {
    try {
      const client = redis || memoryCache;
      if (Array.isArray(key)) {
        if (key.length > 0) {
          await client.del(...key);
        }
      } else {
        await client.del(key);
      }
    } catch (error) {
      console.error("Cache del error:", error);
    }
  },

  /**
   * Invalidate cache by pattern
   * Useful for clearing related caches (e.g., all event summaries for an app)
   * @param pattern - Pattern to match (e.g., "event-summary:app123:*")
   */
  async invalidatePattern(pattern: string): Promise<void> {
    try {
      const client = redis || memoryCache;
      const keys = await client.keys(pattern);
      if (keys.length > 0) {
        await client.del(...keys);
      }
    } catch (error) {
      console.error("Cache invalidate error:", error);
    }
  },
};

/**
 * Cache Key Generators
 * 
 * Consistent key naming helps with cache invalidation and debugging
 */
export const cacheKeys = {
  eventSummary: (appId: string, event: string, startDate?: string, endDate?: string) =>
    `event-summary:${appId}:${event}:${startDate || "all"}:${endDate || "all"}`,
  
  userStats: (userId: string) =>
    `user-stats:${userId}`,
  
  appEvents: (appId: string) =>
    `app-events:${appId}`,
};

// Initialize Redis on module load
export const redisClient = createRedisClient();
