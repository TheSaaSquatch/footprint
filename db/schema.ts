import { integer, pgTable, text } from "drizzle-orm/pg-core";

/** Sample data that proves the database connection. Replace it with your app's tables. */
export const stackItems = pgTable("stack_items", {
  id: integer().primaryKey(),
  job: text().notNull(),
  choice: text().notNull(),
});
