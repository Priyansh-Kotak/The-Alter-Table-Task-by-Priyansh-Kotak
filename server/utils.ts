/**
 * UTILITY FUNCTIONS
 * 
 * Helper functions used throughout the application
 */

import bcrypt from "bcryptjs";
import crypto from "crypto";

/**
 * API KEY GENERATION
 * 
 * Generates a secure, random API key for authenticating requests
 * Format: pk_live_[32 random characters]
 * 
 * For Node.js beginners:
 * - crypto.randomBytes() generates secure random data
 * - We use base64url encoding (safe for URLs)
 * - API keys are like passwords - we hash them before storing
 */
export function generateApiKey(): { key: string; prefix: string } {
  // Generate 32 random bytes and convert to base64url
  const randomBytes = crypto.randomBytes(32);
  const randomString = randomBytes
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");

  // Create the full API key
  const key = `pk_live_${randomString}`;

  // Create a prefix for display (first 12 characters + ...)
  const prefix = key.substring(0, 12) + "...";

  return { key, prefix };
}

/**
 * HASH API KEY
 * 
 * Hashes an API key before storing it in the database
 * This is a security best practice - if the database is compromised,
 * attackers can't use the stored API keys
 * 
 * Similar to how passwords are hashed, we use bcrypt
 */
export async function hashApiKey(key: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(key, salt);
}

/**
 * VERIFY API KEY
 * 
 * Checks if a provided API key matches a stored hash
 * Returns true if the key is valid
 */
export async function verifyApiKey(key: string, hash: string): Promise<boolean> {
  return bcrypt.compare(key, hash);
}

/**
 * EXTRACT IP ADDRESS
 * 
 * Gets the client's IP address from the request
 * Handles proxy headers (X-Forwarded-For) for accurate IP detection
 */
export function getClientIp(req: any): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) {
    return (forwarded as string).split(",")[0].trim();
  }
  return req.connection?.remoteAddress || req.ip || "unknown";
}

/**
 * PARSE USER AGENT
 * 
 * Extracts browser and OS information from the User-Agent header
 * This is useful for device analytics
 */
export function parseUserAgent(userAgent: string): {
  browser: string;
  os: string;
} {
  // Simple user agent parsing (you could use a library like 'ua-parser-js' for more accuracy)
  let browser = "Unknown";
  let os = "Unknown";

  // Detect browser
  if (userAgent.includes("Chrome")) browser = "Chrome";
  else if (userAgent.includes("Firefox")) browser = "Firefox";
  else if (userAgent.includes("Safari")) browser = "Safari";
  else if (userAgent.includes("Edge")) browser = "Edge";

  // Detect OS
  if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Mac")) os = "macOS";
  else if (userAgent.includes("Linux")) os = "Linux";
  else if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("iOS")) os = "iOS";

  return { browser, os };
}

/**
 * ERROR RESPONSE HELPER
 * 
 * Standardizes error responses across the API
 */
export function errorResponse(
  res: any,
  statusCode: number,
  message: string,
  details?: any
) {
  res.status(statusCode).json({
    error: {
      message,
      ...(details && { details }),
    },
  });
}

/**
 * SUCCESS RESPONSE HELPER
 * 
 * Standardizes success responses across the API
 */
export function successResponse(
  res: any,
  data: any,
  statusCode: number = 200
) {
  res.status(statusCode).json(data);
}
