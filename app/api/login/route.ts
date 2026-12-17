import { auth } from "@/lib/auth";
import { allowed, configured, limit } from "@/lib/server";
import { z } from "zod";
export async function POST(req: Request) {
  if (!configured() || !allowed(req, 2048))
    return new Response(null, { status: 403 });
  if (!(await limit(req, "login", 8)))
    return new Response(null, { status: 429 });
  try {
    const { email, password } = z
      .strictObject({
        email: z.email().max(254),
        password: z.string().min(14).max(128),
      })
      .parse(await req.json());
    if (email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase()) {
      const response = await auth().api.signInEmail({
        body: { email, password, rememberMe: false },
        headers: req.headers,
        asResponse: true,
      });
      if (response.ok)
        return new Response(null, { status: 204, headers: response.headers });
    }
  } catch {}
  return new Response(null, { status: 401 });
}
