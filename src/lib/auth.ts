
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);

const db = client.db("bechedaw_db");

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
      role: {
        type: ["user", "seller"],
        required: false,
        defaultValue: "user",
        input: true,
      },

      sellerStatus: {
        type: "string",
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
          return {
            data: {
              ...user,
              sellerStatus:
                user.role === "seller"
                  ? "pending"
                  : "not_applicable",
            },
          };
        },
      },
    },
  },
});
