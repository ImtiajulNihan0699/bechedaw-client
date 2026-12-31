// Importing next/headers keeps this module server-only: it throws if a client
// component ever imports it.

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { ensureMongoConnection } from "@/lib/mongo";
import type { SessionUser, UserRole } from "@/types";

/**
 * How many times to attempt the session read, and how long to wait between
 * attempts. The session read touches MongoDB Atlas, which can briefly reject a
 * connection on a serverless cold start or a transient network blip. A small,
 * bounded retry rides over that without hammering the database: at most three
 * attempts, a few hundred milliseconds apart. A legitimate "no session" is not
 * an error, so it is never retried.
 */
const SESSION_READ_ATTEMPTS = 3;
const SESSION_RETRY_DELAYS_MS = [150, 400];

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Reads the signed-in session on the server, retrying only when the read
 * *throws* (an infrastructure failure). A resolved `null` means nobody is
 * signed in and is returned immediately.
 *
 * This is a request-time read, so any page that calls it must either sit
 * behind <Suspense>, use "use cache", or set `export const instant = false`
 * (required by the `cacheComponents` flag in next.config.ts).
 *
 * After the final attempt it rethrows, so callers can tell a persistent
 * infrastructure failure apart from an unauthenticated visitor. It never turns
 * a failure into a silent `null`.
 */
export async function getServerSession() {
  const requestHeaders = await headers();

  let lastError: unknown;

  for (let attempt = 0; attempt < SESSION_READ_ATTEMPTS; attempt++) {
    try {
      // Connect, or rebuild a topology that a failed connect left closed,
      // before Better Auth queries it. This is what lets the retries below
      // actually succeed: without it a second attempt reuses the closed
      // topology and fails at once with MongoTopologyClosedError, which also
      // replaces the real connection error with a meaningless one.
      await ensureMongoConnection();

      return await auth.api.getSession({ headers: requestHeaders });
    } catch (error) {
      lastError = error;

      const wait = SESSION_RETRY_DELAYS_MS[attempt];

      // No wait entry means that was the final attempt.
      if (wait === undefined) break;

      await delay(wait);
    }
  }

  throw lastError;
}

/**
 * Returns the signed-in user, or `null` when nobody is signed in.
 *
 * Still throws on a persistent infrastructure failure (after the retries in
 * getServerSession). Callers that must distinguish "signed out" from "the
 * session store is unavailable" should use loadServerUser instead.
 */
export async function getServerUser(): Promise<SessionUser | null> {
  const session = await getServerSession();

  return (session?.user as SessionUser | undefined) ?? null;
}

/**
 * The three possible outcomes of reading the server session, made explicit so
 * a route can treat them differently:
 *
 *  - authenticated: a user is signed in.
 *  - unauthenticated: the read succeeded and nobody is signed in (redirect).
 *  - unavailable: the session store could not be reached even after retries.
 *    This is NOT "signed out" -- the caller should show a temporary error
 *    rather than bouncing the visitor to sign-in.
 */
export type ServerUserResult =
  | { status: "authenticated"; user: SessionUser }
  | { status: "unauthenticated" }
  | { status: "unavailable" };

export async function loadServerUser(): Promise<ServerUserResult> {
  try {
    const user = await getServerUser();

    return user
      ? { status: "authenticated", user }
      : { status: "unauthenticated" };
  } catch {
    // The retries in getServerSession are already spent; a throw here means
    // the session store stayed unreachable. Report it as unavailable so the
    // layout can show a temporary error instead of treating the visitor as
    // signed out. The error object is not logged: it can quote request data.
    return { status: "unavailable" };
  }
}

/**
 * Returns the Better Auth JWT for the current request, or null when nobody is
 * signed in. Pass this token to the backend as `Authorization: Bearer <token>`.
 *
 * The backend verifies it against GET /api/auth/jwks, so no shared secret is
 * needed. Implemented with the `getToken` endpoint the jwt() plugin registers
 * at GET /api/auth/token.
 */
export async function getTokenFromServer(): Promise<string | null> {
  try {
    await ensureMongoConnection();

    const result = await auth.api.getToken({
      headers: await headers(),
    });

    return result?.token ?? null;
  } catch {
    // getToken throws when there is no active session.
    return null;
  }
}

export function hasRole(
  user: SessionUser | null,
  ...roles: UserRole[]
): boolean {
  if (!user) return false;

  return roles.includes(user.role);
}

/** An approved seller is the only kind allowed into the seller dashboard. */
export function isApprovedSeller(user: SessionUser | null): boolean {
  return user?.role === "seller" && user.sellerStatus === "approved";
}
