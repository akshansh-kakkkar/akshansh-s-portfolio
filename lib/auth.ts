import { betterAuth } from "better-auth";
import { pool } from "./db";
export function createAuth(seed = false) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (
    !secret ||
    secret.length < 32 ||
    !process.env.DATABASE_URL ||
    !process.env.SITE_URL
  )
    throw Error("Check database, site URL and auth secret");
  return betterAuth({
    secret,
    baseURL: process.env.SITE_URL,
    database: pool,
    emailAndPassword: {
      enabled: true,
      disableSignUp: !seed,
      minPasswordLength: 14,
    },
    session: { expiresIn: 28800, disableSessionRefresh: true },
    advanced: { useSecureCookies: process.env.SITE_URL.startsWith("https:") },
  });
}
let instance: ReturnType<typeof createAuth> | undefined;
export function auth() {
  return (instance ??= createAuth());
}
