import { ContentLink } from "@/components/ContentLink";
import { topicsOf, type Site, type Entry } from "@/lib/content";
import { Choreography, Exhibit, Magnet, Nav } from "./Studio";
import {
  ArrowDown,
  ArrowUpRight,
  Plane,
  Ticket,
  Flag,
  Globe2,
} from "lucide-react";
import Link from "next/link";
import Contact from "./Contact";
import Markdown from "react-markdown";
import { Portrait } from "./Portrait";
import { Album, Filter } from "./Album";
import Github from "./Github";
export function theme(s: Site) {
  return {
    "--ink": s.ink,
    "--paper": s.paper,
    "--accent": s.accent,
  } as React.CSSProperties;
}
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      <Markdown
        skipHtml
        components={{ a: ContentLink, img: () => null, h1: "h2" }}
      >
        {text}
      </Markdown>
    </div>
  );
}
const photos = (p: Entry) => [p.media, ...(p.gallery ?? [])].filter(Boolean);
function Links({ p }: { p: Entry }) {
  return (
    <div className="links">
      {p.github && <ContentLink href={p.github}>GitHub ↗</ContentLink>}
      {p.url && <ContentLink href={p.url}>Visit ↗</ContentLink>}
    </div>
  );
}
export function Case({
  s,
  p,
  preview = false,
  post = false,
}: {
  s: Site;
  p: Entry;
  preview?: boolean;
  post?: boolean;
}) {
  return (
    <main className="site reader" style={theme(s)}>
      <Link
        href={preview ? "/preview" : "/#" + (post ? "Writing" : "Projects")}
      >
        ← {post ? "Notebook" : "Things I’ve built"}
      </Link>
      <article>
        <small>
          {p.category} {p.tags}
        </small>
        <h1>{p.title}</h1>
        <p>{p.subtitle}</p>
        <Album photos={photos(p)} title={p.title} />
        {!post && p.slug === "movie-library" && !p.media && (
          <div className="cover c0">
            <div className="movie" />
          </div>
        )}
        {!post && p.slug === "knot-studies" && !p.media && <Exhibit />}
        <Prose text={p.text} />
        <Links p={p} />
      </article>
    </main>
  );
}
export function Sun() {
  return (
    <svg viewBox="0 0 100 100" className="sun" aria-hidden>
      <path
        fill="var(--accent)"
        d={
          Array.from({ length: 32 }, (_, i) => {
            const a = (i * Math.PI) / 16,
              r = i % 2 ? 36 : 50;
            return (
              (i ? "L" : "M") +
              (50 + Math.cos(a) * r) +
              " " +
              (50 + Math.sin(a) * r)
            );
          }).join("") + "Z"
        }
      />
      <g stroke="#23211e" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M38 36v10m22-10v10M30 56q20 28 40 0" />
      </g>
    </svg>
  );
}
function Hero({
  s,
  preview,
  has,
}: {
  s: Site;
  preview: boolean;
  has: (name: string) => boolean;
}) {
  const words = s.headline.split(/\s+/);
  const links: [string, string][] = [];
  for (const [key, label] of [
    ["Story", "My story"],
    ["Projects", "Projects"],
    ["Community", "Beyond"],
    ["Writing", "Notes"],
    ["Playground", "Playground"],
  ])
    if (has(key))
      links.push([
        key === "Playground" && !preview ? "/playground" : "#" + key,
        label,
      ]);
  return (
    <>
      <header>
        <a href="#top" className="brand">
          {s.logo}
          <Sun />
        </a>
        <Nav links={links} />
        {has("Contact") && (
          <Magnet href="#Contact">
            {s.contactTitle}
            <ArrowUpRight size={18} />
          </Magnet>
        )}
      </header>
      <section className="opening">
        <div className="hello">
          <div className="script greet">
            {s.greeting}
            <svg viewBox="0 0 102 46" aria-hidden>
              <path d="M4 13Q50 -8 92 36m-3-21 5 23-23-3" />
            </svg>
          </div>
          <h1
            style={
              {
                "--count": Math.max(8, ...words.map((w) => w.length)),
              } as React.CSSProperties
            }
          >
            {words.map((w, i) => (
              <span className="line" key={i}>
                <span>
                  {w}
                  {i === words.length - 1 && <i>.</i>}
                </span>{" "}
              </span>
            ))}
          </h1>
          <p>{s.intro}</p>
          <Magnet href={has("About") ? "#About" : links[0]?.[0] || "#bottom"}>
            {s.cta}
            <ArrowDown size={20} />
          </Magnet>
        </div>
        <div className="scrap">
          <figure className="photo">
            <div className="picture">
              {s.portrait ? (
                <Portrait src={s.portrait} alt={s.name} framing={s.framing} />
              ) : (
                <div
                  className="buddy"
                  role="img"
                  aria-label="Illustrated computer standing in for a personal photograph"
                />
              )}
            </div>
            <figcaption className="script">
              {s.portrait ? s.photoNote : "me, for now :)"}
            </figcaption>
            <Exhibit badge />
            <svg className="rays" viewBox="0 0 90 80" aria-hidden>
              <path d="M6 63l41 4M23 20l33 27M66 5l4 29" />
            </svg>
          </figure>
          <div className="stamp">
            <Globe2 />
            <span>{s.location}</span>
          </div>
        </div>
      </section>
      <div className="ticker">
        <span>
          <i />
          Currently
        </span>
        <strong>{s.status}</strong>
        {has("Now") && (
          <Link href={preview ? "#Now" : "/now"}>More on my now page ↗</Link>
        )}
      </div>
    </>
  );
}
const labels: Record<string, string> = {
  About: "A little about me",
  Story: "My story",
  Projects: "Things I’ve built",
  Community: "Beyond the keyboard",
  Achievements: "Little & big wins",
  Writing: "Notes to self",
  Expertise: "My toolbox",
  Now: "Right now",
  Playground: "Playground",
  Services: "Freelance work",
};
export default function Portfolio({
  s,
  preview = false,
}: {
  s: Site;
  preview?: boolean;
}) {
  const list = s.layout.filter(
    (v) =>
      v.visible &&
      (v.title === "Contact" ||
        (v.title === "About" && s.bio) ||
        s.lists[v.title]?.some((p) => p.visible) ||
        (v.title === "Open source" && s.githubUser)),
  );
  const has = (k: string) => list.some((v) => v.title === k);
  return (
    <main className="site" id="top" style={theme(s)}>
      <Choreography />
      {preview && (
        <a className="preview" href="/admin">
          Private preview · Edit
        </a>
      )}
      <Hero s={s} has={has} preview={preview} />
      {list.map(({ title: k }, i) => {
        const entries = s.lists[k]?.filter((p) => p.visible) ?? [];
        const heading = (
          <div className="chapter-heading">
            <small>({String(i + 1).padStart(2, "0")})</small>
            <h2>{k === "Contact" ? s.contactTitle : labels[k] || k}</h2>
          </div>
        );
        const path = (p: Entry) =>
          preview
            ? "/preview?kind=" + k + "&slug=" + p.slug
            : (k === "Writing" ? "/notes/" : "/work/") + p.slug;
        return (
          <section className="chapter" id={k.replace(" ", "-")} key={k}>
            {k === "Story" ? (
              <>
                <div className="story-left">
                  {heading}
                  <Sun />
                </div>
                <div className="timeline">
                  <div className="progress" />
                  {entries.map((p) => (
                    <div key={p.id} className="beat reveal">
                      <small>{p.subtitle}</small>
                      <h3>{p.title}</h3>
                      <Prose text={p.text} />
                      <Album photos={photos(p)} title={p.title} />
                      <Links p={p} />
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                {heading}
                {k === "About" ? (
                  <p className="bio reveal">{s.bio}</p>
                ) : k === "Projects" ? (
                  <Filter tags={entries.map((p) => p.category || "")}>
                    {entries.map((p, j) => (
                      <div className="build project-reveal" key={p.id}>
                        {photos(p).length ? (
                          <Album title={p.title} photos={photos(p)} />
                        ) : (
                          <div className={"cover c" + (j % 3)}>
                            {p.slug === "knot-studies" ? (
                              <div className="knot" />
                            ) : p.slug === "movie-library" ? (
                              <div
                                className="movie"
                                role="img"
                                aria-label="Movie Library search screenshot"
                              />
                            ) : p.slug === "todo-mern" ? (
                              <div className="taskpaper script">
                                <del>☑ Build a list</del>
                                <span>☑ Save a task</span>
                                <span>☐ Take a break</span>
                              </div>
                            ) : (
                              <b>{p.title}</b>
                            )}
                          </div>
                        )}
                        <h3>
                          {p.detail === false ? (
                            p.title
                          ) : (
                            <Link href={path(p)}>{p.title} ↗</Link>
                          )}
                        </h3>
                        <p>{p.subtitle}</p>
                        {p.detail === false && <Prose text={p.text} />}
                        <Links p={p} />
                      </div>
                    ))}
                  </Filter>
                ) : k === "Community" ? (
                  <>
                    <div className="collage">
                      {entries.map((p, j) => (
                        <div key={p.id} className="memory">
                          <figure>
                            {photos(p).length ? (
                              <Album title={p.title} photos={photos(p)} />
                            ) : (
                              <div className={"postcard c" + (j % 3)}>
                                {j % 3 === 1 ? (
                                  <Plane />
                                ) : j % 3 ? (
                                  <Flag />
                                ) : (
                                  <Ticket />
                                )}
                                <b>{p.title}</b>
                              </div>
                            )}
                            <figcaption className="script">
                              {p.subtitle}
                            </figcaption>
                          </figure>
                          <details>
                            <summary>{p.title}</summary>
                            <Prose text={p.text} />
                            <Links p={p} />
                          </details>
                        </div>
                      ))}
                    </div>
                    {has("Playground") &&
                      s.lists.Playground.some(
                        (p) => p.visible && p.scene === "atlas",
                      ) &&
                      !preview &&
                      entries.some(
                        (p) => p.lat !== undefined && p.lon !== undefined,
                      ) && (
                        <Link className="pill atlas-link" href="/playground">
                          <Globe2 /> Spin the hackathon globe ↗
                        </Link>
                      )}
                  </>
                ) : k === "Open source" ? (
                  <Github user={s.githubUser} entries={entries} />
                ) : k === "Writing" ? (
                  entries.map((p) => (
                    <Link href={path(p)} key={p.id} className="note reveal">
                      <small>{p.tags}</small>
                      <h3>{p.title} ↗</h3>
                      <p>{p.subtitle}</p>
                    </Link>
                  ))
                ) : k === "Contact" ? (
                  preview ? (
                    <p>Contact is disabled in preview.</p>
                  ) : (
                    <Contact topics={topicsOf(s)} />
                  )
                ) : k === "Expertise" ? (
                  <div className="toolsList">
                    {entries.map((p) => (
                      <div key={p.id}>
                        {p.title} {p.subtitle} {p.text}
                        <Links p={p} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="entries">
                    {entries.map((p) => (
                      <div key={p.id} className="reveal">
                        <small>{p.subtitle}</small>
                        <h3>{p.title}</h3>
                        <Prose text={p.text} />
                        <Album photos={photos(p)} title={p.title} />
                        <Links p={p} />
                      </div>
                    ))}
                    {!preview && (k === "Now" || k === "Playground") && (
                      <Link className="pill" href={"/" + k.toLowerCase()}>
                        {k === "Now" ? "Visit /now" : "Go play"} ↗
                      </Link>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        );
      })}
      <footer id="bottom">
        <span>{s.name}</span>
        {s.lists.Social.map((p) => (
          <ContentLink key={p.id} href={p.url}>
            {p.title} ↗
          </ContentLink>
        ))}
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
