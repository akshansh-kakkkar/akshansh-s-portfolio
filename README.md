# Akshansh Kakkar · Portfolio studio

Next.js App Router, React and TypeScript. Use Node 22.18 or newer with Bun 1.4 and the committed lockfile. Run commands inside `portfolio/`. Bun manages dependencies and scripts. Next runs on Node for PostgreSQL and Cloudinary compatibility.

## Getting started

Run `bun install --frozen-lockfile` and `bun run dev`. Without environment variables the public pages use sample studies. The dashboard and contact submission need a database. For a working local demonstration use the isolated test setup below.

## Codex skills used

These skills guided development. You can run, build and deploy the site without installing Codex skills.

### Included in this repository

Open the project root in Codex and mention a skill by its invocation name. [AGENTS.md](AGENTS.md) explains when to use each workflow.

| Skill | How it shaped the portfolio |
| --- | --- |
| [`$creative-frontend`](.agents/skills/creative-frontend/SKILL.md) | Oversized type, warm paper textures and the scrapbook layout |
| [`$gsap-animation`](.agents/skills/gsap-animation/SKILL.md) | Staggered text reveals, the pinned story timeline and Lenis integration |
| [`$motion-interactions`](.agents/skills/motion-interactions/SKILL.md) | Magnetic links, navigation transitions and gallery animations |
| [`$portfolio-cms`](.agents/skills/portfolio-cms/SKILL.md) | Owner access, draft previews, publishing, media and contact workflows |
| [`$threejs-experience`](.agents/skills/threejs-experience/SKILL.md) | Interactive pixel stickers, the hackathon globe and low-power fallbacks |
| [`$visual-qa`](.agents/skills/visual-qa/SKILL.md) | Desktop, tablet and mobile screenshot reviews, accessibility checks and design revisions |

### Installed separately

