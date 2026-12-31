import assert from "node:assert/strict";
import net from "node:net";
import { describe, it } from "node:test";

import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { BSON, Long } from "mongodb";

import { createMongoConnection } from "./mongo.ts";

/**
 * Tests for the shared MongoDB connection and its recovery step.
 *
 * Run with Node's built-in test runner (no extra dependency):
 *   node --test src/lib/mongo.test.ts
 *
 * These drive the real mongodb@7.10.1 driver against a controlled server that
 * speaks the MongoDB wire protocol (OP_QUERY for the opening handshake, OP_MSG
 * after that) and can be taken offline on demand. Nothing is stubbed inside the
 * driver, so the closed-topology behaviour under test is the real one, and no
 * production outage is needed to reproduce it.
 */

const OP_REPLY = 1;
const OP_QUERY = 2004;
const OP_MSG = 2013;

type FakeMongod = {
  port: number;
  /** While offline every incoming socket is dropped, so connecting fails. */
  setOnline: (online: boolean) => void;
  /** Command names answered so far, in order. */
  commands: string[];
  close: () => Promise<void>;
};

function replyFor(
  name: string,
  request: Record<string, unknown>,
  connectionId: number
): Record<string, unknown> {
  if (name === "hello" || name === "ismaster" || name === "isMaster") {
    return {
      helloOk: true,
      isWritablePrimary: true,
      ismaster: true,
      maxBsonObjectSize: 16 * 1024 * 1024,
      maxMessageSizeBytes: 48_000_000,
      maxWriteBatchSize: 100_000,
      localTime: new Date(),
      logicalSessionTimeoutMinutes: 30,
      connectionId,
      minWireVersion: 0,
      maxWireVersion: 25,
      readOnly: false,
      ok: 1,
    };
  }

  if (name === "aggregate" || name === "find" || name === "listIndexes") {
    return {
      cursor: {
        id: new Long(0, 0),
        ns: `${String(request.$db ?? "bechedaw_db")}.${String(
          request[name] ?? "c"
        )}`,
        firstBatch: [],
      },
      ok: 1,
    };
  }

  return { ok: 1, n: 1 };
}

function encodeReply(
  document: Record<string, unknown>,
  requestId: number,
  responseTo: number,
  opCode: number
): Buffer {
  const body = Buffer.from(BSON.serialize(document));

  if (opCode === OP_QUERY) {
    const buffer = Buffer.alloc(36 + body.length);

    buffer.writeInt32LE(buffer.length, 0);
    buffer.writeInt32LE(requestId, 4);
    buffer.writeInt32LE(responseTo, 8);
    buffer.writeInt32LE(OP_REPLY, 12);
    buffer.writeInt32LE(8, 16); // responseFlags: AwaitCapable
    buffer.writeInt32LE(0, 20); // cursorId, low word
    buffer.writeInt32LE(0, 24); // cursorId, high word
    buffer.writeInt32LE(0, 28); // startingFrom
    buffer.writeInt32LE(1, 32); // numberReturned
    body.copy(buffer, 36);

    return buffer;
  }

  const buffer = Buffer.alloc(21 + body.length);

  buffer.writeInt32LE(buffer.length, 0);
  buffer.writeInt32LE(requestId, 4);
  buffer.writeInt32LE(responseTo, 8);
  buffer.writeInt32LE(OP_MSG, 12);
  buffer.writeInt32LE(0, 16); // flagBits
  buffer.writeUInt8(0, 20); // section kind 0: body
  body.copy(buffer, 21);

  return buffer;
}

