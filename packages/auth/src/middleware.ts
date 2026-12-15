import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server.js";
import { AUTH_PATH, signInPath } from "./paths.js";

/**
 * Next.js middleware that sends signed-out visitors to Authentik and back to the page they asked for.
 * It only checks that a session cookie is present, which works on the edge runtime;
 * `currentUser()` is what verifies the session.
 */
export function authMiddleware({ publicPaths = [] }: { publicPaths?: string[] } = {}) {
  return (request: NextRequest) => {
    const { pathname, search } = request.nextUrl;
    const isPublic = [AUTH_PATH, ...publicPaths].some((path) => pathname.startsWith(path));
    if (isPublic || getSessionCookie(request)) return NextResponse.next();
    return NextResponse.redirect(new URL(signInPath(pathname + search), request.url));
  };
}
