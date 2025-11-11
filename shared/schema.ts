/**
 * DATABASE SCHEMA DEFINITION
 * 
 * This file defines the structure of our PostgreSQL database tables using Drizzle ORM.
 * Think of this as a blueprint for how data is stored in the database.
 * 
 * For Node.js beginners:
 * - pgTable: Creates a table in PostgreSQL
 * - varchar/text: Stores text data
 * - timestamp: Stores date and time
 * - boolean: Stores true/false values
 * - jsonb: Stores JSON data (flexible for metadata)
 */

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

/**
 * USERS TABLE
 * Stores information about users who register via Google OAuth
 * Each user can create multiple apps and API keys
 */
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Google OAuth data
  googleId: text("google_id").unique(), // Unique Google user ID
  email: text("email").notNull().unique(),
  name: text("name"),
  profilePicture: text("profile_picture"),
  // Timestamps
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/**
 * APPS TABLE
 * Stores registered applications/websites that will use the analytics API
 * Each app belongs to a user and has API keys associated with it
 */
export const apps = pgTable("apps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "My Web App", "Mobile Application"
  description: text("description"),
  domain: text("domain"), // e.g., "example.com" (optional, for reference)
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  // Index for faster lookups when querying apps by user
  userIdIdx: index("apps_user_id_idx").on(table.userId),
}));

/**
 * API_KEYS TABLE
 * Stores API keys for authenticating requests to the analytics API
 * Each API key belongs to an app and can be active or revoked
 */
export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appId: varchar("app_id").notNull().references(() => apps.id, { onDelete: "cascade" }),
  // The actual API key - stored as a hashed value for security
  keyHash: text("key_hash").notNull().unique(),
  // Prefix shown to user (e.g., "pk_live_1234...")
  keyPrefix: text("key_prefix").notNull(),
  // Status and expiration
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at"), // null means no expiration
  // Timestamps
  createdAt: timestamp("created_at").notNull().defaultNow(),
  revokedAt: timestamp("revoked_at"),
}, (table) => ({
  // Index for faster lookups when authenticating with API key
  keyHashIdx: index("api_keys_key_hash_idx").on(table.keyHash),
  appIdIdx: index("api_keys_app_id_idx").on(table.appId),
}));

/**
 * EVENTS TABLE
 * Stores all analytics events collected from websites and mobile apps
 * This is the core table that holds all the tracking data
 * 
 * Design for high-volume storage:
 * - Indexed columns for efficient querying
 * - JSONB for flexible metadata storage
 * - Partitioning can be added later for very large datasets
 */
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appId: varchar("app_id").notNull().references(() => apps.id, { onDelete: "cascade" }),
  
  // Event details
  event: text("event").notNull(), // e.g., "login_form_cta_click", "page_view"
  url: text("url").notNull(), // Full URL where event occurred
  referrer: text("referrer"), // Where the user came from
  
  // Device and user info
  device: text("device").notNull(), // "mobile", "desktop", "tablet"
  ipAddress: text("ip_address"),
  userId: text("user_id"), // Optional - tracks specific users across sessions
  
  // Additional metadata stored as JSON (flexible structure)
  metadata: jsonb("metadata"), // { browser, os, screenSize, etc. }
  
  // Timestamp
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  // Indexes for efficient querying - CRITICAL FOR PERFORMANCE
  // These allow fast filtering by common query patterns
  appIdIdx: index("events_app_id_idx").on(table.appId),
  eventIdx: index("events_event_idx").on(table.event),
  timestampIdx: index("events_timestamp_idx").on(table.timestamp),
  userIdIdx: index("events_user_id_idx").on(table.userId),
  // Composite index for event summary queries
  appEventTimestampIdx: index("events_app_event_timestamp_idx").on(table.appId, table.event, table.timestamp),
}));

/**
 * ZOD SCHEMAS FOR VALIDATION
 * 
 * Zod is a TypeScript library for data validation.
 * These schemas ensure that incoming data matches the expected format
 * before it's saved to the database.
 */

// User schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

// App schemas
export const insertAppSchema = createInsertSchema(apps).omit({
  id: true,
  createdAt: true,
});

// API Key schemas
export const insertApiKeySchema = createInsertSchema(apiKeys).omit({
  id: true,
  createdAt: true,
  revokedAt: true,
});

// Event schemas with additional validation
export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  timestamp: true,
}).extend({
  // Custom validation for device type
  device: z.enum(["mobile", "desktop", "tablet"]),
  // Metadata is optional but must be an object if provided
  metadata: z.record(z.any()).optional(),
  // URL validation
  url: z.string().url(),
  // Timestamp is optional and will be converted to Date
  timestamp: z.coerce.date().optional(),
});

/**
 * TYPESCRIPT TYPES
 * 
 * These types are inferred from the Zod schemas and Drizzle tables.
 * They provide type safety when working with data in TypeScript.
 */

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type App = typeof apps.$inferSelect;
export type InsertApp = z.infer<typeof insertAppSchema>;

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = z.infer<typeof insertApiKeySchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
