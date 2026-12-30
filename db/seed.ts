import { getEnv } from "@/lib/env";
import { createDb } from "./client";
import { checkProductionMarker } from "./production-marker";
import { stackItems } from "./schema";

const SAMPLE_ITEMS = [
  { id: 1, job: "Framework", choice: "Next.js" },
  { id: 2, job: "Database", choice: "Neon with Drizzle" },
  { id: 3, job: "Checks", choice: "pnpm verify" },
];

const env = getEnv();
if (env.APP_ENV === "production") {
  throw new Error("Refusing to replace production data with sample data.");
}

const { db, pool } = createDb(env.DATABASE_URL);

try {
  await checkProductionMarker(db, env.APP_ENV);
  // Replacing every row means each run ends with exactly the same data.
  await db.transaction(async (tx) => {
    await tx.delete(stackItems);
    await tx.insert(stackItems).values(SAMPLE_ITEMS);
  });
  console.log(`Added ${SAMPLE_ITEMS.length} sample rows (${env.APP_ENV}).`);
} finally {
  await pool.end();
}
