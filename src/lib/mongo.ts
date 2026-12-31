import { MongoClient, type Db } from "mongodb";

/**
 * The one MongoDB connection for the server process, and the recovery step
 * that makes a failed first connect survivable.
 *
 * ## Why this module exists
 *
 * mongodb@7.10.1 never recovers from a failed *first* connection attempt.
 * `Topology._connect()` closes the topology when its opening server selection
 * fails, and `MongoClient._connect()` rethrows without clearing
 * `client.topology`. `executeOperation` then reuses that non-null but closed
 * topology for the rest of the process:
 *
 * ```js
 * const topology = client.topology == null ? await autoConnect(client) : client.topology;
 * ```
 *
 * So every later query -- including every Better Auth session aggregation --
 * rejects with `MongoTopologyClosedError: Topology is closed`. On Vercel a
 * single transient failure at cold start leaves that instance answering every
 * request with that error until it is recycled.
 *
 * ## How recovery works
 *
 * `client.connect()` builds a fresh topology whenever the current one is not
 * connected, so calling it again is the supported recovery, and that is all
 * `ensureConnection` does.
 *
 * Recovery deliberately never calls `client.close()`. Closing defines a
 * non-writable `hasBeenClosed` flag and clears the topology, after which every
 * operation fails with `MongoNotConnectedError` -- it turns a recoverable
 * client into a permanently unusable one.
 *
 * No driver internals are read. `client.topology` is excluded from the
 * published typings, so readiness is tracked here instead: a connect attempt
 * that resolves means the topology is connected, and nothing closes a
 * connected topology unless `client.close()` is called, which this app never
 * does.
 */

/** Unchanged database name; collections are untouched. */
const DB_NAME = "bechedaw_db";

/**
 * How many times to attempt the connection, and how long to wait between
 * attempts.
 *
 * Two is what the known failure needs. A request that arrives while a failing
 * connect is still in flight joins that attempt and inherits its failure, so
 * one fresh attempt is enough to clear it. The pause is short on purpose: the
 * connect carries its own server-selection timeout, so the delay exists only
 * to avoid retrying in the same instant as a connect that failed immediately.
 */
const CONNECT_ATTEMPTS = 2;
const CONNECT_RETRY_DELAY_MS = 100;

/**
 * Connection failures that a second attempt cannot change, so they are
 * reported at once rather than retried.
 *
 * A malformed connection string never reaches here -- `new MongoClient()`
 * rejects that at construction. What does reach here is configuration that
 * only fails once the driver resolves it: a bad `mongodb+srv` record
 * (`MongoParseError`) or a host the credentials forbid
 * (`MongoInvalidArgumentError`). Both fail identically every time.
 *
 * Rejected credentials and an unreachable host both surface as
 * `MongoServerSelectionError` and are not separable here, so those still get
 * the one extra attempt. That costs a single bounded retry.
 */
const PERMANENT_CONNECT_ERRORS = new Set([
  "MongoParseError",
  "MongoInvalidArgumentError",
]);

