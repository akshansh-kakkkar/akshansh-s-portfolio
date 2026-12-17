import { ContentLink } from "@/components/ContentLink";
import { live } from "@/lib/server";
import { theme, Prose } from "@/components/Portfolio";
import { Album } from "@/components/Album";
import Link from "next/link";
import { notFound } from "next/navigation";
export const metadata = { title: "Now · Akshansh Kakkar" };
export default async function Now() {
  const s = await live();
  if (!s.lists.Now.length) notFound();
  return (
    <main className="site reader" style={theme(s)}>
      <Link href="/">← Home</Link>
      <article>
        <h1>Right now</h1>
        <p>{s.status}</p>
        {s.lists.Now.map((p) => (
          <section key={p.id}>
            <h2>{p.title}</h2>
            <small>{p.subtitle}</small>
            <Prose text={p.text} />
            <Album
              title={p.title}
              photos={[p.media, ...(p.gallery ?? [])].filter(Boolean)}
            />
            {p.url && <ContentLink href={p.url}>Visit ↗</ContentLink>}
          </section>
        ))}
      </article>
    </main>
  );
}
