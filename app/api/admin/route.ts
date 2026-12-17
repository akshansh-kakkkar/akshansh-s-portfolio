import { allowed, owner, limit } from "@/lib/server";
import { db, messages, pages } from "@/lib/db";
import { schema } from "@/lib/content";
import { upload, videoUpload } from "@/lib/upload";
import { eq, and, sql } from "drizzle-orm";
import { z } from "zod";
import { revalidateTag, revalidatePath } from "next/cache";
const command = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.enum(["save", "publish"]),
    revision: z.int().positive(),
    content: schema,
  }),
  z.strictObject({
    action: z.literal("status"),
    id: z.uuid(),
    status: z.enum(["New", "Read", "Replied", "Archived"]),
  }),
]);
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
export async function POST(req: Request) {
  if (!allowed(req, 4100000) || !(await owner()))
    return fail("Unauthorized", 403);
  try {
    if (!(await limit(req, "owner", 180)))
      return fail("Too many operations", 429);
    const stage = new URL(req.url).searchParams.get("video");
    if (stage)
      return allowed(req, 65536)
        ? await videoUpload(req, stage)
        : fail("Invalid upload request", 413);
    if (new URL(req.url).searchParams.has("upload")) return await upload(req);
    if (!allowed(req)) return fail("Content exceeds 1 MB", 413);
    const parsed = command.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      const i = parsed.error.issues[0];
      return fail(i.path.join(".") + " " + i.message);
    }
    const cmd = parsed.data;
    if (cmd.action === "status") {
      const [row] = await db
        .update(messages)
        .set({ status: cmd.status })
        .where(eq(messages.id, cmd.id))
        .returning({ id: messages.id });
      return row ? Response.json(row) : fail("Unknown inquiry", 404);
    }
    const s = cmd.content;
    const files = [
      s.portrait,
      s.shareImage,
      ...Object.values(s.lists)
        .flat()
        .flatMap((p) => [p.media, ...(p.gallery ?? [])]),
    ];
    if (
      files.some(
        (url) =>
          url &&
          (!process.env.CLOUDINARY_CLOUD_NAME ||
            !url.startsWith(
              "https://res.cloudinary.com/" +
                process.env.CLOUDINARY_CLOUD_NAME +
                "/",
            ) ||
            url.includes("..") ||
            !url.includes("/portfolio/")),
      )
    )
      return fail("Use the portfolio media library");
    const publish = cmd.action === "publish";
    const [row] = await db
      .update(pages)
      .set({
        draft: s,
        ...(publish ? { live: s } : {}),
        revision: sql`revision+1`,
      })
      .where(and(eq(pages.id, 1), eq(pages.revision, cmd.revision)))
      .returning({ revision: pages.revision });
    if (!row)
      return fail("A newer version exists. Copy your edits and reload.", 409);
    if (publish) {
      revalidateTag("portfolio", { expire: 0 });
      revalidatePath("/", "layout");
    }
    return Response.json(row);
  } catch {
    return fail(
      "Operation failed. Check configuration and reload before retrying.",
      503,
    );
  }
}
