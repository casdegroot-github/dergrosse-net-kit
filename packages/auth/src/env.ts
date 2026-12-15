import * as z from "zod";

const required = z.string({ error: "is not set" }).min(1, "is not set");

const url = (example: string) =>
  z.url({ error: (issue) => (issue.input === undefined ? "is not set" : `must be a URL like ${example}`) });

const schema = z.object({
  BETTER_AUTH_SECRET: required.min(32, "must be at least 32 characters (openssl rand -base64 32)"),
  BETTER_AUTH_URL: url("https://mise.dergrosse.ch (the App's public address)"),
  AUTHENTIK_ISSUER: url("https://authentik.dergrosse.ch/application/o/mise/"),
  AUTHENTIK_CLIENT_ID: required,
  AUTHENTIK_CLIENT_SECRET: required,
});

export type AuthEnv = z.infer<typeof schema>;

export function readAuthEnv(env: Record<string, string | undefined>): AuthEnv {
  const result = schema.safeParse(env);
  if (result.success) return result.data;
  const problems = result.error.issues.map((issue) => `  ${issue.path.join(".")} ${issue.message}`);
  throw new Error(`Sign-in is not configured:\n${problems.join("\n")}`);
}
