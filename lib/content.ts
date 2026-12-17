import { z } from "zod";
export const sections = [
  "About",
  "Story",
  "Projects",
  "Community",
  "Achievements",
  "Open source",
  "Writing",
  "Now",
  "Playground",
  "Expertise",
  "Experience",
  "Services",
  "Contact",
] as const;
export const groups = [...sections.slice(1, -1), "Social", "Media"] as const;
const short = z.string().trim().max(120);
const color = z.string().regex(/^#[a-fA-F0-9]{6}$/);
const media = z.union([
  z.literal(""),
  z
    .string()
    .max(600)
    .regex(
      /^https:\/\/res\.cloudinary\.com\/[\w-]+\/(image|video)\/upload\/[\w./-]+$/,
    ),
]);
export const entry = z.strictObject({
  id: z.uuid(),
  title: short.min(1),
  subtitle: short,
  text: z.string().max(20000),
  slug: z
    .string()
    .max(90)
    .regex(/^$|^[a-z0-9]+(-[a-z0-9]+)*$/),
  url: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(500)]),
  media,
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  scene: z.enum(["atlas", "knots", "external"]).optional(),
  category: short.optional(),
  tags: short.optional(),
  seo: short.optional(),
  github: z
    .union([
      z.literal(""),
      z.string().regex(/^https:\/\/github\.com\/[a-zA-Z0-9_.\/-]+$/),
    ])
    .optional(),
  gallery: z.array(media).max(30).optional(),
  detail: z.boolean().optional(),
  visible: z.boolean(),
});
export type Entry = z.infer<typeof entry>;
export function item(
  title: string,
  subtitle = "",
  text = "",
  slug = "",
): Entry {
  return {
    id: crypto.randomUUID(),
    title,
    subtitle,
    text,
    slug,
    url: "",
    media: "",
    visible: true,
  };
}
const crop = {
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  zoom: z.number().min(100).max(300),
  rotation: z.number().min(-180).max(180).optional(),
  flipX: z.boolean().optional(),
  flipY: z.boolean().optional(),
  brightness: z.number().min(50).max(150).optional(),
  contrast: z.number().min(50).max(150).optional(),
  saturation: z.number().min(0).max(200).optional(),
};
export const schema = z
  .strictObject({
    topics: z
      .string()
      .trim()
      .min(1)
      .max(1500)
      .refine(
        (v) =>
          v.split("\n").every((x) => x.trim().length > 0 && x.length <= 120),
        "Use one short topic per line",
      ),
    greeting: short,
    contactTitle: short,
    photoNote: short,
    githubUser: z.string().regex(/^[a-zA-Z0-9-]{0,39}$/),
    name: short.min(1),
    logo: short.min(1).max(6),
    headline: short.min(1),
    intro: z.string().max(350),
    bio: z.string().max(3000),
    location: short,
    available: z.boolean(),
    status: short,
    cta: short,
    accent: color,
    paper: color,
    ink: color,
    seoTitle: short,
    description: z.string().max(320),
    portrait: media,
    framing: z
      .strictObject({ ...crop, mobile: z.strictObject(crop).optional() })
      .optional(),
    shareImage: media,
    layout: z
      .array(z.strictObject({ title: z.enum(sections), visible: z.boolean() }))
      .length(sections.length)
      .refine((a) => new Set(a.map((s) => s.title)).size === sections.length),
    lists: z
      .record(z.string(), z.array(entry).max(100))
      .refine(
        (l) =>
          Object.keys(l).length === groups.length &&
          groups.every((k) => Array.isArray(l[k])),
        "Missing collection",
      ),
  })
  .superRefine(({ lists }, ctx) => {
    for (const key of ["Projects", "Writing"]) {
      const p = lists[key] ?? [];
      if (
        p.some((v) => !v.slug) ||
        new Set(p.map((v) => v.slug)).size !== p.length
      )
        ctx.addIssue({
          code: "custom",
          message: key + " entries need unique lowercase slugs",
        });
    }
    if (lists.Social?.some((v) => !v.url))
      ctx.addIssue({ code: "custom", message: "Social links need HTTPS URLs" });
  });