function isTransientConnectError(error: unknown): boolean {
  return !(error instanceof Error) || !PERMANENT_CONNECT_ERRORS.has(error.name);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export type MongoConnection = {
  client: MongoClient;
  db: Db;
  /**
   * Connects, or rebuilds a topology that a failed connect left closed.
   * Resolves when the client is usable and rejects with the driver's own
   * connection error when it is not.
   */
  ensureConnection: () => Promise<void>;
  /**
   * Runs `operation` with a live connection, retrying the connection alone.
   * See {@link withConnection}.
   */
  withConnection: <T>(operation: () => Promise<T>) => Promise<T>;
};

/**
 * Builds a client together with its recovery state.
 *
 * Exported so the tests can drive the recovery path against a controlled
 * server. Application code uses the shared connection from
 * {@link getMongoConnection} instead.
 */
export function createMongoConnection(
  uri: string,
  dbName: string = DB_NAME
): MongoConnection {
  const client = new MongoClient(uri);

  /** True once a connect attempt has resolved. */
  let ready = false;

  /** The attempt in flight, shared by every concurrent caller. */
  let pending: Promise<void> | null = null;

  async function connect(): Promise<void> {
    try {
      await client.connect();

      ready = true;
    } catch (error) {
      // Logged here, while the real cause is still intact. Without this the
      // only thing anyone sees downstream is the MongoTopologyClosedError
      // every later query throws, which says nothing about why connecting
      // failed. Only the driver's own text is logged -- never the URI, which
      // carries credentials, and never request data.
      console.error(
        `MongoDB connection attempt failed: ${
          error instanceof Error
            ? `${error.name}: ${error.message}`
            : "unknown error"
        }`
      );

      throw error;
    } finally {
      pending = null;
    }
  }

  function ensureConnection(): Promise<void> {
    // Already connected: no round trip, no reconnect.
    if (ready) return Promise.resolve();

    // One attempt at a time, so concurrent requests arriving on a cold or
    // poisoned instance all await the same connect instead of racing to
    // build competing topologies.
    pending ??= connect();

    return pending;
  }

  /**
   * Connects, with a small bounded retry.
   *
   * The retry is what rescues a request that arrives while a failing connect
   * is still in flight: it joins that attempt through `pending` and inherits
   * the failure, and by the time it retries `pending` has been cleared, so it
   * starts a fresh attempt that can succeed.
   *
   * Deduplication is unaffected -- each attempt still goes through
   * `ensureConnection`, so concurrent callers continue to share one connect
   * per round rather than opening one each.
   *
   * Nothing is logged here. `connect()` above already logs each failure with
   * the driver's own error, once per attempt rather than once per caller, so a
   * summary line here would just multiply with traffic during an outage.
   */
  async function connectWithRetry(): Promise<void> {
    let firstError: unknown;

    for (let attempt = 0; attempt < CONNECT_ATTEMPTS; attempt++) {
      try {
        await ensureConnection();

        return;
      } catch (error) {
        // Keep the first failure: it is the genuine cause. A later attempt can
        // fail differently once the driver has rebuilt the topology, and that
        // later error would say less about what actually went wrong.
        if (attempt === 0) firstError = error;

        const isFinalAttempt = attempt === CONNECT_ATTEMPTS - 1;

        if (isFinalAttempt || !isTransientConnectError(error)) break;

        await delay(CONNECT_RETRY_DELAY_MS);
      }
    }

    throw firstError;
  }

  return {
    client,
    db: client.db(dbName),
    ensureConnection,

    async withConnection<T>(operation: () => Promise<T>): Promise<T> {
      await connectWithRetry();

      return operation();
    },
  };
}

/**
 * Cached on globalThis so the process keeps one client and one recovery state
 * even when Next.js evaluates this module more than once -- separate server
 * bundles in production, and every reload in `next dev`.
 */
const globalForMongo = globalThis as typeof globalThis & {
  bechedawMongo?: MongoConnection;
};

/**
 * The shared connection. Created on first use rather than at import, so that
 * importing this module never requires `MONGODB_URI` to be set.
 */
export function getMongoConnection(): MongoConnection {
  globalForMongo.bechedawMongo ??= createMongoConnection(
    process.env.MONGODB_URI as string
  );

  return globalForMongo.bechedawMongo;
}

/**
 * Connects, or rebuilds a topology that a failed connect left closed.
 *
 * Call this before handing work to Better Auth or querying `db` directly. It
 * is cheap once connected: a resolved promise, with no extra round trip.
 */
export function ensureMongoConnection(): Promise<void> {
  return getMongoConnection().ensureConnection();
}

/**
 * Runs `operation` with a live database connection, retrying the connection
 * and nothing else.
 *
 * This is the one place the retry lives, so route handlers and other callers
 * do not carry their own. It closes the gap left by a single
 * `ensureMongoConnection()` call: a request that arrives while a failing
 * connect is still in flight used to inherit that failure and return an error
 * even though the next request would have succeeded.
 *
 * `operation` is attempted exactly once, deliberately. These wrap whole route
 * handlers, including non-idempotent writes -- sign-up, and the rate limiter's
 * `$inc` -- so running one twice could double a registration or a counter.
 * An application or authentication error is also not something reconnecting
 * can fix. Only the connection is retried, because that is the only failure a
 * second attempt can clear.
 */
export function withConnection<T>(operation: () => Promise<T>): Promise<T> {
  return getMongoConnection().withConnection(operation);
}
