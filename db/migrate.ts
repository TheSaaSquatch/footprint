import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getEnv } from "@/lib/env";
import { createDb } from "./client";
import { checkProductionMarker } from "./production-marker";

const env = getEnv();
const { db, pool } = createDb(env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL);

try {
  await checkProductionMarker(db, env.APP_ENV);
  await migrate(db, { migrationsFolder: "db/migrations" });
  console.log(`Migrations are up to date (${env.APP_ENV}).`);
} finally {
  await pool.end();
}
