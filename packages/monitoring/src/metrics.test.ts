import { once } from "node:events";
import { createServer, type AddressInfo } from "node:net";
import { afterAll, expect, it } from "vitest";
import { counter, histogram, instrument, startMetricsServer, timed } from "./index.js";

// Port 0 means "off" to the package, so pick a free port first.
async function freePort(): Promise<number> {
  const probe = createServer().listen(0);
  await once(probe, "listening");
  const { port } = probe.address() as AddressInfo;
  await new Promise((done) => probe.close(done));
  return port;
}

const port = await freePort();
process.env.METRICS_PORT = String(port);
const server = startMetricsServer()!;
afterAll(() => new Promise((done) => server.close(done)));

it("serves the app's own metrics and the request histogram in Prometheus text on its port", async () => {
  const chefCalls = counter("chef_calls_total", "Calls to the Chef model.", ["model"]);
  chefCalls.inc({ model: "small" });
  const chefDuration = histogram("chef_call_duration_seconds", "Time a Chef call takes.", ["model"]);
  await timed(chefDuration, async () => "dish", { model: "small" });
  await instrument("/api/books", async (_request: Request) => new Response(null, { status: 201 }))(
    new Request("http://app/api/books", { method: "POST" }),
  );
  if (!server.listening) await once(server, "listening");

  const response = await fetch(`http://localhost:${port}/metrics`);
  const body = await response.text();

  expect(response.headers.get("Content-Type")).toMatch(/^text\/plain/);
  expect(body).toContain('chef_calls_total{model="small"} 1');
  expect(body).toContain('chef_call_duration_seconds_count{model="small"} 1');
  expect(body).toContain('http_request_duration_seconds_count{route="/api/books",method="POST",status="201"} 1');
  expect(body).toContain("process_cpu_seconds_total");
});
