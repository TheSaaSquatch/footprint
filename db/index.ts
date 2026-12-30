import "server-only";
import { getEnv } from "@/lib/env";
import { createDb } from "./client";

let connection: ReturnType<typeof createDb> | undefined;

/** Connects on first use, so `next build` doesn't need a database. */
export function getDb() {
  connection ??= createDb(getEnv().DATABASE_URL);
  return connection.db;
}
