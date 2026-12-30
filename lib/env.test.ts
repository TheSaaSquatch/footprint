import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

const LOCAL = "postgres://postgres:secret-password@localhost:5432/footprint";
const PRODUCTION = "postgres://app:secret-password@ep-prod-1.eu-central-1.aws.neon.tech/neondb";
const PRODUCTION_POOLED =
  "postgres://app:secret-password@ep-prod-1-pooler.eu-central-1.aws.neon.tech/neondb";
const BRANCH = "postgres://app:secret-password@ep-branch-2.eu-central-1.aws.neon.tech/neondb";
const PRODUCTION_DATABASE_HOST = "ep-prod-1.eu-central-1.aws.neon.tech";

describe("parseEnv", () => {
  it("defaults to development with a local database", () => {
    expect(parseEnv({ DATABASE_URL: LOCAL }).APP_ENV).toBe("development");
  });

  it("uses Vercel's environment, unless APP_ENV is set", () => {
    const env = { VERCEL_ENV: "production", DATABASE_URL: PRODUCTION };
    expect(parseEnv(env).APP_ENV).toBe("production");
    expect(parseEnv({ ...env, DATABASE_URL: LOCAL, APP_ENV: "preview" }).APP_ENV).toBe("preview");
  });

  it.each([{}, { DATABASE_URL: "" }])("names a missing variable: %o", (env) => {
    expect(() => parseEnv(env)).toThrow("DATABASE_URL: is missing");
  });

  it("explains a wrong variable without printing its value", () => {
    const env = { DATABASE_URL: "mysql://root:secret-password@localhost/app" };
    expect(() => parseEnv(env)).toThrow("DATABASE_URL: must be a Postgres connection string");
    expect(() => parseEnv(env)).not.toThrow("secret-password");
  });

  it.each(["development", "preview"])("refuses the production database in %s", (APP_ENV) => {
    for (const DATABASE_URL of [PRODUCTION, PRODUCTION_POOLED]) {
      expect(() => parseEnv({ APP_ENV, DATABASE_URL, PRODUCTION_DATABASE_HOST })).toThrow(
        "DATABASE_URL: points at the production database",
      );
    }
  });

  it("also checks the connection used for migrations", () => {
    expect(() =>
      parseEnv({
        APP_ENV: "preview",
        DATABASE_URL: BRANCH,
        DATABASE_URL_UNPOOLED: PRODUCTION,
        PRODUCTION_DATABASE_HOST,
      }),
    ).toThrow("DATABASE_URL_UNPOOLED: points at the production database");
  });

  it("refuses a remote database when it can't tell which one is production", () => {
    expect(() => parseEnv({ APP_ENV: "preview", DATABASE_URL: BRANCH })).toThrow(
      "PRODUCTION_DATABASE_HOST: is required",
    );
  });

  it("allows a separate branch in preview, and production in production", () => {
    expect(
      parseEnv({ APP_ENV: "preview", DATABASE_URL: BRANCH, PRODUCTION_DATABASE_HOST }).DATABASE_URL,
    ).toBe(BRANCH);
    expect(
      parseEnv({ APP_ENV: "production", DATABASE_URL: PRODUCTION, PRODUCTION_DATABASE_HOST })
        .DATABASE_URL,
    ).toBe(PRODUCTION);
  });
});
