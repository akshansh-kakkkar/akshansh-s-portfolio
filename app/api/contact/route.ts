import { topicsOf } from "@/lib/content";
import { allowed, limit, live } from "@/lib/server";
import { db, messages } from "@/lib/db";
import { inquiry } from "@/lib/content";
export async function POST(req: Request) {
  if (!process.env.DATABASE_URL) return new Response(null, { status: 503 });
  if (!allowed(req, 20000)) return new Response(null, { status: 403 });
  try {
    const parsed = inquiry.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return new Response(null, { status: 400 });
    const site = await live();
    if (!topicsOf(site).includes(parsed.data.type))
      return new Response(null, { status: 400 });
    if (!site.layout.some((t) => t.title === "Contact" && t.visible))
      return new Response(null, { status: 404 });
    if (
      !(await limit(req, "contact", 5)) ||
      !(await limit(req, "email", 2, parsed.data.email.toLowerCase()))
    )
      return new Response(null, { status: 429 });
    await db.insert(messages).values({ body: parsed.data });
    return Response.json({ received: true }, { status: 201 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
