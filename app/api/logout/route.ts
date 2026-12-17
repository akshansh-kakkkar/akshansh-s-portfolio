import { auth } from "@/lib/auth";
import { allowed, owner } from "@/lib/server";
export async function POST(req: Request) {
  if (!allowed(req) || !(await owner()))
    return new Response(null, { status: 403 });
  return auth().api.signOut({ headers: req.headers, asResponse: true });
}
