# @casdegroot-github/auth

How a dergrosse-net App signs people in (infra repo ADR-0020): through Authentik, the only
sign-in. The App has no passwords; it gets the person's Authentik `sub`, email, name and groups,
and keeps its own user row.

**Why Better Auth.** It is the maintained choice for new Next.js apps: the Auth.js team joined it
in 2025, and next-auth v5 never left beta and gets security fixes only. Its generic OIDC plugin
does discovery, PKCE, nonce and ID-token checks, and Authentik's end-session logout, and without
a database it keeps the whole session in an encrypted cookie, so the package adds no tables. The
runner-up, next-auth v5, has a ready Authentik provider and the same cookie sessions, but no
future.

- **Settings**, the same names in every App, checked when `createAuth()` runs (not during
  `next build`): `BETTER_AUTH_SECRET` (sops, at least 32 characters: `openssl rand -base64 32`),
  `BETTER_AUTH_URL` (`https://mise.dergrosse.ch`), `AUTHENTIK_ISSUER`
  (`https://authentik.dergrosse.ch/application/o/mise/`), `AUTHENTIK_CLIENT_ID`,
  `AUTHENTIK_CLIENT_SECRET` (sops).
- **Authentik provider** (the App's blueprint, like `stacks/leesvoer/blueprints/leesvoer.yaml`):
  redirect URI `https://<app host>/api/auth/callback/authentik` (strict); scope mappings
  `openid`, `email` and `profile`, whose managed mapping carries the `groups` claim; the
  `<slug>-users` and `admins` bindings decide who gets in at all.
- **Sessions** last 30 days from sign-in. Groups are read at sign-in, so a group change reaches
  someone already signed in at their next sign-in. Signing out also ends their Authentik session.

```ts
// src/server/auth.ts
import { createAuth } from "@casdegroot-github/auth";

export const auth = createAuth({
  // Every sign-in: upsert the App's user by `sub`, return its id (becomes `user.id`).
  onSignIn: async ({ sub, email, name }) => upsertUser({ sub, email, name }),
});

// src/app/api/auth/[...all]/route.ts
export const { GET, POST } = auth.handler;

// src/middleware.ts: signed-out visitors go to Authentik and come back to the page they asked for
import { authMiddleware } from "@casdegroot-github/auth/middleware";
export default authMiddleware({ publicPaths: ["/api/mcp"] });
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
```

In server code: `await auth.currentUser()` (`{ id, sub, email, name, groups }` or `null`),
`await auth.requireUser()` (redirects to sign-in), `await auth.requireGroup("admins")` (others get
the not-found page), `hasGroup(user, "admins")`, and `auth.signOut()` as a server action. A link
to `signInPath("/somewhere")` signs in and returns there.

Install from GitHub Packages; the App's `.npmrc` needs
`@casdegroot-github:registry=https://npm.pkg.github.com` and a token that can read packages.
