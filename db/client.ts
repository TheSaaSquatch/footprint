import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/** App code should use `getDb` from "@/db". This is for scripts, which close their own pool. */
export function createDb(connectionString: string) {
  const pool = new Pool({ connectionString, max: 5 });
  // Without a listener, a dropped idle connection would crash the process.
  pool.on("error", (error) => {
    console.error("Database connection dropped:", error.message);
  });
  return { db: drizzle(pool, { schema }), pool };
}
