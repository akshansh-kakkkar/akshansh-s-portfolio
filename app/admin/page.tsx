import { readSite } from "@/lib/content";
import { configured, owner } from "@/lib/server";
import { db, pages, messages } from "@/lib/db";
import { desc } from "drizzle-orm";
import Dashboard, { Login } from "./Dashboard";
import "./admin.css";
export const metadata = {
  title: "Portfolio studio",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!configured())
    return (
      <main className="p-12">
        Configure the database and owner credentials, then migrate and seed
        before signing in.
      </main>
    );
  if (!(await owner())) return <Login />;
  const [page] = await db
    .select({ content: pages.draft, revision: pages.revision })
    .from(pages);
  const inbox = await db
    .select()
    .from(messages)
    .orderBy(desc(messages.created));
  return <Dashboard {...page} content={readSite(page.content)} inbox={inbox} />;
}