export type Site = z.infer<typeof schema>;
function legacy() {
  return {
    name: "Akshansh Kakkar",
    logo: "AK",
    headline: "Akshansh Kakkar",
    intro:
      "Creative developer building immersive websites and digital experiences.",
    bio: "I’m Akshansh, a developer drawn to the space between graphic design and code. I work with founders and creative teams to turn a point of view into a site people can explore.",
    location: "India",
    available: true,
    status: "Available for work",
    cta: "Let’s talk",
    accent: "#213df4",
    ink: "#171715",
    paper: "#f7f6f1",
    seoTitle: "Akshansh Kakkar — Creative Developer",
    description:
      "Interactive development, creative coding and custom websites by Akshansh Kakkar.",
    portrait: "",
    shareImage: "",
    layout: [
      "About",
      "Projects",
      "Services",
      "Expertise",
      "Experience",
      "Achievements",
      "Community",
      "Contact",
    ].map((title) => ({ title, visible: true })),
    lists: {
      Projects: [
        item(
          "Knot Studies",
          "Interactive 3D · Personal study",
          "## One continuous line\n\nThe sculpture on this page starts with a knot. Move across it to explore how each rib catches the light.\n\n## Implementation\n\nA parametric surface keeps the geometry compact. A still rendering preserves the silhouette when WebGL is unavailable.",
          "knot-studies",
        ),
        item(
          "Type in Motion",
          "Art direction · Portfolio study",
          "## A typographic system\n\nAn exploration of scale using the initials AK. The narrow letterforms leave space for the sculpture while keeping the name legible.\n\n## Motion\n\nLine reveals and a pinned project index connect the compositions. Reduced motion keeps each composition still.",
          "type-in-motion",
        ),
      ],
      Services: [
        item(
          "Creative development",
          "",
          "Custom websites with a distinct visual language, from first layout to launch.",
        ),
        item(
          "Interactive 3D",
          "",
          "Real-time product scenes and interactive objects with lightweight fallbacks.",
        ),
        item(
          "Content systems",
          "",
          "Editable sites with publishing tools built around your workflow.",
        ),
      ],
      Expertise: [
        "TypeScript",
        "React",
        "Next.js",
        "Three.js",
        "GSAP",
        "PostgreSQL",
      ].map((t) => item(t)),
      Experience: [],
      Achievements: [],
      Community: [],
      Social: [],
      Media: [],
    },
  };
}
export function visible(s: Site) {
  const enabled = (key: string) =>
    s.layout.some((t) => t.title === key && t.visible);
  return {
    ...s,
    bio: enabled("About") ? s.bio : "",

    lists: Object.fromEntries(
      Object.entries(s.lists).map(([k, v]) => [
        k,
        k === "Social" || enabled(k) ? v.filter((e) => e.visible) : [],
      ]),
    ),
  };
}
export const inquiry = z.strictObject({
  name: short.min(1),
  email: z.email().max(254),

  type: short.min(1),

  message: z.string().trim().min(1).max(4000),
  website: z.literal(""),
});
export const categories = [
  "Personal",
  "Open source",
  "Client",
  "Hackathon",
  "Experiment",
  "In progress",
];
export function topicsOf(s: Site) {
  return s.topics.split("\n").map((t) => t.trim());
}
const additions = {
  greeting: "Hey, I’m",
  photoNote: "hey, that’s me!",
  contactTitle: "Say hello",
  githubUser: "akshansh-kakkkar",
  topics: [
    "Collaborating on something",
    "Open source",
    "Hackathons and communities",
    "Software development",
    "Project assistance",
    "Just saying hello",
    "Something else",
  ].join("\n"),
};
const personal = {
  intro:
    "I build software, tinker with open source, and bring people together at hackathons.",
  bio: "I like the part of programming where an idea becomes something you can hand to another person. These days I’m just as curious about the people on the other side of the keyboard.",
  cta: "Explore my world",
  status: "Exploring open source & community building",
  accent: "#ff542c",
  ink: "#24231f",
  paper: "#f8f4e9",
  seoTitle: "Akshansh Kakkar — My corner of the internet",
  description:
    "A personal archive of software, open source, notebooks and hackathons from Chandigarh to Singapore.",
};
function repo(title: string, slug: string) {
  return {
    ...item(title, "Public repository"),
    github: "https://github.com/akshansh-kakkkar/" + slug,
  };
}
// Upgrade on read. A normal draft save or publication persists the expanded document.
export function readSite(input: unknown): Site {
  if (!input || typeof input !== "object" || "topics" in input)
    return schema.parse(input);
  const old = input as ReturnType<typeof legacy>,
    base = legacy();
  const changes = Object.fromEntries(
    (Object.keys(personal) as (keyof typeof personal)[])
      .filter((k) => old[k] === base[k])
      .map((k) => [k, personal[k]]),
  );
  const lists: Site["lists"] = {
    ...old.lists,
    Story: [
      item(
        "Learning by making",
        "Code",
        "My projects include a movie library and a visitor pass system. Each one starts with a question about how something works.",
      ),
      item(
        "Finding people to build with",
        "Hackathons",
        "Hack Club and Haven Chandigarh are part of my story. A hackathon also took me to Singapore.",
      ),
      item(
        "On the other side of the table",
        "Community",
        "I helped organize a large hackathon for teenagers in my city. This time the project was the event itself.",
      ),
      item(
        "What I’m curious about",
        "Now",
        "How can open source make it easier for someone to go from using a tool to helping build it?",
      ),
    ],
    "Open source": [
      repo("Movie Library", "Movie-Library"),
      repo("Visitor Pass Management System", "Visitor-Pass-Managment-System"),
      repo("Todo MERN App", "Todo-mern-app"),
    ],
    Writing: [
      {
        ...item(
          "A corner of my own",
          "Why the computer on this page has a face.",
          "## A different front door\n\nThe first version of this site opened with an availability light and a list of services. There was no obvious place for Singapore, or for the work of organizing a hackathon.\n\nSo I made room for both. The computer is keeping my place until I put up a photo. Try tapping the heart.\n\nThis notebook is where I can leave the questions that don’t fit into a project README.",
          "a-corner-of-my-own",
        ),
        tags: "Personal, Devlog",
      },
    ],
    Now: [
      item(
        "Building",
        "",
        "This little corner of the internet, including the editor behind it.",
      ),
      item(
        "Exploring",
        "",
        "Open source and the ways people find their first community.",
      ),
    ],
    Playground: [
      {
        ...item(
          "Hackathon atlas",
          "Travel",
          "Spin a globe between Chandigarh and Singapore, two places in my hackathon story.",
        ),
        scene: "atlas",
      },
      {
        ...item(
          "Knot studies",
          "WebGL",
          "Move the pointer across a strand, or switch shapes with the arrows.",
        ),
        scene: "knots",
      },
    ],
  };
  if (!lists.Community.length)
    lists.Community = [
      item(
        "Haven Chandigarh",
        "Chandigarh, India",
        "A local chapter of my hackathon story. I’ve also helped organize a large hackathon for teenagers in my city.",
      ),
      item(
        "Singapore",
        "International hackathon",
        "I travelled to Singapore for a hackathon. A chance to build with people far from my usual surroundings.",
      ),
      item(
        "Hack Club",
        "Community",
        "A place in my story for meeting other young people who build things.",
      ),
    ];
  if (!old.lists.Community.length) {
    lists.Community[0] = { ...lists.Community[0], lat: 30.73, lon: 76.78 };
    lists.Community[1] = { ...lists.Community[1], lat: 1.35, lon: 103.82 };
  }
  if (!lists.Achievements.length)
    lists.Achievements = [
      item("Organizing a teenage hackathon", "Community"),
      item("Hacking in Singapore", "Participation"),
    ];
  lists.Projects = lists.Projects.map((p) => {
    const seed = base.lists.Projects.find(
      (v) => v.slug === p.slug && p.text === v.text,
    );
    if (!seed) return p;
    return {
      ...p,
      category: "Experiment",
      text:
        p.slug === "knot-studies"
          ? "## Can a strand look soft?\n\nI wanted to give a mathematical curve a tactile surface without shipping a heavy model. A shader draws the ribs using the position along a tube.\n\nThe biggest difference came from darkening the places where strands cross. You can try it in the playground."
          : "## How big can a name get?\n\nThe first layout clipped the last H on wider screens. The type now scales with both the available space and the length of the name.\n\nOn small screens the photo moves below the introduction so the letters have room.",
    };
  });
  const originals = lists.Projects.map((p) => p.slug);
  if (!originals.includes("movie-library"))
    lists.Projects.unshift({
      ...item(
        "Movie Library",
        "React · Tailwind CSS",
        "## What should we watch?\n\nThe idea was to make it easier to pick a film with family or friends. Search by title or narrow the list by genre.\n\nThe tricky part of this kind of interface is deciding what to show before anyone types. The library starts with films to browse instead of an empty search box.",
        "movie-library",
      ),
      category: "Personal",
      github: "https://github.com/akshansh-kakkkar/Movie-Library",
      url: "https://movie-library-gamma-orcin.vercel.app/",
    });
  if (!originals.includes("todo-mern"))
    lists.Projects.push({
      ...item(
        "Todo App",
        "React · MongoDB",
        "## A task’s round trip\n\nA short list was enough to put the pieces of a full-stack app together. A task starts in React, travels through a server route and ends up in MongoDB. The same route structure handles reading, changing and deleting tasks.",
        "todo-mern",
      ),
      category: "Personal",
      github: "https://github.com/akshansh-kakkkar/Todo-mern-app",
    });
  const unchanged =
    JSON.stringify(old.layout) === JSON.stringify(base.layout) ||
    old.layout.every((v, i) => v.visible && base.layout[i]?.title === v.title);
  const layout = unchanged
    ? sections.map((title) => ({ title, visible: title !== "Services" }))
    : [
        ...old.layout,
        ...sections
          .filter((k) => !old.layout.some((t) => t.title === k))
          .map((title) => ({ title, visible: true })),
      ];
  return schema.parse({ ...old, ...changes, ...additions, layout, lists });
}
export function initial() {
  return readSite(legacy());
}
