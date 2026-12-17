import { ContentLink } from "@/components/ContentLink";
import { live } from "@/lib/server";
import { theme, Prose } from "@/components/Portfolio";
import { Exhibit } from "@/components/Studio";
import { Album } from "@/components/Album";
import Link from "next/link";
import { notFound } from "next/navigation";
export const metadata = { title: "Playground · Akshansh Kakkar" };
export default async function Playground() {
  const s = await live();
  if (!s.lists.Playground.length) notFound();
  const places = s.lists.Community.flatMap((p) =>
    p.lat !== undefined && p.lon !== undefined
      ? [{ title: p.title, lat: p.lat, lon: p.lon }]
      : [],
  );
  return (
    <main className="site reader" style={theme(s)}>
      <Link href="/">← Home</Link>
      <article>
        <h1>Playground</h1>
        {s.lists.Playground.map((p) => (
          <section key={p.id}>
            <h2>{p.title}</h2>
            <p>{p.subtitle}</p>
            <Prose text={p.text} />
            {p.scene === "atlas" && places.length > 0 && (
              <Exhibit places={places} />
            )}
            {p.scene === "knots" && <Exhibit />}
            <Album
              title={p.title}
              photos={[p.media, ...(p.gallery ?? [])].filter(Boolean)}
            />
            {p.url && <ContentLink href={p.url}>Open experiment ↗</ContentLink>}
          </section>
        ))}
      </article>
    </main>
  );
}