These skills came from the [OpenAI curated catalog](https://github.com/openai/skills/tree/main/skills/.curated).

| Skill | How it was used |
| --- | --- |
| `$playwright` | Browser automation for navigation, CMS publishing and contact form tests |
| `$security-threat-model` | Identifying risks to drafts, admin access and private inquiries |
| `$security-best-practices` | Reviewing server-side authorization, input validation and secret handling |
| `$vercel-deploy` | Deployment planning and documentation only. No deployment was performed. |

During setup, the built-in `$skill-installer` checked for existing skills and installed the curated tools. `$skill-creator` helped create and validate the six repository skills.

## Deployment on Vercel

1. Create a Neon PostgreSQL database for this site. Use a separate database or branch for staging. Copy `.env.example` to `.env.local` locally. Never commit environment files. Use the Neon connection string with TLS and a pooled connection at runtime. Use a direct connection with DDL privileges for initial migration.
2. Set SITE_URL to the exact origin, including https for hosted environments. For local development, include the port. Set ADMIN_EMAIL to the only permitted owner. Generate BETTER_AUTH_SECRET locally with `openssl rand -base64 48`. Set ADMIN_PASSWORD to a unique password of 14 to 128 characters for the first seed only.
3. Review scripts/001.sql and the Better Auth migration on staging. Back up existing data before schema updates. Run `bun run migrate` then `bun run seed`. The migration applies Better Auth tables and creates the application tables if missing. Seed refuses a different existing owner and preserves existing content. Rerunning seed does not reset the password. Remove ADMIN_PASSWORD from runtime configuration. Use a restricted database role with only required table privileges for runtime.
4. Configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET for a dedicated media environment. Uploads are public by URL even before publication. Use only public assets. Images (JPG, PNG, WebP) can be up to 4 MB and videos (MP4, WebM) up to 50 MB. Videos over 4 MB go directly to Cloudinary using a server signature. The CMS verifies the stored file using the Cloudinary Admin API. Your Cloudinary account must support the requested file size. Removing a library record leaves the original file intact. Clear any cover assignments before deleting originals in Cloudinary.
5. Contact submissions are stored in Neon. Sign in at /admin and open Inquiries to review and update their status. No owner or visitor emails are sent.
6. Import the repository into Vercel using the Next.js preset. Choose the directory containing package.json as the root. Use Bun install, `bun run build`, Node 22 or 24, and the variables above except ADMIN_PASSWORD. Use a stable staging hostname matching SITE_URL for authenticated preview deployments. Keep the preview database separate. Set the production origin before login. Never use the local test settings on Vercel.
7. Check /admin, a private draft, published and unpublished slugs, /api/portfolio and /llms.txt. Confirm a real image and video upload, and verify that a test submission appears in Inquiries. Check DNS, HTTPS, backups and inquiry retention. Enable edge limits on login and contact routes. Outside Vercel the application uses a shared rate bucket unless you adapt it for a trusted proxy. Promote only after verifying the live integrations.

## Editorial workflow

Use the dashboard to replace sample copy, review location and availability, update SEO and assign public media. Project entries use unique lowercase slugs. The formatting toolbar writes Markdown and shows a rendered preview. Raw HTML and embedded Markdown images are disabled. Save draft persists the whole site privately. Preview saved opens the last saved draft. Individual preview links also show hidden case studies to the owner. Publish commits all current changes together and expires the live cache. Use visibility controls to unpublish individual items. Empty collections stay off the homepage. Drag a grip onto another grip row or use the arrow buttons. An outdated revision requires a reload after copying unsaved work.

## Isolated browser tests

Use a clean checkout without live environment variables. The tests change fixture content and clear local rate buckets. Do not target your own working database. On a fresh Bun install, inspect the platform-specific embedded Postgres symlink script via `bun pm untrusted`. If needed, run the installed platform package's scripts/hydrate-symlinks.js with Node before starting the test database.

Run `node scripts/test-db.mjs` in one terminal. This creates a loopback-only PostgreSQL cluster under ignored .local/ and random test-only credentials in .local/test.env. In a second terminal run the following.

```sh
bun --env-file=.local/test.env scripts/migrate.ts
bun --env-file=.local/test.env scripts/seed.ts
bun --env-file=.local/test.env run build
bun --env-file=.local/test.env run start -H 127.0.0.1 -p 3001
```

In another terminal run `bunx playwright install chromium`, `bunx playwright test`, `bun run lint` and `bun run check`. Review screenshots in test-results. The fixture uses no external provider keys. Never reuse its credentials. The test POSTs use the exact localhost origin. Browser checks include automated WCAG scans and do not establish full accessibility conformance.

## Personal pages

Older draft and published documents are adapted independently on read. No SQL change is needed for the new JSON fields. Only a save or publish persists an upgraded document. Back up both documents before a first publication. The old availability setting still drives the public data feed. The introduction uses the separate status text.

- Upload directly in Hero or Profile for a portrait, SEO for a share image, or an entry’s Cover or Add to gallery field. Each upload is selected immediately and added to Media for reuse. Save draft or publish to keep the changes. Drag the portrait to position it. Adjust zoom, rotation, flips and color. Mobile follows Desktop until edited. Use desktop settings links them again. Reset framing restores the selected view. Grid and Show original affect only the preview. Photo note controls the print caption. The illustrated computer appears when no image is assigned. Use photographs you have permission to share.
- In Story, add a milestone, use Subtitle for a date or chapter, and reorder with grips or arrows. In Community, set a cover and add gallery frames for an event, trip or volunteer experience. City coordinates are optional and public. Avoid private addresses. The globe on /playground shows only visible pins. Coastlines come from Natural Earth via [World Atlas](https://github.com/topojson/world-atlas).
- Projects have separate GitHub and HTTPS demo links. Select a category and toggle the detail page. The Movie Library screenshot was captured from the linked public demo. An uploaded cover replaces it.
- Writing entries use Markdown with formatting buttons, comma-separated tags and optional SEO descriptions. Save, use Preview saved entry to check the post, then publish. Clear Visible on publish to keep an item private. The whole site is versioned together. To keep a live post unchanged while revising it, use a separate hidden copy with a different slug.
- Now and Playground have their own section switches. Hiding either also removes its public page. Open source lists curated public links. Profile controls the GitHub handle for the public stats request. The server caches this response for one hour and keeps the links visible on failure.
- Conversation controls the greeting and topics, one per line. Existing messages stay in the inbox. New submissions have name, email, topic and message only. Services are hidden by default and can be restored in Sections.
