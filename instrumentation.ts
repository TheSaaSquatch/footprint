import { getEnv } from "@/lib/env";

/** Next.js runs this once when the server starts, before it handles any request. */
export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      getEnv();
    } catch (error) {
      // Next.js logs an error thrown here but keeps running, so stop the app ourselves.
      console.error(error instanceof Error ? error.message : error);
      process.exit(1);
    }
  }
}
