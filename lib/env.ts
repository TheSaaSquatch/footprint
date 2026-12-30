import { z } from "zod";

const postgresUrl = z.url({
  protocol: /^postgres(ql)?$/,
  error: "must be a Postgres connection string, such as postgres://user:password@host/database",
});

const schema = z.object({
  APP_ENV: z.enum(["development", "preview", "production"]),
  DATABASE_URL: postgresUrl,
  DATABASE_URL_UNPOOLED: postgresUrl.optional(),
  PRODUCTION_DATABASE_HOST: z.string().optional(),
});

export type Env = z.infer<typeof schema>;

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Neon gives one database two host names. Only the pooled one has "-pooler". */
function databaseHost(value: string): string {
  const host = value.includes("://") ? new URL(value).hostname : value;
  return host.trim().toLowerCase().replace("-pooler.", ".");
}

/** Lists the reasons this copy of the app must not use these databases. */
function productionProblems(env: Env): string[] {
  if (env.APP_ENV === "production") return [];

  const production = env.PRODUCTION_DATABASE_HOST && databaseHost(env.PRODUCTION_DATABASE_HOST);
  const problems: string[] = [];

  for (const name of ["DATABASE_URL", "DATABASE_URL_UNPOOLED"] as const) {
    const url = env[name];
    if (!url) continue;
    const host = databaseHost(url);
    if (LOCAL_HOSTS.has(host)) continue;

    if (!production) {
      problems.push(
        `PRODUCTION_DATABASE_HOST: is required because ${name} isn't local, so the app can check it isn't production`,
      );
    } else if (host === production) {
      problems.push(`${name}: points at the production database, but APP_ENV is ${env.APP_ENV}`);
    }
  }
  return problems;
}

/** Checks the environment variables. Error messages never include their values. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  // An empty value, such as `DATABASE_URL=`, counts as missing.
  const values = Object.fromEntries(Object.entries(source).filter(([, value]) => value));

  const result = schema.safeParse({
    ...values,
    APP_ENV: values["APP_ENV"] ?? values["VERCEL_ENV"] ?? "development",
  });

  const problems = result.success
    ? productionProblems(result.data)
    : result.error.issues.map((issue) => {
        const name = issue.path.join(".");
        return `${name}: ${name in values ? issue.message : "is missing"}`;
      });

  if (!result.success || problems.length > 0) {
    throw new Error(
      `Environment variables need fixing:\n${problems.map((problem) => `  - ${problem}`).join("\n")}\nSee .env.example.`,
    );
  }
  return result.data;
}

let cached: Env | undefined;

/** The checked environment variables. Read on first use, so a build needs none. */
export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
