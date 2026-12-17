import "server-only";
import { headers } from "next/headers";
import { unstable_cache } from "next/cache";
import { createHash } from "node:crypto";
import { auth } from "./auth";
import { db, pages, pool } from "./db";
import { initial, readSite, visible } from "./content";
export const configured = () =>
  Boolean(
    process.env.DATABASE_URL &&
    process.env.ADMIN_EMAIL &&
    process.env.BETTER_AUTH_SECRET &&
    process.env.SITE_URL,
  );
export async function owner() {
  if (!configured()) return false;
  const session = await auth().api.getSession({ headers: await headers() });
  return (
    !!session && session.user.email === process.env.ADMIN_EMAIL?.toLowerCase()
  );
}
export const live = unstable_cache(
  async () => {
    if (!process.env.DATABASE_URL) return visible(initial());
    const [row] = await db.select({ live: pages.live }).from(pages);
    return visible(readSite(row.live));
  },
  [
    "published-personal-v3",
    createHash("sha256")
      .update(process.env.DATABASE_URL ?? "sample")
      .digest("hex"),
  ],
  { tags: ["portfolio"], revalidate: 300 },
);
export function allowed(req: Request, max = 1000000) {
  const size = Number(req.headers.get("content-length") ?? Infinity);
  return (
    !!process.env.SITE_URL &&
    req.headers.get("origin") === new URL(process.env.SITE_URL).origin &&
    size <= max
  );
}
export async function limit(
  req: Request,
  zone: string,
  count: number,
  subject?: string,
) {
  const ip =
    subject ??
    (process.env.VERCEL
      ? (req.headers.get("x-vercel-forwarded-for") ??
        req.headers.get("x-forwarded-for"))
      : "local") ??
    "unknown";
  const key = zone + createHash("sha256").update(ip).digest("hex");
  const { rows } = await pool.query(
    "INSERT INTO limits VALUES ($1,1,now()+interval '10 minutes') ON CONFLICT(key) DO UPDATE SET n=CASE WHEN limits.expires<=now() THEN 1 ELSE limits.n+1 END,expires=CASE WHEN limits.expires<=now() THEN now()+interval '10 minutes' ELSE limits.expires END RETURNING n",
    [key],
  );
  if (Math.random() < 0.02)
    await pool.query("DELETE FROM limits WHERE expires<now()");
  return rows[0].n <= count;
}
