import { Queue, Worker, QueueEvents } from "bullmq";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { pgTable, text, jsonb } from "drizzle-orm/pg-core";
import { MeiliSearch } from "meilisearch";
import { catalog } from "../../packages/registry";
import { sql } from "drizzle-orm";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const pool = postgres(process.env.DATABASE_URL!);
const db = drizzle(pool);
const check = process.env.MIRROR_CHECK === "1";
const name = check ? "test-" + randomUUID() : "catalog";
const uid = check ? name : "skills";

const rows = pgTable(check ? name : "skills", {
  id: text().primaryKey(),
  metadata: jsonb().notNull(),
});
const client = new MeiliSearch({
  host: process.env.MEILI_HOST!,
  apiKey: process.env.MEILI_MASTER_KEY,
});
const connection = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
  password: process.env.REDIS_PASSWORD,
};
async function refresh(publish: () => Promise<void>) {
  assert(catalog.length > 0);
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(528417)`);
    await tx.delete(rows);
    await tx
      .insert(rows)
      .values(catalog.map((metadata) => ({ id: metadata.id, metadata })));
    await publish();
  });
}
if (check && process.env.POSTGRES_ONLY === "1") {
  try {
    await pool.unsafe(
      readFileSync("scripts/schema.sql", "utf8").replace(
        "skills",
        '"' + name + '"',
      ),
    );
    await db.insert(rows).values({ id: "obsolete", metadata: {} });
    await assert.rejects(
      refresh(async () => {
        throw Error("simulate failure");
      }),
      /simulate failure/,
    );
    assert.equal(await db.$count(rows), 1);
    await refresh(async () => {});
    assert.equal(await db.$count(rows), catalog.length);
    console.log("Postgres rollback and reseed", catalog.length);
  } finally {
    await pool.unsafe('DROP TABLE IF EXISTS "' + name + '"');
    await pool.end();
  }
} else {
  const queue = new Queue(name, { connection });
  const worker = new Worker(
    name,
    async () => {
      await refresh(async () => {
        const stage = uid + "-staging";
        const wait = async (
          task: ReturnType<typeof client.createIndex>,
          allowed = "",
        ) => {
          const result = await task.waitTask({ timeout: 60000 });
          if (
            result.status !== "succeeded" &&
            (!allowed || result.error?.code !== allowed)
          )
            throw Error("Index task failed: " + result.error?.code);
        };
        await wait(
          client.createIndex(uid, { primaryKey: "id" }),
          "index_already_exists",
        );
        await wait(client.deleteIndex(stage), "index_not_found");
        await wait(
          client.index(stage).addDocuments(catalog, { primaryKey: "id" }),
        );
        assert.equal(
          (await client.index(stage).getStats()).numberOfDocuments,
          catalog.length,
        );
        // The v1.15 wire format only needs the two index names.
        const swap = await client.httpRequest.post<{ taskUid: number }>({
          path: "swap-indexes",
          body: [{ indexes: [uid, stage] }],
        });
        const swapped = await client.tasks.waitForTask(swap.taskUid, {
          timeout: 60000,
        });
        if (swapped.status !== "succeeded")
          throw Error("Search index swap failed");
        await wait(client.deleteIndex(stage));
      });
      console.log("Reconciled", catalog.length);
    },
    { connection, concurrency: 1 },
  );
  worker.on("failed", (_, e) => console.error(e.message));
  async function close() {
    await worker.close();
    await queue.close();
    await pool.end();
  }
  if (check) {
    const events = new QueueEvents(name, { connection });
    try {
      await events.waitUntilReady();
      await pool.unsafe(
        readFileSync("scripts/schema.sql", "utf8").replace(
          "skills",
          '"' + name + '"',
        ),
      );
      for (let i = 0; i < 2; i++) {
        if (i) {
          await db.insert(rows).values({ id: "obsolete", metadata: {} });
          await client
            .index(uid)
            .addDocuments([{ id: "obsolete" }])
            .waitTask();
          assert.equal(
            (await client.index(uid).getStats()).numberOfDocuments,
            catalog.length + 1,
          );
        }
        const job = await queue.add("sync", {});
        await job.waitUntilFinished(events, 80000);
        assert.equal(await db.$count(rows), catalog.length);
        assert.equal(
          (await client.index(uid).getStats()).numberOfDocuments,
          catalog.length,
        );
        assert.equal(
          (await client.index(uid).getDocument(catalog[0].id)).sha256,
          catalog[0].sha256,
        );
      }
    } finally {
      await worker.close();
      await events.close();
      await queue.obliterate();
      await pool.unsafe('DROP TABLE IF EXISTS "' + name + '"');
      await client.deleteIndex(uid).waitTask();
      await close();
    }
  } else {
    process.once("SIGTERM", close);
    process.once("SIGINT", close);
    await queue.add(
      "sync",
      {},
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: 10,
      },
    );
    await queue.upsertJobScheduler(
      "daily",
      { every: 86400000 },
      { name: "sync" },
    );
  }
}
