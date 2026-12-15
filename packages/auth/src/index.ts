import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { genericOAuth } from "better-auth/plugins/generic-oauth";
import { headers } from "next/headers.js";
import { notFound, redirect } from "next/navigation.js";
import { readAuthEnv, type AuthEnv } from "./env.js";
import { AUTH_PATH, signInPath } from "./paths.js";

export { signInPath } from "./paths.js";

/** Who Authentik says signed in. `groups` are the person's Authentik group names. */
export type AuthentikIdentity = { sub: string; email: string; name: string; groups: string[] };

/** The signed-in person; `id` is the App's own user id from `onSignIn`, or the Authentik `sub`. */
export type User = AuthentikIdentity & { id: string };

export type AuthOptions = {
  /**
   * Runs on every sign-in, after Authentik has vouched for the person: upsert the App's user row
   * here (keyed by `sub`) and return its id, which becomes `User.id`.
   */
  onSignIn?: (identity: AuthentikIdentity) => string | Promise<string>;
};

const PROVIDER = "authentik";
// Stateless sessions end at this age however active the person is, so this also bounds how long
// a group change in Authentik takes to reach someone who stays signed in.
const SESSION_SECONDS = 30 * 86_400;

function createBetterAuth(env: AuthEnv, options: AuthOptions) {
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: AUTH_PATH,
    // No database: the session lives in an encrypted cookie, and the App's tables stay its own.
    session: { expiresIn: SESSION_SECONDS },
    // Better Auth fills user fields from the provider profile only if they accept input, and the
    // one route that would let a signed-in person set them (and so grant themselves groups) is
    // update-user, which is off. Sign-up by password is off too, as no password sign-in is enabled.
    user: {
      additionalFields: {
        sub: { type: "string" },
        groups: { type: "string[]" },
        appUserId: { type: "string" },
      },
    },
    disabledPaths: ["/update-user"],
    plugins: [
      genericOAuth({
        config: [
          {
            providerId: PROVIDER,
            discoveryUrl: new URL(".well-known/openid-configuration", withSlash(env.AUTHENTIK_ISSUER)).href,
            clientId: env.AUTHENTIK_CLIENT_ID,
            clientSecret: env.AUTHENTIK_CLIENT_SECRET,
            // Authentik's managed `profile` scope mapping carries the `groups` claim.
            scopes: ["openid", "profile", "email"],
            requireIdTokenVerification: true,
            overrideUserInfo: true,
            mapProfileToUser: async (profile) => {
              const identity: AuthentikIdentity = {
                sub: String(profile.sub),
                email: profile.email ?? "",
                name: profile.name ?? "",
                groups: Array.isArray(profile.groups) ? profile.groups.map(String) : [],
              };
              const appUserId = options.onSignIn ? await options.onSignIn(identity) : identity.sub;
              return { ...identity, appUserId, emailVerified: profile.email_verified === true };
            },
          },
        ],
      }),
      nextCookies(),
    ],
  });
}

function withSlash(url: string): string {
  return url.endsWith("/") ? url : `${url}/`;
}

/**
 * Sign-in through Authentik for one App. Call once in a server module and export the result.
 * Reads and checks its configuration from the environment straight away.
 */
export function createAuth(options: AuthOptions = {}) {
  let instance: ReturnType<typeof createBetterAuth> | undefined;
  const auth = () => (instance ??= createBetterAuth(readAuthEnv(process.env), options));
  // `next build` imports route modules to analyse them, without the runtime environment.
  if (process.env.NEXT_PHASE !== "phase-production-build") auth();

  async function startSignIn(request: Request): Promise<Response> {
    const requested = new URL(request.url).searchParams.get("callbackURL") ?? "/";
    const callbackURL = requested.startsWith("/") && !requested.startsWith("//") ? requested : "/";
    const started = await auth().api.signInSocial({
      body: { provider: PROVIDER, callbackURL, disableRedirect: true },
      headers: request.headers,
      asResponse: true,
    });
    const { url } = (await started.json()) as { url: string };
    const response = new Response(null, { status: 302, headers: { Location: url } });
    for (const cookie of started.headers.getSetCookie()) response.headers.append("Set-Cookie", cookie);
    return response;
  }

  async function currentUser(): Promise<User | null> {
    const session = await auth().api.getSession({ headers: await headers() });
    if (!session) return null;
    const { sub, email, name, groups, appUserId } = session.user;
    return { id: appUserId, sub, email, name, groups };
  }

  async function requireUser(): Promise<User> {
    return (await currentUser()) ?? redirect(signInPath());
  }

  return {
    /** Mount as `app/api/auth/[...all]/route.ts`: `export const { GET, POST } = auth.handler;` */
    handler: {
      GET: (request: Request) =>
        new URL(request.url).pathname === `${AUTH_PATH}/sign-in` ? startSignIn(request) : auth().handler(request),
      POST: (request: Request) => auth().handler(request),
    },
    currentUser,
    /** The signed-in person, or a redirect to sign-in. */
    requireUser,
    /** The signed-in person if they are in `group`; anyone else gets the not-found page. */
    async requireGroup(group: string): Promise<User> {
      const user = await requireUser();
      return hasGroup(user, group) ? user : notFound();
    },
    /** For a server action: ends the App's session and the person's Authentik session. */
    async signOut(): Promise<never> {
      const result = await auth().api.signOut({ headers: await headers(), body: { disableRedirect: true } });
      redirect(result.url ?? "/");
    },
  };
}

export function hasGroup(user: Pick<User, "groups">, group: string): boolean {
  return user.groups.includes(group);
}