async function startFakeMongod(): Promise<FakeMongod> {
  const commands: string[] = [];
  const sockets = new Set<net.Socket>();

  let online = true;
  let nextId = 1;

  const server = net.createServer((socket) => {
    if (!online) {
      socket.destroy();
      return;
    }

    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
    socket.on("error", () => {});

    let buffered = Buffer.alloc(0);

    socket.on("data", (chunk) => {
      buffered = Buffer.concat([buffered, chunk]);

      while (buffered.length >= 4) {
        const length = buffered.readInt32LE(0);
        if (buffered.length < length) break;

        const message = buffered.subarray(0, length);
        buffered = buffered.subarray(length);

        const requestId = message.readInt32LE(4);
        const opCode = message.readInt32LE(12);

        // OP_MSG: flagBits then a kind-0 section. OP_QUERY: flags, the
        // collection name as a cstring, then two int32s.
        let offset = 21;
        if (opCode === OP_QUERY) {
          offset = 20;
          while (message[offset] !== 0) offset++;
          offset += 1 + 4 + 4;
        }

        const request = BSON.deserialize(message.subarray(offset)) as Record<
          string,
          unknown
        >;
        const name = Object.keys(request)[0] ?? "";
        commands.push(name);

        socket.write(
          encodeReply(
            replyFor(name, request, nextId++),
            nextId++,
            requestId,
            opCode
          )
        );
      }
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  assert.ok(
    address !== null && typeof address === "object",
    "the controlled server did not bind to a port"
  );

  return {
    port: address.port,

    setOnline(next: boolean) {
      online = next;
      if (!next) for (const socket of sockets) socket.destroy();
    },

    commands,

    async close() {
      for (const socket of sockets) socket.destroy();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    },
  };
}

/** A short server-selection timeout keeps the failure cases quick. */
function uriFor(port: number): string {
  return `mongodb://127.0.0.1:${port}/bechedaw_db?directConnection=true&serverSelectionTimeoutMS=250`;
}

/** Counts how many times the driver was asked to open a connection. */
function countConnects(connection: ReturnType<typeof createMongoConnection>) {
  const counter = { calls: 0 };
  const original = connection.client.connect.bind(connection.client);

  connection.client.connect = async () => {
    counter.calls++;
    return original();
  };

  return counter;
}

/** Polls until `ready` holds, so timing assertions do not depend on sleeps. */
async function waitFor(
  ready: () => boolean,
  description: string,
  timeoutMs = 3000
): Promise<void> {
  const deadline = Date.now() + timeoutMs;

  while (!ready()) {
    assert.ok(Date.now() < deadline, `timed out waiting for ${description}`);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/**
 * Waits until the server has been idle for `quietMs`, so teardown does not cut
 * off Better Auth's fire-and-forget index builds midway.
 */
async function waitUntilQuiet(fake: FakeMongod, quietMs = 150): Promise<void> {
  let seen = -1;

  while (seen !== fake.commands.length) {
    seen = fake.commands.length;
    await new Promise((resolve) => setTimeout(resolve, quietMs));
  }
}

const CONNECTION_ERRORS = new Set([
  "MongoTopologyClosedError",
  "MongoNotConnectedError",
  "MongoServerSelectionError",
  "MongoNetworkError",
]);

function isConnectionError(error: unknown): boolean {
  return error instanceof Error && CONNECTION_ERRORS.has(error.name);
}

describe("createMongoConnection (shared client and recovery)", () => {
  it("connects and queries when the first attempt succeeds", async () => {
    const fake = await startFakeMongod();
    const connection = createMongoConnection(uriFor(fake.port));

    try {
      await connection.ensureConnection();

      const rows = await connection.db
        .collection("session")
        .aggregate([{ $match: {} }])
        .toArray();

      assert.deepEqual(rows, []);
      assert.ok(fake.commands.includes("aggregate"));
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("rebuilds the topology after a failed first attempt", async () => {
    const fake = await startFakeMongod();
    fake.setOnline(false);

    const connection = createMongoConnection(uriFor(fake.port));

    try {
      // The first attempt fails with the driver's own connection error.
      await assert.rejects(connection.ensureConnection(), (error: Error) => {
        assert.equal(error.name, "MongoServerSelectionError");
        return true;
      });

      // This is the production bug: the failed attempt leaves a closed
      // topology attached to the client, and the driver reuses it forever.
      await assert.rejects(
        connection.db
          .collection("session")
          .aggregate([{ $match: {} }])
          .toArray(),
        (error: Error) => {
          assert.equal(error.name, "MongoTopologyClosedError");
          return true;
        }
      );

      // The database comes back; recovery replaces the closed topology.
      fake.setOnline(true);
      await connection.ensureConnection();

      const rows = await connection.db
        .collection("session")
        .aggregate([{ $match: {} }])
        .toArray();

      assert.deepEqual(rows, []);
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("shares one attempt across concurrent callers that find it closed", async () => {
    const fake = await startFakeMongod();
    fake.setOnline(false);

    const connection = createMongoConnection(uriFor(fake.port));
    const connects = countConnects(connection);

    try {
      const results = await Promise.allSettled(
        Array.from({ length: 6 }, () => connection.ensureConnection())
      );

      assert.equal(results.length, 6);
      assert.ok(
        results.every((result) => result.status === "rejected"),
        "every concurrent caller should see the failure"
      );
      assert.equal(
        connects.calls,
        1,
        "concurrent callers must not race to build competing topologies"
      );

      // After the shared attempt settles, the next caller tries again.
      fake.setOnline(true);
      await connection.ensureConnection();
      assert.equal(connects.calls, 2);
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("does not reconnect while the connection is healthy", async () => {
    const fake = await startFakeMongod();

    const connection = createMongoConnection(uriFor(fake.port));
    const connects = countConnects(connection);

    try {
      await connection.ensureConnection();
      assert.equal(connects.calls, 1);

      await Promise.all(
        Array.from({ length: 5 }, () => connection.ensureConnection())
      );

      await connection.db
        .collection("chatRateLimits")
        .aggregate([{ $match: {} }])
        .toArray();

      await connection.ensureConnection();

      assert.equal(
        connects.calls,
        1,
        "a healthy connection must not be reopened"
      );
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("lets Better Auth's eager index builds join the in-flight connect", async () => {
    const fake = await startFakeMongod();

    const connection = createMongoConnection(uriFor(fake.port));
    const connects = countConnects(connection);

    try {
      // Mirrors src/lib/auth.ts: start connecting, then build Better Auth in
      // the same tick. betterAuth() initialises eagerly and the adapter fires
      // fire-and-forget createIndex calls as it is built, so this is the race
      // the ordering in src/lib/auth.ts is there to win.
      const connecting = connection.ensureConnection();

      const auth = betterAuth({
        database: mongodbAdapter(connection.db, { client: connection.client }),
        secret: "test-secret-value-that-is-long-enough-0002",
        baseURL: "http://localhost:3000",
        emailAndPassword: { enabled: true },
      });

      await connecting;
      await auth.$context;

      await waitFor(
        () => fake.commands.includes("createIndexes"),
        "Better Auth's index builds to reach the database"
      );

      assert.equal(
        connects.calls,
        1,
        "the index builds must join the in-flight connect, not start their own"
      );

      await waitUntilQuiet(fake);
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("retries the connection and succeeds within one withConnection call", async () => {
    const fake = await startFakeMongod();
    fake.setOnline(false);

    const connection = createMongoConnection(uriFor(fake.port));

    try {
      // A connect attempt is already in flight and about to fail, exactly as it
      // is when a request lands during a cold start.
      const inFlight = connection.ensureConnection().catch(() => {});

      // The database comes back while that doomed attempt is still running.
      setTimeout(() => fake.setOnline(true), 120);

      let ran = 0;
      const result = await connection.withConnection(async () => {
        ran++;
        return connection.db
          .collection("session")
          .aggregate([{ $match: {} }])
          .toArray();
      });

      await inFlight;

      assert.deepEqual(result, []);
      assert.equal(ran, 1, "the operation should run once, after recovery");
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("preserves the first error when every attempt fails", async () => {
    const fake = await startFakeMongod();
    fake.setOnline(false);

    const connection = createMongoConnection(uriFor(fake.port));

    try {
      let ran = 0;

      await assert.rejects(
        connection.withConnection(async () => {
          ran++;
          return "never reached";
        }),
        (error: Error) => {
          // The genuine connection error, not a later MongoTopologyClosedError.
          assert.equal(error.name, "MongoServerSelectionError");
          return true;
        }
      );

      assert.equal(ran, 0, "the operation must not run without a connection");
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("does not retry errors thrown by the operation itself", async () => {
    const fake = await startFakeMongod();

    const connection = createMongoConnection(uriFor(fake.port));
    const connects = countConnects(connection);

    try {
      let ran = 0;

      await assert.rejects(
        connection.withConnection(async () => {
          ran++;
          throw new Error("invalid credentials");
        }),
        (error: Error) => {
          assert.equal(error.message, "invalid credentials");
          return true;
        }
      );

      assert.equal(ran, 1, "an application error must not be retried");
      assert.equal(connects.calls, 1, "and must not trigger a reconnect");
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("keeps sharing connect attempts across concurrent withConnection calls", async () => {
    const fake = await startFakeMongod();
    fake.setOnline(false);

    const connection = createMongoConnection(uriFor(fake.port));
    const connects = countConnects(connection);

    try {
      const results = await Promise.allSettled(
        Array.from({ length: 6 }, () =>
          connection.withConnection(async () => "unreachable")
        )
      );

      assert.ok(
        results.every((result) => result.status === "rejected"),
        "every caller should see the failure"
      );

      // 6 callers x 2 attempts each would be 12 connects without sharing.
      assert.equal(
        connects.calls,
        2,
        "concurrent callers must share one connect per attempt round"
      );
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });

  it("serves Better Auth queries and handler calls after recovery", async () => {
    const fake = await startFakeMongod();
    fake.setOnline(false);

    const connection = createMongoConnection(uriFor(fake.port));

    try {
      await assert.rejects(connection.ensureConnection());

      fake.setOnline(true);

      // Mirrors src/lib/auth.ts: recover first, then build Better Auth, so its
      // eager init and fire-and-forget index builds run on a live topology.
      await connection.ensureConnection();

      const auth = betterAuth({
        database: mongodbAdapter(connection.db, { client: connection.client }),
        secret: "test-secret-value-that-is-long-enough-0001",
        baseURL: "http://localhost:3000",
        emailAndPassword: { enabled: true },
      });

      // Route-handler shaped call, composed as the [...all] route composes it.
      await connection.ensureConnection();
      const response = await auth.handler(
        new Request("http://localhost:3000/api/auth/ok")
      );

      assert.equal(response.status, 200);

      // A real Better Auth database read: the adapter runs an aggregation.
      let signUpError: unknown;
      try {
        await auth.api.signUpEmail({
          body: {
            name: "Test Person",
            email: "test.person@example.com",
            password: "a-long-enough-password",
          },
        });
      } catch (error) {
        signUpError = error;
      }

      assert.ok(
        fake.commands.includes("aggregate"),
        "Better Auth should have queried the database after recovery"
      );
      assert.ok(
        !isConnectionError(signUpError),
        `Better Auth hit a connection error after recovery: ${
          signUpError instanceof Error ? signUpError.name : ""
        }`
      );

      await waitUntilQuiet(fake);
    } finally {
      await connection.client.close().catch(() => {});
      await fake.close();
    }
  });
});
