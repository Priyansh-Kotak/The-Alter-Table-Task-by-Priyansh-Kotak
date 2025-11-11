/**
 * GOOGLE OAUTH AUTHENTICATION SETUP
 * 
 * This file configures Google OAuth for user authentication.
 * Users sign in with their Google account instead of username/password.
 * 
 * For Node.js beginners:
 * - OAuth is a secure way to let users sign in with existing accounts (Google, GitHub, etc.)
 * - Passport.js is a popular authentication library for Node.js
 * - Sessions keep users logged in across requests (using cookies)
 */

import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { storage } from "./storage";
import type { Express } from "express";
import session from "express-session";
import { redisClient } from "./redis";
import { RedisStore } from "connect-redis";

/**
 * Configure Google OAuth Strategy
 * 
 * This tells Passport how to authenticate with Google:
 * 1. User clicks "Sign in with Google"
 * 2. Redirect to Google login page
 * 3. User authorizes our app
 * 4. Google redirects back with user info
 * 5. We create/update user in our database
 */
function setupGoogleOAuth() {
  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
  const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
  const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/auth/google/callback";

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    console.log("⚠️  Google OAuth not configured - authentication will not work");
    console.log("   Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET environment variables");
    return false;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: GOOGLE_CLIENT_ID,
        clientSecret: GOOGLE_CLIENT_SECRET,
        callbackURL: GOOGLE_CALLBACK_URL,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          // Extract user info from Google profile
          const googleId = profile.id;
          const email = profile.emails?.[0]?.value;
          const name = profile.displayName;
          const profilePicture = profile.photos?.[0]?.value;

          if (!email) {
            return done(new Error("No email found in Google profile"));
          }

          // Check if user already exists
          let user = await storage.getUserByGoogleId(googleId);

          if (!user) {
            // Create new user
            user = await storage.createUser({
              googleId,
              email,
              name: name || email.split("@")[0],
              profilePicture,
            });
            console.log(`✅ New user registered: ${email}`);
          } else {
            console.log(`✅ User logged in: ${email}`);
          }

          done(null, user);
        } catch (error) {
          done(error as Error);
        }
      }
    )
  );

  // Serialize user to session
  // This determines what data is stored in the session cookie
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  // This retrieves the full user object from the ID stored in the session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUserById(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  return true;
}

/**
 * Setup Authentication Middleware
 * 
 * This function configures Express to use sessions and Passport
 */
export function setupAuth(app: Express): void {
  // Session configuration
  // Sessions allow users to stay logged in across requests
  const sessionConfig: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "your-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      httpOnly: true, // Prevents JavaScript access to cookies (security)
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  };

  // Use Redis for session storage if available
  // This allows sessions to persist across server restarts
  if (redisClient) {
    sessionConfig.store = new RedisStore({ client: redisClient as any });
    console.log("✅ Using Redis for session storage");
  } else {
    console.log("⚠️  Using in-memory session storage (sessions will be lost on restart)");
  }

  app.use(session(sessionConfig));
  app.use(passport.initialize());
  app.use(passport.session());

  // Setup Google OAuth if credentials are available
  const oauthConfigured = setupGoogleOAuth();
  if (!oauthConfigured) {
    console.log("⚠️  Skipping Google OAuth setup - credentials not found");
  }
}

/**
 * Middleware to require authentication
 * Use this on routes that need a logged-in user
 */
export function requireAuth(req: any, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Authentication required" });
}

/**
 * Middleware to get authenticated user
 * Returns user info or null if not authenticated
 */
export function getAuthUser(req: any): any {
  return req.user || null;
}
