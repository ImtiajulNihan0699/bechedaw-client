
import { createAuthClient } from "better-auth/react";
import {
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";

import type { auth } from "@/lib/auth";

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(),
    jwtClient(),
  ],
});

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient;

/**
 * Returns the Better Auth JWT for the signed-in browser session, or null.
 *
 * Note: jwtClient() in better-auth 1.7.32 only exposes `jwks()` -- there is no
 * `authClient.token()`. The token is read from the endpoint the jwt() plugin
 * registers at GET /api/auth/token, which returns { token: string } and relies
 * on the session cookie, so the request must include credentials.
 */
export async function getTokenFromClient(): Promise<string | null> {
  try {
    const response = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { token?: string };

    return data.token ?? null;
  } catch {
    return null;
  }
}

/** Starts the Google OAuth redirect flow. */
export async function signInWithGoogle(callbackURL = "/") {
  return authClient.signIn.social({
    provider: "google",
    callbackURL,
  });
}

/**
 * Same as getTokenFromClient, but throws when nobody is signed in so callers
 * can let their normal error handling show the message.
 */
export async function requireClientToken(): Promise<string> {
  const token = await getTokenFromClient();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  return token;
}
