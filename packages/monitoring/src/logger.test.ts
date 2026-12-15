import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";

// In a child process, so the lines are what the container really writes to stdout.
it("writes JSON lines with the fields Loki reads", () => {
  const script = `
    const { logger } = await import(${JSON.stringify(new URL("./logger.ts", import.meta.url).href)});
    logger.child({ module: "chef" }).info({ dish: "soup" }, "cooked");
    logger.error({ err: new Error("boom") }, "failed");
  `;
  const out = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
    env: { ...process.env, APP_NAME: "mise", LOG_LEVEL: "info" },
    encoding: "utf8",
  });
  const [info, error] = out.trim().split("\n").map((line) => JSON.parse(line));

  expect(info).toMatchObject({ level: "info", name: "mise", module: "chef", dish: "soup", msg: "cooked" });
  expect(new Date(info.time).toISOString()).toBe(info.time);
  expect(error).toMatchObject({ level: "error", err: { type: "Error", message: "boom" } });
  expect(error.err.stack).toContain("boom");
});
