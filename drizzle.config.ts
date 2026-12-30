import { defineConfig } from "drizzle-kit";

// Only used to generate migrations, which needs no database connection.
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./db/migrations",
});
