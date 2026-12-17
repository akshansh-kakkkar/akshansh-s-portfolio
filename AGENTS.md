# Portfolio

Read the relevant `.agents/skills/<name>/SKILL.md` before working on a matching task. Combine skills when the work crosses disciplines.

| Workflow | Skill |
| --- | --- |
| Art direction, typography and responsive layout | `$creative-frontend` |
| Scroll storytelling, GSAP timelines and Lenis | `$gsap-animation` |
| React Three Fiber scenes, shaders and GPU performance | `$threejs-experience` |
| Component feedback, gestures and page transitions | `$motion-interactions` |
| Admin access, content publishing, media and email | `$portfolio-cms` |
| Responsive screenshots, accessibility and motion checks | `$visual-qa` |

When combining animation systems, give each animated property one owner. Keep core content and navigation usable with reduced motion or unavailable WebGL.

For visual changes, report the viewports and states checked and any remaining issues. Keep review-only tasks read-only.

## Architecture
Use Bun and App Router server components. Keep secrets and database clients in server modules. Parse content with the shared schema. Read only live snapshots publicly. Check session, owner and origin at mutation boundaries. Use immutable revisions for concurrent editing.

## Design
Pair oversize charcoal type with warm paper, vermilion pen marks and taped photographs. Use personal language, verified details and original illustrations when images are missing. Repeat registration marks and numbered captions sparingly. Preserve semantic order and a static fallback. Test keyboard, reduced motion and narrow layouts before shipping.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
