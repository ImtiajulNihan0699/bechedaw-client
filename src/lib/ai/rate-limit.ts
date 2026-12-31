import { getMongoConnection, withConnection } from "@/lib/mongo";

/**
 * Rate limiting for the chat route, in MongoDB.
 *
 * Why MongoDB and not a Map: this app already depends on MongoDB for Better
 * Auth, so it is shared infrastructure that is already paid for and already
 * configured. A per-process Map (as /api/upload uses) counts separately in
 * every serverless instance and resets on every cold start, so it is not real
 * protection once the app is deployed to more than one instance. Counting in
 * MongoDB holds across instances and restarts. No new package and no paid
 * service were added.
 *
 * Documents expire by themselves: a TTL index on `expiresAt` lets MongoDB
 * remove finished windows, so the collection does not grow.
 */

/** Requests allowed per identity per window. */
const MAX_REQUESTS = 15;

const WINDOW_MS = 10 * 60 * 1000;

const COLLECTION = "chatRateLimits";

type RateLimitDocument = {
  _id: string;
  count: number;
  expiresAt: Date;
};

function collection() {
  return getMongoConnection().db.collection<RateLimitDocument>(COLLECTION);
}

/** Created once per process; a failure here must not block chatting. */
let ttlIndexReady: Promise<unknown> | null = null;

function ensureTtlIndex() {
  if (!ttlIndexReady) {
    ttlIndexReady = collection()
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })
      .catch(() => {
        // An existing index, or a user without index rights, is not fatal:
        // every read already filters on expiresAt.
      });
  }

  return ttlIndexReady;
}

/**
 * The identity a request is counted against.
 *
 * A signed-in visitor is counted by account so that sharing an office IP does
 * not punish everyone, and so one account cannot reset its count by changing
 * networks. Everyone else is counted by IP.
 */
export function rateLimitKey({
  ip,
  userId,
}: {
  ip: string | null;
  userId: string | null;
}): string {
  if (userId) return `user:${userId}`;

  return `ip:${ip ?? "unknown"}`;
}

export type RateLimitResult = {
  allowed: boolean;
  /** Seconds until the window resets, for a Retry-After header. */
  retryAfterSeconds: number;
  /** True when the limiter itself could not be reached. */
  unavailable: boolean;
};

export async function checkRateLimit(key: string): Promise<RateLimitResult> {
  const now = Date.now();

  try {
    // Connect, or rebuild a topology that a failed connect left closed, with
    // the same bounded retry the auth routes get. The limiter shares the
    // client with Better Auth, so it would otherwise be stuck behind the same
    // closed topology (see src/lib/mongo.ts) and report every chat request as
    // rate-limited. The counting itself is never retried: `$inc` is not
    // idempotent.
    return await withConnection(async () => {
      await ensureTtlIndex();

      // Count against the window that is still open, atomically.
      const open = await collection().findOneAndUpdate(
        { _id: key, expiresAt: { $gt: new Date(now) } },
        { $inc: { count: 1 } },
        { returnDocument: "after" }
      );

      if (!open) {
        // No open window, or the old one has passed: start a fresh one.
        await collection().updateOne(
          { _id: key },
          { $set: { count: 1, expiresAt: new Date(now + WINDOW_MS) } },
          { upsert: true }
        );

        return { allowed: true, retryAfterSeconds: 0, unavailable: false };
      }

      if (open.count > MAX_REQUESTS) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((open.expiresAt.getTime() - now) / 1000)
        );

        return { allowed: false, retryAfterSeconds, unavailable: false };
      }

      return { allowed: true, retryAfterSeconds: 0, unavailable: false };
    });
  } catch {
    // Never log the key: it carries an account id or an IP address.
    console.error("Chat rate limiter could not reach MongoDB.");

    return { allowed: false, retryAfterSeconds: 60, unavailable: true };
  }
}
