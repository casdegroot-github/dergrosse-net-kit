import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { createAuth, type AuthentikIdentity } from "./index.js";

// Outside a Next.js request there are no request headers, so the test plays the browser's part.
let browserCookies = new Map<string, string>();
vi.mock("next/headers.js", () => ({
  headers: async () => new Headers({ cookie: cookieHeader() }),
  cookies: async () => ({
    set: (name: string, value: string) => void browserCookies.set(name, value),
    delete: (name: string) => void browserCookies.delete(name),
  }),
}));

const APP = "http://localhost:3000";
const PERSON = { sub: "ak-42", email: "oma@example.com", name: "Oma", groups: ["mise-users"] };

// A stand-in for Authentik's per-provider OIDC endpoints.
let idp: Server;
let issuer: string;
let nonce = "";
beforeAll(async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const jwk = { ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256", use: "sig" };
  idp = createServer(async (req, res) => {
    const path = new URL(req.url ?? "/", issuer).pathname.replace("/application/o/mise", "");
    const json = (body: unknown) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body));
    if (path === "/.well-known/openid-configuration")
      return json({
        issuer,
        authorization_endpoint: `${issuer}authorize/`,
        token_endpoint: `${issuer}token/`,
        userinfo_endpoint: `${issuer}userinfo/`,
        jwks_uri: `${issuer}jwks/`,
        end_session_endpoint: `${issuer}end-session/`,
      });
    if (path === "/jwks/") return json({ keys: [jwk] });
    if (path === "/userinfo/") return json(PERSON);
    if (path === "/token/") {
      const idToken = await new SignJWT({ ...PERSON, nonce })
        .setProtectedHeader({ alg: "RS256", kid: "k1" })
        .setIssuer(issuer)
        .setAudience("mise")
        .setSubject(PERSON.sub)
        .setIssuedAt()
        .setExpirationTime("5m")
        .sign(privateKey);
      return json({ access_token: "at", token_type: "Bearer", expires_in: 300, id_token: idToken });
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((resolve) => idp.listen(0, "127.0.0.1", resolve));
  issuer = `http://127.0.0.1:${(idp.address() as AddressInfo).port}/application/o/mise/`;
});
afterAll(() => idp.close());

beforeEach(() => {
  browserCookies = new Map();
  vi.unstubAllEnvs();
  vi.stubEnv("BETTER_AUTH_SECRET", "a-test-secret-that-is-long-enough-1234567890");
  vi.stubEnv("BETTER_AUTH_URL", APP);
  vi.stubEnv("AUTHENTIK_ISSUER", issuer);
  vi.stubEnv("AUTHENTIK_CLIENT_ID", "mise");
  vi.stubEnv("AUTHENTIK_CLIENT_SECRET", "client-secret");
});

function cookieHeader() {
  return [...browserCookies].map(([name, value]) => `${name}=${value}`).join("; ");
}

function keepCookies(response: Response) {
  for (const line of response.headers.getSetCookie()) {
    const [pair = "", ...attributes] = line.split(";");
    const [name = "", value = ""] = pair.split(/=(.*)/s);
    if (attributes.some((a) => /^\s*max-age=0$/i.test(a))) browserCookies.delete(name);
    else browserCookies.set(name, value);
  }
}

async function signInThroughAuthentik(auth: ReturnType<typeof createAuth>, callbackURL: string) {
  const start = await auth.handler.GET(new Request(`${APP}/api/auth/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`));
  expect(start.status).toBe(302);
  const authorize = new URL(start.headers.get("location") ?? "");
  expect(authorize.href.startsWith(`${issuer}authorize/`)).toBe(true);
  keepCookies(start);
  nonce = authorize.searchParams.get("nonce") ?? "";
  const state = authorize.searchParams.get("state") ?? "";
  const back = await auth.handler.GET(
    new Request(`${APP}/api/auth/callback/authentik?code=the-code&state=${state}`, {
      headers: { cookie: cookieHeader() },
    }),
  );
  keepCookies(back);
  return back;
}

it("refuses to start without its configuration, naming what is missing", () => {
  vi.stubEnv("AUTHENTIK_ISSUER", undefined);
  vi.stubEnv("BETTER_AUTH_SECRET", "short");
  expect(() => createAuth()).toThrow(/AUTHENTIK_ISSUER is not set/);
  expect(() => createAuth()).toThrow(/BETTER_AUTH_SECRET must be at least 32 characters/);
});

it("hands the Authentik identity to onSignIn and keeps the App's user id on the session", async () => {
  const onSignIn = vi.fn(async (identity: AuthentikIdentity) => `user-for-${identity.sub}`);
  const auth = createAuth({ onSignIn });
  expect(await auth.currentUser()).toBeNull();

  const back = await signInThroughAuthentik(auth, "/recipes");

  expect(new URL(back.headers.get("location") ?? "", APP).pathname).toBe("/recipes");
  expect(onSignIn).toHaveBeenCalledWith(PERSON);
  expect(await auth.currentUser()).toEqual({ id: "user-for-ak-42", ...PERSON });
});

it("lets a person through requireGroup only for groups Authentik gave them", async () => {
  const auth = createAuth();
  await signInThroughAuthentik(auth, "/");

  expect((await auth.requireGroup("mise-users")).id).toBe("ak-42");
  await expect(auth.requireGroup("admins")).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
});

it("gives a signed-in person no way to grant themselves a group", async () => {
  const auth = createAuth();
  await signInThroughAuthentik(auth, "/");

  const attempt = await auth.handler.POST(
    new Request(`${APP}/api/auth/update-user`, {
      method: "POST",
      headers: { cookie: cookieHeader(), origin: APP, "content-type": "application/json" },
      body: JSON.stringify({ groups: ["admins"] }),
    }),
  );

  expect(attempt.status).toBe(404);
  expect((await auth.currentUser())?.groups).toEqual(["mise-users"]);
});
