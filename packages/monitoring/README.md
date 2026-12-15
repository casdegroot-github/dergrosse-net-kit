# @casdegroot-github/monitoring

Logs and metrics for a dergrosse-net App on Next.js (infra repo ADR-0020): pino writes JSON lines
to stdout, which Alloy ships to Loki; prom-client keeps the numbers Prometheus scrapes.

- **Logs**: `logger` writes one JSON line per entry with `level` as a word, `time` in ISO 8601,
  `name` (the App) and `msg`. Loki reads `level` on ingest into `detected_level`, so
  `{app="mise"} | detected_level="error"` finds an App's errors. Pass errors as `err` to keep
  their stack. Env: `APP_NAME` (defaults to the `name` in the App's `package.json`), `LOG_LEVEL`
  (`trace` · `debug` · `info` (default) · `warn` · `error` · `fatal`).
- **Metrics**: one registry per process with Node's default metrics, plus
  `http_request_duration_seconds{route,method,status}` for whatever `instrument` wraps. Next.js
  middleware can't time a response, so wrap each route handler and server action instead.
- **Metrics port**: `startMetricsServer()` serves the registry to Prometheus on a port of its own,
  `METRICS_PORT` (9464; `0` or `off` turns it off), which Traefik never routes. Started once per
  process, from the App's `instrumentation.ts`.
- **Health**: `health(checks)` answers `GET /health` on the App's own port with 200 `ok`, or 503
  naming each check that threw (the error itself goes to the log).

```ts
// instrumentation.ts: the metrics server is Node-only, so the edge runtime never imports it
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") (await import("@casdegroot-github/monitoring")).startMetricsServer();
}

// app/health/route.ts
import { health } from "@casdegroot-github/monitoring";
export const GET = health({ db: () => db.execute("select 1") });

// lib/chef.ts
import { counter, histogram, instrument, logger, timed } from "@casdegroot-github/monitoring";

const calls = counter("chef_calls_total", "Calls to the Chef model.", ["model"]);
const duration = histogram("chef_call_duration_seconds", "Time a Chef call takes.", ["model"]);
const log = logger.child({ module: "chef" });

export const cook = instrument("cook", async (recipe: string) => {
  calls.inc({ model: "small" });
  log.info({ recipe }, "cooking");
  return timed(duration, () => chef.ask(recipe), { model: "small" });
});
```

In the App's stack, next to the class it extends:

```yaml
labels:
  - dergrosse-net.health=/health
  - dergrosse-net.metrics-port=9464
```

Prometheus reaches 9464 on the container's network without `expose:` or `ports:`; leave both out.
Exposing it would give Traefik two ports to choose from, and the App would then need
`traefik.http.services.<slug>.loadbalancer.server.port=3000` to keep its route on the right one.

On Next.js before 16.1, list pino in `next.config.ts` as `serverExternalPackages: ["pino"]`;
bundled, pino's code looks for its worker file beside it and fails. From 16.1 Next.js leaves pino out of the bundle itself.

Install from GitHub Packages: the App's `.npmrc` maps the scope,
`@casdegroot-github:registry=https://npm.pkg.github.com`.
