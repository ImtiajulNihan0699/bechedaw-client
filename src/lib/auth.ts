
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI as string);

/**
 * Shared with other server-side code -- see src/lib/ai/rate-limit.ts -- so the
 * application opens one connection pool rather than one per feature.
 */
export const db = client.db("bechedaw_db");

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
