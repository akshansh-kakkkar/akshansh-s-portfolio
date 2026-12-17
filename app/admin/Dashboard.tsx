"use client";
import { ContentLink } from "@/components/ContentLink";
import { useEffect, useRef, useState } from "react";
import type { messages } from "@/lib/db";
import { item, groups, categories, type Entry, type Site } from "@/lib/content";
import { uploadVideo } from "./video-upload";
import { imageLimit, videoLimit, videoType } from "@/lib/media-limits";
import { FramingEditor } from "./FramingEditor";
import { MediaField } from "./MediaField";
import { Button } from "@/components/ui/button";
import Markdown from "react-markdown";
import { GripVertical, ChevronUp, ChevronDown } from "lucide-react";
type Message = typeof messages.$inferSelect;
const panels = {
  Profile: [
    "name",
    "location",
    "bio",
    "portrait",
    "photoNote",
    "githubUser",
    "available",
    "status",
  ],
  Conversation: ["contactTitle", "topics"],
  Hero: ["portrait", "greeting", "headline", "intro", "cta"],
  Branding: ["logo", "accent", "paper", "ink"],
  SEO: ["seoTitle", "description", "shareImage"],
} as const;
const tabs = [
  "Overview",
  ...Object.keys(panels),
  "Sections",
  ...groups,
  "Inquiries",
];
export function Login() {
  const [message, set] = useState("");
  return (
    <main className="cms grid min-h-screen place-items-center">
      <form
        className="sheet w-full max-w-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          set("Signing in…");
          try {
            const r = await fetch("/api/login", {
              method: "POST",
              body: JSON.stringify(
                Object.fromEntries(new FormData(e.currentTarget)),
              ),
            });
            if (r.ok) location.reload();
            else
              set(
                r.status === 429
                  ? "Try again in ten minutes"
                  : "Sign-in failed",
              );
          } catch {
            set("Connection error");
          }
        }}
      >
        <h1>Portfolio studio</h1>
        <label>
          Email
          <input type="email" name="email" autoComplete="username" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        <Button>Sign in</Button>
        <output>{message}</output>
      </form>
    </main>
  );
}
function Rich({
  value,
  change,
}: {
  value: string;
  change: (text: string) => void;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <div>
      <div className="tools">
        {[
          ["Heading", "\n## ", ""],
          ["Bold", "**", "**"],
          ["Italic", "*", "*"],
          ["Link", "[", "](https://)"],
          ["List", "\n- ", ""],
        ].map(([title, before, after]) => (
          <Button
            variant="outline"
            key={title}
            onClick={() => {
              const el = field.current!,
                a = el.selectionStart,
                b = el.selectionEnd;
              el.setRangeText(
                before + (value.slice(a, b) || "Text") + after,
                a,
                b,
                "select",
              );
              change(el.value);
              el.focus();
            }}
          >
            {title}
          </Button>
        ))}
      </div>
      <textarea
        aria-label="Markdown editor"
        ref={field}
        rows={9}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
      <div className="render">
        <Markdown skipHtml components={{ a: ContentLink, img: () => null }}>
          {value}
        </Markdown>
      </div>
    </div>
  );
}
function move<T>(list: T[], from: number, to: number) {
  const next = list.slice();
  if (from >= 0 && to >= 0 && from < next.length && to < next.length)
    next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
export default function Dashboard({
  content,
  revision,
  inbox,
}: {
  content: Site;
  revision: number;
  inbox: Message[];
}) {
  const [s, set] = useState(content),
    [rev, version] = useState(revision),
    [tab, select] = useState("Overview"),
    [notice, say] = useState(""),
    [busy, lock] = useState(false),
    [dirty, mark] = useState(false),
    [mail, update] = useState(inbox);
  const drag = useRef(-1);
  useEffect(() => {
    if (!dirty) return;
    function guard(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty]);
  const entries = s.lists[tab];
  function edit(patch: Partial<Site>) {
    set({ ...s, ...patch });
    mark(true);
    say("");
  }
  function replace(list: Entry[]) {
    edit({ lists: { ...s.lists, [tab]: list } });
  }
  function patch(i: number, changes: Partial<Entry>) {
    replace(entries.map((v, j) => (i === j ? { ...v, ...changes } : v)));
  }
  async function send(
    data: Record<string, unknown> | File,
    assign?: (url: string) => void,
  ) {
    if (data instanceof File) {
      const video = videoType(data.type);
      if (data.size > (video ? videoLimit : imageLimit))
        return say(
          video ? "Maximum video size is 50 MB" : "Maximum image size is 4 MB",
        );
      if (s.lists.Media.length >= 100)
        return say("Your media library is full. Remove an unused file first.");
      if (
        assign &&
        ["Profile", "Hero", "SEO"].includes(tab) &&
        !["image/jpeg", "image/png", "image/webp"].includes(data.type)
      )
        return say("Choose a JPG, PNG or WebP image.");
    }
    lock(true);
    say(data instanceof File ? "Uploading…" : "Working…");
    try {
      const file = data instanceof File;
      const r =
        file && data.size > imageLimit
          ? await uploadVideo(data, say)
          : await fetch("/api/admin" + (file ? "?upload" : ""), {
              method: "POST",
              body: file ? data : JSON.stringify(data),
            });
      const result = await r.json();
      if (!r.ok) {
        say(result.error);
        return;
      }
      if (file) {
        const asset = {
          ...item(data.name.trim().slice(0, 100) || "Upload"),
          media: result.url,
        };
        // Apply the target edit first, then merge the library into that same update.
        assign?.(result.url);
        set((current) => ({
          ...current,
          lists: { ...current.lists, Media: [...current.lists.Media, asset] },
        }));
        mark(true);
        say("Uploaded. Save draft or publish to keep your changes.");
      } else if (result.revision) {
        version(result.revision);
        mark(false);
        if (
          data.action === "publish" &&
          typeof BroadcastChannel !== "undefined"
        ) {
          const channel = new BroadcastChannel("portfolio-published");
          channel.postMessage(result.revision);
          channel.close();
        }
        say(
          data.action === "publish"
            ? "Published"
            : "Draft saved · Publish to update the live site",
        );
      } else {
        update(
          mail.map((m) =>
            m.id === data.id
              ? { ...m, status: String(data.status) }
              : m,
          ),
        );
        say("Updated");
      }
    } catch {
      say("Request failed. Check your session and connection.");
    } finally {
      lock(false);
    }
  }
  function ordering(
    i: number,
    size: number,
    apply: (a: number, b: number) => void,
  ) {
    return (
      <div
        className="tools"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          apply(drag.current, i);
          drag.current = -1;
        }}
      >
        <span
          draggable
          onDragStart={() => (drag.current = i)}
          onDragEnd={() => (drag.current = -1)}
          className="cursor-grab"
        >
          <GripVertical />
        </span>
        <Button
          aria-label="Move up"
          variant="outline"
          disabled={!i}
          onClick={() => apply(i, i - 1)}
        >
          <ChevronUp />
        </Button>
        <Button
          aria-label="Move down"
          variant="outline"
          disabled={i === size - 1}
          onClick={() => apply(i, i + 1)}
        >
          <ChevronDown />
        </Button>
      </div>
    );
  }
  const picker = { library: s.lists.Media, upload: send };
  return (
    <main className="cms studio">
      <aside>
        <strong>AK. Studio</strong>
        {tabs.map((t) => (
          <button
            disabled={busy}
            key={t}
            aria-current={t === tab}
            onClick={() => select(t)}
          >
            {t}
          </button>
        ))}
        <button
          onClick={async () => {
            if (dirty && !confirm("Discard unsaved changes?")) return;
            const r = await fetch("/api/logout", {
              method: "POST",
              body: "{}",
            });
            if (r.ok) {
              mark(false);
              location.replace("/admin");
            } else say("Unable to sign out");
          }}
        >
          Sign out
        </button>
      </aside>
      <div className="desk">
        <div className="bar tools">
          <span>
            v{rev} {dirty ? "· Edited" : ""}
          </span>
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => send({ action: "save", content: s, revision: rev })}
          >
            Save draft
          </Button>
          <Button variant="outline" asChild>
            <a href="/preview" target="_blank" rel="noopener">
              Preview saved ↗
            </a>
          </Button>
          <Button
            disabled={busy}
            onClick={() => {
              if (confirm("Publish all visible changes?"))
                send({ action: "publish", content: s, revision: rev });
            }}
          >
            Publish
          </Button>
          <Button variant="outline" asChild>
            <a
              href={
                tab === "Open source"
                  ? "/#Open-source"
                  : tab === "SEO"
                    ? "/"
                    : tab === "Writing"
                      ? "/#Writing"
                      : tab === "Projects"
                        ? "/#Projects"
                        : "/"
              }
              target="_blank"
              rel="noopener"
            >
              View live ↗
            </a>
          </Button>
          <output>{notice}</output>
        </div>
        <fieldset disabled={busy}>
          <h1>{tab}</h1>
          {tab === "Overview" && (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {["Projects", "Writing", "Inquiries"].map((t) => (
                  <button
                    key={t}
                    className="sheet text-left"
                    onClick={() => select(t)}
                  >
                    {t}
                    <strong className="block text-5xl">
                      {s.lists[t]?.length ?? mail.length}
                    </strong>
                  </button>
                ))}
              </div>
              <p>
                Save edits to preview them privately. Publish updates the whole
                site. Hidden entries stay out of public pages and data feeds.
              </p>
            </>
          )}
          {tab in panels && (
            <div className="sheet">
              {panels[tab as keyof typeof panels].map((k) =>
                k === "portrait" || k === "shareImage" ? (
                  <MediaField
                    key={k}
                    {...picker}
                    title={k === "portrait" ? "Portrait" : "Share image"}
                    value={s[k]}
                    onChange={(v) =>
                      edit(
                        k === "portrait"
                          ? { portrait: v, framing: undefined }
                          : { shareImage: v },
                      )
                    }
                    imageOnly
                  >
                    {k === "portrait" && s.portrait ? (
                      <FramingEditor
                        src={s.portrait}
                        value={s.framing}
                        change={(framing) => edit({ framing })}
                      />
                    ) : null}
                  </MediaField>
                ) : (
                  <label key={k}>
                    {k === "topics"
                      ? "Topics (one per line)"
                      : k.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())}
                    {k === "available" ? (
                      <input
                        type="checkbox"
                        checked={s[k]}
                        onChange={(e) => edit({ available: e.target.checked })}
                      />
                    ) : ["bio", "intro", "description", "topics"].includes(
                        k,
                      ) ? (
                      <textarea
                        rows={5}
                        value={s[k]}
                        onChange={(e) => edit({ [k]: e.target.value })}
                      />
                    ) : (
                      <input
                        type={
                          ["accent", "paper", "ink"].includes(k)
                            ? "color"
                            : "text"
                        }
                        value={s[k]}
                        onChange={(e) => edit({ [k]: e.target.value })}
                      />
                    )}
                  </label>
                ),
              )}
            </div>
          )}
          {tab === "Sections" &&
            s.layout.map((v, i) => (
              <div className="sheet tools" key={v.title}>
                {ordering(i, s.layout.length, (a, b) =>
                  edit({ layout: move(s.layout, a, b) }),
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={v.visible}
                    onChange={(e) =>
                      edit({
                        layout: s.layout.map((t) =>
                          t === v ? { ...t, visible: e.target.checked } : t,
                        ),
                      })
                    }
                  />
                  {v.title}
                </label>
              </div>
            ))}
          {entries && (
            <>
              {tab === "Media" ? (
                <label>
                  Upload public images (JPG, PNG, WebP) up to 4 MB or videos
                  (MP4, WebM) up to 50 MB
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        send(f);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              ) : (
                <Button onClick={() => replace([...entries, item("")])}>
                  Add entry
                </Button>
              )}
              {entries.map((p, i) => (
                <div key={p.id} className="sheet">
                  <div className="tools">
                    {ordering(i, entries.length, (a, b) =>
                      replace(move(entries, a, b)),
                    )}
                    {tab !== "Media" && (
                      <label>
                        <input
                          type="checkbox"
                          checked={p.visible}
                          onChange={(e) =>
                            patch(i, { visible: e.target.checked })
                          }
                        />
                        Visible on publish
                      </label>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (
                          confirm(
                            "Remove from this draft? Uploaded files remain in Cloudinary.",
                          )
                        )
                          replace(entries.filter((v) => v !== p));
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                  <label>
                    Title
                    <input
                      value={p.title}
                      onChange={(e) => patch(i, { title: e.target.value })}
                    />
                  </label>
                  {tab === "Media" ? (
                    <a href={p.media} target="_blank" rel="noopener noreferrer">
                      View file ↗
                    </a>
                  ) : (
                    <>
                      {["Projects", "Writing"].includes(tab) && (
                        <>
                          <label>
                            Slug
                            <input
                              value={p.slug}
                              onChange={(e) =>
                                patch(i, { slug: e.target.value })
                              }
                            />
                          </label>
                          {p.slug && (
                            <a
                              href={
                                "/preview?kind=" +
                                tab +
                                "&slug=" +
                                encodeURIComponent(p.slug)
                              }
                              target="_blank"
                              rel="noopener"
                            >
                              Preview saved entry ↗
                            </a>
                          )}
                        </>
                      )}
                      {tab === "Playground" && (
                        <label>
                          Experiment
                          <select
                            value={p.scene ?? "external"}
                            onChange={(e) =>
                              patch(i, {
                                scene: e.target.value as Entry["scene"],
                              })
                            }
                          >
                            <option value="external">
                              Custom media and external link
                            </option>
                            <option value="atlas">Hackathon globe</option>
                            <option value="knots">Knot studies</option>
                          </select>
                        </label>
                      )}
                      {tab === "Community" && (
                        <>
                          <p>
                            Optional city coordinates for the playground globe.
                            Leave blank for unpinned events.
                          </p>
                          {(["lat", "lon"] as const).map((field) => (
                            <label key={field}>
                              {field === "lat" ? "Latitude" : "Longitude"}
                              <input
                                type="number"
                                step="any"
                                value={p[field] ?? ""}
                                onChange={(e) =>
                                  patch(i, {
                                    [field]:
                                      e.target.value === ""
                                        ? undefined
                                        : Number(e.target.value),
                                  })
                                }
                              />
                            </label>
                          ))}
                        </>
                      )}
                      {tab === "Writing" && (
                        <>
                          <label>
                            Tags (comma separated)
                            <input
                              value={p.tags ?? ""}
                              onChange={(e) =>
                                patch(i, { tags: e.target.value })
                              }
                            />
                          </label>
                          <label>
                            SEO description
                            <input
                              value={p.seo ?? ""}
                              onChange={(e) =>
                                patch(i, { seo: e.target.value })
                              }
                            />
                          </label>
                        </>
                      )}
                      {tab === "Projects" && (
                        <>
                          <label>
                            Category
                            <select
                              value={p.category ?? ""}
                              onChange={(e) =>
                                patch(i, { category: e.target.value })
                              }
                            >
                              <option value="">Unsorted</option>
                              {categories.map((c) => (
                                <option key={c}>{c}</option>
                              ))}
                            </select>
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={p.detail !== false}
                              onChange={(e) =>
                                patch(i, { detail: e.target.checked })
                              }
                            />
                            Dedicated project page
                          </label>
                          <p>
                            What made you start? Explain the problem, how it
                            works and what you learned. Add a demo under HTTPS
                            link.
                          </p>
                        </>
                      )}
                      {["Projects", "Open source"].includes(tab) && (
                        <label>
                          GitHub URL
                          <input
                            value={p.github ?? ""}
                            onChange={(e) =>
                              patch(i, { github: e.target.value })
                            }
                          />
                        </label>
                      )}
                      {[
                        "Story",
                        "Projects",
                        "Community",
                        "Writing",
                        "Achievements",
                        "Experience",
                        "Playground",
                        "Now",
                        "Services",
                      ].includes(tab) && (
                        <>
                          <MediaField
                            {...picker}
                            title="Cover"
                            value={p.media}
                            onChange={(v) => patch(i, { media: v })}
                          />
                          {(p.gallery ?? []).map((src, j) => (
                            <MediaField
                              {...picker}
                              key={j}
                              title={"Gallery " + (j + 1)}
                              value={src}
                              onChange={(v) =>
                                patch(i, {
                                  gallery: v
                                    ? p.gallery?.map((x, y) =>
                                        y === j ? v : x,
                                      )
                                    : p.gallery?.filter((_, y) => j !== y),
                                })
                              }
                            />
                          ))}
                          {(p.gallery?.length ?? 0) < 30 && (
                            <MediaField
                              {...picker}
                              title="Add to gallery"
                              append
                              value=""
                              onChange={(v) =>
                                patch(i, { gallery: [...(p.gallery ?? []), v] })
                              }
                            />
                          )}
                        </>
                      )}
                      {tab !== "Social" && (
                        <>
                          <label>
                            Subtitle
                            <input
                              value={p.subtitle}
                              onChange={(e) =>
                                patch(i, { subtitle: e.target.value })
                              }
                            />
                          </label>
                          {[
                            "Projects",
                            "Writing",
                            "Community",
                            "Story",
                            "Now",
                            "Playground",
                            "Achievements",
                          ].includes(tab) ? (
                            <Rich
                              value={p.text}
                              change={(text) => patch(i, { text })}
                            />
                          ) : (
                            <label>
                              Details
                              <textarea
                                value={p.text}
                                onChange={(e) =>
                                  patch(i, { text: e.target.value })
                                }
                              />
                            </label>
                          )}
                        </>
                      )}
                      <label>
                        HTTPS link
                        <input
                          value={p.url}
                          onChange={(e) => patch(i, { url: e.target.value })}
                        />
                      </label>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
          {tab === "Inquiries" &&
            (!mail.length
              ? "No inquiries yet"
              : mail.map((m) => (
                  <div key={m.id} className="sheet">
                    <strong>{m.body.name}</strong>
                    <p>
                      {m.created.toISOString().slice(0, 10)} · {m.body.email}
                    </p>
                    <p>{m.body.type}</p>
                    <p className="whitespace-pre-wrap">{m.body.message}</p>
                    <label>
                      Status
                      <select
                        value={m.status}
                        onChange={(e) =>
                          send({
                            action: "status",
                            id: m.id,
                            status: e.target.value,
                          })
                        }
                      >
                        {["New", "Read", "Replied", "Archived"].map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                )))}
        </fieldset>
      </div>
    </main>
  );
}
