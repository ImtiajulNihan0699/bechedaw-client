import { auth } from "@/lib/auth"; // path to your auth file
import { withConnection } from "@/lib/mongo";
import { toNextJsHandler } from "better-auth/next-js";

const handlers = toNextJsHandler(auth);

/**
 * Every auth endpoint -- sign-in, sign-up, the OAuth callbacks and the jwt
 * plugin's token endpoint -- is served from here, so wrapping the two exports
 * covers them all.
 *
 * `withConnection` connects first, with its own bounded retry, so a transient
 * failure at cold start does not leave this instance answering with
 * MongoTopologyClosedError (see src/lib/mongo.ts). The retry lives there, not
 * here, so these handlers stay a straight delegation.
 */
export async function GET(request: Request): Promise<Response> {
  return withConnection(() => handlers.GET(request));
}

export async function POST(request: Request): Promise<Response> {
  return withConnection(() => handlers.POST(request));
}
