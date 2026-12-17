import { owner } from "@/lib/server";
import { pages, db } from "@/lib/db";
import { readSite } from "@/lib/content";
import Portfolio, { Case } from "@/components/Portfolio";
import { redirect, notFound } from "next/navigation";
export const metadata = { robots: { index: false, follow: false } };
export default async function Preview({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; kind?: string }>;
}) {
  if (!(await owner())) redirect("/admin");
  const [row] = await db.select({ draft: pages.draft }).from(pages);
  const s = readSite(row.draft),
    { slug, kind } = await searchParams;
  if (slug) {
    const p = s.lists[kind === "Writing" ? "Writing" : "Projects"].find(
      (p) => p.slug === slug,
    );
    if (!p) notFound();
    return <Case post={kind === "Writing"} p={p} s={s} preview />;
  }
  for (const key of Object.keys(s.lists))
    s.lists[key] = s.lists[key].filter((p) => p.visible);
  return <Portfolio s={s} preview />;
}
