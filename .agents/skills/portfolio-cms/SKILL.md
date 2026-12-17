---
name: portfolio-cms
description: Build or review a portfolio admin dashboard and publishing workflow using Neon, Drizzle, Better Auth, Cloudinary and database-only inquiries.
---

Trace draft, preview, publish and unpublish through the server. Keep public queries limited to published records and private previews outside shared caches.

- Verify the Better Auth session and required resource permission server-side for every admin read, write and upload signature. Reject unauthorized requests before side effects. Validate allowed fields and sanitize rich content. Test direct requests as anonymous, ordinary and admin users.
- Model unique slugs, publication state and revisions in Drizzle. Check Neon driver transaction support. Use a conditional revision check to reject stale edits. Acknowledge inquiries only after storage succeeds. Review migrations on an isolated database before authorized production changes.
- Sign restricted Cloudinary uploads server-side. Enforce type and size limits and verify asset ownership before attaching or deleting. Keep provider secrets server-only.
- After commit invalidate listing and detail caches including previous slugs. For Next.js choose fresh reads for immediate removal where stale data is unacceptable. Retry failed invalidations independently. Test retries with mocked providers.

## Official references

[Neon driver](https://neon.com/docs/guides/drizzle) · [Drizzle transactions](https://orm.drizzle.team/docs/transactions) · [Admin permissions](https://www.better-auth.com/docs/plugins/admin) · [Signed uploads](https://cloudinary.com/documentation/upload_images)
