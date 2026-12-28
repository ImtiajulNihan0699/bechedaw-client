// Importing next/headers keeps this module server-only: it throws if a client
// component ever imports it.

import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import type { SessionUser, UserRole } from "@/types";

/**
 * Reads the signed-in user on the server.
 *
 * This is a request-time read, so any page that calls it must either sit
 * behind <Suspense>, use "use cache", or set `export const instant = false`
 * (required by the `cacheComponents` flag in next.config.ts).
 */
export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session;
}

export async function getServerUser(): Promise<SessionUser | null> {
  const session = await getServerSession();

  return (session?.user as SessionUser | undefined) ?? null;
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
