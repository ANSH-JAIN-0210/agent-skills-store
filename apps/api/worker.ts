import { Queue, Worker } from "bullmq";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { pgTable, text, jsonb } from "drizzle-orm/pg-core";
import { MeiliSearch } from "meilisearch";
import { catalog } from "../../packages/registry";
const db = drizzle(postgres(process.env.DATABASE_URL!));
const rows = pgTable("skills", {
  id: text().primaryKey(),
  metadata: jsonb().notNull(),
});
const client = new MeiliSearch({
  host: process.env.MEILI_HOST!,
  apiKey: process.env.MEILI_MASTER_KEY,
});
const connection = {
  host: process.env.REDIS_HOST ?? "localhost",
  port: 6379,
  password: process.env.REDIS_PASSWORD,
};
const queue = new Queue("catalog", { connection });
const worker = new Worker(
  "catalog",
  async () => {
    await db.transaction(async (tx) => {
      await tx.delete(rows);
      await tx
        .insert(rows)
        .values(catalog.map((metadata) => ({ id: metadata.id, metadata })));
    });
    const task = await client
      .index("skills")
      .addDocuments(catalog, { primaryKey: "id" });
    console.log("Submitted search index task", task.taskUid);
  },
  { connection, concurrency: 1 },
);
worker.on("failed", (_, e) => console.error(e.message));
await queue.add(
  "sync",
  {},
  {
    attempts: 3,
    backoff: { type: "exponential", delay: 2000 },
    removeOnComplete: 10,
  },
);
await queue.upsertJobScheduler("daily", { every: 86400000 }, { name: "sync" });
