import { createServer, type Server } from "node:http";
import { Counter, Histogram, Registry, collectDefaultMetrics } from "prom-client";
import { logger } from "./logger.js";

// Next.js can load this module more than once in one process (each route bundle, and again on
// every dev reload), so the registry and the server live on globalThis: one set of series and
// one listener per process, and no "already registered" errors when a metric is declared again.
const shared = globalThis as { __dergrosseMetrics?: Registry; __dergrosseMetricsServer?: Server };

/** The app's one registry, with Node's default process metrics. The metrics server serves it. */
export const registry: Registry = shared.__dergrosseMetrics ?? (() => {
  const created = new Registry();
  collectDefaultMetrics({ register: created });
  return (shared.__dergrosseMetrics = created);
})();

/**
 * Serves the registry in Prometheus text format on `METRICS_PORT` (9464; `0` or `off` turns it
 * off), a port of its own that Traefik never routes. Starts once per process; later calls
 * return the same server.
 */
export function startMetricsServer(): Server | undefined {
  const setting = process.env.METRICS_PORT ?? "9464";
  if (setting === "0" || setting === "off") return undefined;
  if (shared.__dergrosseMetricsServer) return shared.__dergrosseMetricsServer;

  const server = createServer(async (_request, response) => {
    try {
      const body = await registry.metrics();
      response.writeHead(200, { "Content-Type": registry.contentType }).end(body);
    } catch (err) {
      logger.error({ err }, "metrics failed");
      response.writeHead(500).end();
    }
  });
  server.on("error", (err) => logger.error({ err, port: setting }, "metrics server failed"));
  // Unref'd: Next.js also runs instrumentation in its build workers, which must still exit.
  server.listen(Number(setting)).unref();
  return (shared.__dergrosseMetricsServer = server);
}

/** A counter on the app's registry; declaring the same name again returns the existing one. */
export function counter<L extends string = string>(name: string, help: string, labelNames: readonly L[] = []): Counter<L> {
  return (registry.getSingleMetric(name) as Counter<L> | undefined)
    ?? new Counter({ name, help, labelNames, registers: [registry] });
}

/** A histogram on the app's registry, in seconds unless `buckets` says otherwise. */
export function histogram<L extends string = string>(
  name: string,
  help: string,
  labelNames: readonly L[] = [],
  buckets?: number[],
): Histogram<L> {
  return (registry.getSingleMetric(name) as Histogram<L> | undefined)
    ?? new Histogram({ name, help, labelNames, registers: [registry], ...(buckets && { buckets }) });
}

/** Runs `work` and observes its duration in `into`, whether it succeeds or throws. */
export async function timed<T, L extends string>(
  into: Histogram<L>,
  work: () => Promise<T>,
  labels?: Partial<Record<L, string | number>>,
): Promise<T> {
  const end = into.startTimer(labels);
  try {
    return await work();
  } finally {
    end();
  }
}

const requestDuration = histogram(
  "http_request_duration_seconds",
  "Time to answer a route handler or server action.",
  ["route", "method", "status"],
);

/**
 * Wraps a route handler or server action so each call lands in `http_request_duration_seconds`.
 * A route handler is labelled with its request's method and response's status; a server action
 * with method `action` and status 200, or 500 when it throws.
 */
export function instrument<A extends unknown[], R>(route: string, handler: (...args: A) => Promise<R>): (...args: A) => Promise<R> {
  return async (...args) => {
    const end = requestDuration.startTimer({ route });
    const method = args[0] instanceof Request ? args[0].method : "action";
    try {
      const result = await handler(...args);
      end({ method, status: result instanceof Response ? result.status : 200 });
      return result;
    } catch (error) {
      end({ method, status: statusOfThrown(error) });
      throw error;
    }
  };
}

// Next.js ends a request early by throwing: redirect() throws an error whose digest is
// `NEXT_REDIRECT;<type>;<url>;<status>;…`, notFound() and friends one with
// `NEXT_HTTP_ERROR_FALLBACK;<status>`. Those are answers, not failures.
function statusOfThrown(error: unknown): number {
  const digest = (error as { digest?: unknown } | null)?.digest;
  if (typeof digest === "string") {
    const parts = digest.split(";");
    if (parts[0] === "NEXT_REDIRECT") return Number(parts[3]) || 307;
    if (parts[0] === "NEXT_HTTP_ERROR_FALLBACK") return Number(parts[1]) || 404;
  }
  return 500;
}
