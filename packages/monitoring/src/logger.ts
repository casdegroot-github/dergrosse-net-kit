import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pino } from "pino";

// The app's name on every line. Loki already labels each stream `app` (the compose project), so
// the field is `name`, which keeps `| json` in LogQL from clashing with that label.
function appName(): string | undefined {
  if (process.env.APP_NAME) return process.env.APP_NAME;
  try {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as { name?: string };
    return pkg.name;
  } catch {
    return undefined;
  }
}

/**
 * One JSON line per entry on stdout: `level` as a word, `time` in ISO 8601, `name`, `msg`.
 * Loki reads `level` from each line on ingest and stores it as `detected_level`.
 */
export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { name: appName() },
  timestamp: pino.stdTimeFunctions.isoTime,
  formatters: { level: (label) => ({ level: label }) },
  serializers: { err: pino.stdSerializers.err, error: pino.stdSerializers.err },
});

export type Logger = pino.Logger;
