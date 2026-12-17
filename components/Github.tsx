import { ContentLink } from "@/components/ContentLink";
import { z } from "zod";
import type { Entry } from "@/lib/content";
const stats = z.object({ public_repos: z.number(), followers: z.number() });
async function profile(user: string) {
  if (!user) return;
  try {
    const r = await fetch(
      "https://api.github.com/users/" + encodeURIComponent(user),
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(1600) },
    );
    if (r.ok) return stats.parse(await r.json());
  } catch {
    return;
  }
}
export default async function Github({
  user,
  entries,
}: {
  user: string;
  entries: Entry[];
}) {
  const data = await profile(user);
  return (
    <div className="repos">
      {user && (
        <ContentLink href={"https://github.com/" + user}>
          @{user} ↗{" "}
          {data && (
            <small>
              {" "}
              · {data.public_repos} public repositories · {data.followers}{" "}
              followers
            </small>
          )}
        </ContentLink>
      )}
      {entries.map((p) => (
        <div key={p.id}>
          <h3>
            {p.github || p.url ? (
              <ContentLink href={p.github || p.url}>{p.title} ↗</ContentLink>
            ) : (
              p.title
            )}
          </h3>
          <p>
            {p.subtitle} {p.text}
          </p>
        </div>
      ))}
    </div>
  );
}
