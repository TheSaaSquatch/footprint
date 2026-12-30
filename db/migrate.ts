import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getEnv } from "@/lib/env";
import { createDb } from "./client";

const env = getEnv();
const { db, pool } = createDb(env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL);

try {
  await migrate(db, { migrationsFolder: "db/migrations" });
  console.log(`Migrations are up to date (${env.APP_ENV}).`);
} finally {
  await pool.end();
}
