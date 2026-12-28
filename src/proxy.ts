import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic auth check.
 *
 * Per the Next.js proxy guide this only looks for the presence of the session
 * cookie -- it never decides what a user is allowed to do. Real authorization
 * happens in the dashboard layouts (which read the session on the server) and,
 * authoritatively, on the backend.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const hasSession = getSessionCookie(request) !== null;

  // Signed-out visitors never reach a private area.
  if (!hasSession) {
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("callbackURL", `${pathname}${search}`);

    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/payment/:path*"],
};
