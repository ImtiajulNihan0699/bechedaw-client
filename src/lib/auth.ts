
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

import { ensureMongoConnection, getMongoConnection } from "@/lib/mongo";

/**
 * The client and database come from src/lib/mongo.ts -- shared with other
 * server-side code, see src/lib/ai/rate-limit.ts -- so the application opens
 * one connection pool rather than one per feature, and every entry point
 * shares the same connection recovery.
 */
const { client, db } = getMongoConnection();

/**
 * Open the connection before Better Auth starts initialising.
 *
 * `betterAuth()` calls `init()` eagerly, which builds the Mongo adapter, and
 * the adapter fires fire-and-forget `createIndex` calls as it is built. Left
 * alone one of those index builds performs the process's first connect and
 * swallows its failure -- and that is exactly the failure that leaves the
 * client holding a closed topology (see src/lib/mongo.ts). Connecting here
 * first means those index builds join this attempt through the driver's own
 * `connectionLock` rather than owning the first connect, so the outcome is
 * recorded and logged where it can be acted on.
 *
 * The rejection is handled deliberately: a failure is retried by
 * `ensureMongoConnection()` at the next entry point, so it must not surface as
 * an unhandled rejection at import time.
 */
ensureMongoConnection().catch(() => {
  // Already logged in src/lib/mongo.ts; the next request retries.
});

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  user: {
    additionalFields: {
      // "admin" is a valid stored value, but `input: false` means it can never
      // arrive from a signup request body. Admins are promoted in the database
      // or by the backend, never by the person registering.
      role: {
        type: ["user", "seller", "admin"],
        required: false,
        defaultValue: "user",
        input: false,
      },

      sellerStatus: {
        type: ["not_applicable", "pending", "approved", "rejected"],
        required: false,
        defaultValue: "not_applicable",
        input: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Every public registration is a plain buyer account.
          // Selling is unlocked only after an administrator approves a
          // seller application on the backend.
          return {
            data: {
              ...user,
              role: "user",
              sellerStatus: "not_applicable",
            },
          };
        },
      },
    },
  },

  plugins: [jwt()],
});
