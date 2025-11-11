/**
 * STORAGE LAYER - DATABASE OPERATIONS
 * 
 * This file contains all database operations for the analytics engine.
 * Instead of direct SQL queries, we use Drizzle ORM which provides:
 * - Type safety (catches errors at compile time)
 * - Easier-to-read code
 * - Protection against SQL injection
 * 
 * For Node.js beginners:
 * - This is the "data access layer" - it talks to the database
 * - All database operations are async (use await)
 * - We export an interface (IStorage) so we can swap implementations if needed
 */

import { eq, and, gte, lte, desc, sql, count } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  apps,
  apiKeys,
  events,
  type User,
  type InsertUser,
  type App,
  type InsertApp,
  type ApiKey,
  type InsertApiKey,
  type Event,
  type InsertEvent,
} from "@shared/schema";

/**
 * STORAGE INTERFACE
 * 
 * Defines all the database operations our app needs.
 * This is like a contract that says "any storage implementation must have these methods"
 */
export interface IStorage {
  // User operations
  getUserById(id: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // App operations
  getAppById(id: string): Promise<App | undefined>;
  getAppsByUserId(userId: string): Promise<App[]>;
  createApp(app: InsertApp): Promise<App>;
  deleteApp(id: string): Promise<void>;

  // API Key operations
  getApiKeyById(id: string): Promise<ApiKey | undefined>;
  getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined>;
  getApiKeysByAppId(appId: string): Promise<ApiKey[]>;
  getAllActiveApiKeys(): Promise<ApiKey[]>;
  createApiKey(apiKey: InsertApiKey): Promise<ApiKey>;
  updateApiKeyStatus(id: string, isActive: boolean, revokedAt?: Date): Promise<void>;
  deleteApiKey(id: string): Promise<void>;

  // Event operations
  createEvent(event: InsertEvent): Promise<Event>;
  getEventsByAppId(appId: string, limit?: number): Promise<Event[]>;
  
  // Analytics operations
  getEventSummary(params: {
    appId?: string;
    event: string;
    startDate?: Date;
    endDate?: Date;
    userId?: string;
  }): Promise<{
    count: number;
    uniqueUsers: number;
    deviceData: Record<string, number>;
  }>;

  getUserStats(userId: string, appId?: string): Promise<{
    userId: string;
    totalEvents: number;
    deviceDetails: any;
    ipAddress: string | null;
  }>;
}

/**
 * DATABASE STORAGE IMPLEMENTATION
 * 
 * This class implements all the database operations using PostgreSQL
 */
export class DatabaseStorage implements IStorage {
  /**
   * USER OPERATIONS
   */

  async getUserById(id: string): Promise<User | undefined> {
    const result = await db.query.users.findFirst({
      where: eq(users.id, id),
    });
    return result;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const result = await db.query.users.findFirst({
      where: eq(users.googleId, googleId),
    });
    return result;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    return result;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  /**
   * APP OPERATIONS
   */

  async getAppById(id: string): Promise<App | undefined> {
    const result = await db.query.apps.findFirst({
      where: eq(apps.id, id),
    });
    return result;
  }

  async getAppsByUserId(userId: string): Promise<App[]> {
    const result = await db.query.apps.findMany({
      where: eq(apps.userId, userId),
      orderBy: [desc(apps.createdAt)],
    });
    return result;
  }

  async createApp(insertApp: InsertApp): Promise<App> {
    const [app] = await db.insert(apps).values(insertApp).returning();
    return app;
  }

  async deleteApp(id: string): Promise<void> {
    await db.delete(apps).where(eq(apps.id, id));
  }

  /**
   * API KEY OPERATIONS
   */

  async getApiKeyById(id: string): Promise<ApiKey | undefined> {
    const result = await db.query.apiKeys.findFirst({
      where: eq(apiKeys.id, id),
    });
    return result;
  }

  async getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined> {
    const result = await db.query.apiKeys.findFirst({
      where: eq(apiKeys.keyHash, keyHash),
    });
    return result;
  }

  async getAllActiveApiKeys(): Promise<ApiKey[]> {
    const result = await db.query.apiKeys.findMany({
      where: eq(apiKeys.isActive, true),
    });
    return result;
  }

  async getApiKeysByAppId(appId: string): Promise<ApiKey[]> {
    const result = await db.query.apiKeys.findMany({
      where: eq(apiKeys.appId, appId),
      orderBy: [desc(apiKeys.createdAt)],
    });
    return result;
  }

  async createApiKey(insertApiKey: InsertApiKey): Promise<ApiKey> {
    const [apiKey] = await db.insert(apiKeys).values(insertApiKey).returning();
    return apiKey;
  }

  async updateApiKeyStatus(id: string, isActive: boolean, revokedAt?: Date): Promise<void> {
    await db
      .update(apiKeys)
      .set({
        isActive,
        revokedAt: revokedAt || null,
      })
      .where(eq(apiKeys.id, id));
  }

  async deleteApiKey(id: string): Promise<void> {
    await db.delete(apiKeys).where(eq(apiKeys.id, id));
  }

  /**
   * EVENT OPERATIONS
   */

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    return event;
  }

