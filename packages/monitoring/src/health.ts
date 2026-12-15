import { logger } from "./logger.js";

/** A check passes when it resolves and fails when it throws or rejects. */
export type HealthChecks = Record<string, () => unknown>;

/**
 * `GET /health`: 200 `ok` once every check passes, else 503 naming the failed checks.
 * The errors go to the log, not the body, which the public edge can also serve.
 */
export function health(checks: HealthChecks = {}): () => Promise<Response> {
  return async () => {
    const results = await Promise.allSettled(Object.values(checks).map(async (check) => check()));
    const failed = Object.keys(checks).filter((name, i) => {
      const result = results[i];
      if (result?.status !== "rejected") return false;
      logger.error({ err: result.reason, check: name }, "health check failed");
      return true;
    });
    return failed.length === 0
      ? new Response("ok")
      : new Response(`failed: ${failed.join(", ")}`, { status: 503 });
  };
}
