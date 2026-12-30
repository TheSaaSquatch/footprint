import { sql } from "drizzle-orm";
import type { Env } from "@/lib/env";
import type { createDb } from "./client";

const MARKER = "production";

/**
 * Production labels its own database. A copy of that database keeps the label, so
 * previews and developers can refuse to use a copy that holds real people's data.
 */
export async function checkProductionMarker(
  db: ReturnType<typeof createDb>["db"],
  appEnv: Env["APP_ENV"],
) {
  const { rows } = await db.execute<{ name: string; label: string | null }>(sql`
    select datname as name, shobj_description(oid, 'pg_database') as label
    from pg_database where datname = current_database()
  `);
  const [database] = rows;
  if (!database) throw new Error("Couldn't read the database's label.");

  if (appEnv === "production") {
    await db.execute(
      sql`comment on database ${sql.identifier(database.name)} is ${sql.raw(`'${MARKER}'`)}`,
    );
  } else if (database.label === MARKER) {
    throw new Error(
      `This database is production or a copy of it, but APP_ENV is ${appEnv}. In Neon, previews copy the default branch, so that must be the sample branch. See "Set up hosting" in README.md.`,
    );
  }
}