  async getEventsByAppId(appId: string, limit: number = 100): Promise<Event[]> {
    const result = await db.query.events.findMany({
      where: eq(events.appId, appId),
      orderBy: [desc(events.timestamp)],
      limit,
    });
    return result;
  }

  /**
   * ANALYTICS OPERATIONS
   * 
   * These are more complex queries that aggregate data across many events
   */

  async getEventSummary(params: {
    appId?: string;
    event: string;
    startDate?: Date;
    endDate?: Date;
    userId?: string;
  }): Promise<{
    count: number;
    uniqueUsers: number;
    deviceData: Record<string, number>;
  }> {
    // Build WHERE conditions based on provided filters
    const conditions = [];
    
    if (params.appId) {
      conditions.push(eq(events.appId, params.appId));
    }
    
    conditions.push(eq(events.event, params.event));
    
    if (params.startDate) {
      conditions.push(gte(events.timestamp, params.startDate));
    }
    
    if (params.endDate) {
      conditions.push(lte(events.timestamp, params.endDate));
    }

    if (params.userId) {
      conditions.push(eq(events.userId, params.userId));
    }

    // Get total count and unique users
    const [summary] = await db
      .select({
        count: count(),
        uniqueUsers: sql<number>`COUNT(DISTINCT ${events.userId})`.as("unique_users"),
      })
      .from(events)
      .where(and(...conditions));

    // Get device breakdown
    const deviceBreakdown = await db
      .select({
        device: events.device,
        count: count(),
      })
      .from(events)
      .where(and(...conditions))
      .groupBy(events.device);

    // Format device data as object
    const deviceData: Record<string, number> = {};
    deviceBreakdown.forEach((row) => {
      deviceData[row.device] = row.count;
    });

    return {
      count: summary.count,
      uniqueUsers: summary.uniqueUsers,
      deviceData,
    };
  }

  async getUserStats(userId: string, appId?: string): Promise<{
    userId: string;
    totalEvents: number;
    deviceDetails: any;
    ipAddress: string | null;
  }> {
    // Build WHERE conditions
    const conditions = [eq(events.userId, userId)];
    
    if (appId) {
      conditions.push(eq(events.appId, appId));
    }

    // Get total events for this user
    const [summary] = await db
      .select({
        totalEvents: count(),
      })
      .from(events)
      .where(and(...conditions));

    // Get most recent event to extract device details and IP
    const [recentEvent] = await db
      .select()
      .from(events)
      .where(and(...conditions))
      .orderBy(desc(events.timestamp))
      .limit(1);

    return {
      userId,
      totalEvents: summary.totalEvents,
      deviceDetails: recentEvent?.metadata || {},
      ipAddress: recentEvent?.ipAddress || null,
    };
  }
}

/**
 * EXPORT STORAGE INSTANCE
 * 
 * Create a single instance of the storage class to use throughout the app.
 * This is called the "Singleton pattern" - we only need one database connection.
 */
export const storage = new DatabaseStorage();
