// Edge-safe: the middleware imports this, so it must not pull in the server-only auth instance.

export const AUTH_PATH = "/api/auth";

/** The package's own GET route that starts sign-in at Authentik and returns to `callbackURL`. */
export function signInPath(callbackURL = "/"): string {
  return `${AUTH_PATH}/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`;
}
