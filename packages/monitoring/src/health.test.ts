import { expect, it } from "vitest";
import { health } from "./index.js";

it("answers 503 naming the check that failed", async () => {
  const GET = health({ cache: () => true, db: async () => { throw new Error("connection refused"); } });

  const response = await GET();

  expect(response.status).toBe(503);
  expect(await response.text()).toBe("failed: db");
});

it("answers 200 ok when every check passes", async () => {
  const response = await health({ db: async () => 1 })();

  expect(response.status).toBe(200);
  expect(await response.text()).toBe("ok");
});
