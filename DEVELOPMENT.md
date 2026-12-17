# Development
- [x] Check local skills and agree conventions
- [x] Plan Postgres tables for Better Auth, versioned draft/live documents, rate buckets and inquiries with individual mail receipts
- [x] Establish owner-only auth and schema
- [x] Public editorial layout and case studies
- [x] Motion and responsive visual review
- [x] Contact delivery and inbox
- [x] Dashboard, uploads, preview and publication
- [x] Boundary tests, lint, typecheck and production build
- [x] Document deployment
- [ ] Verify live services with owner credentials

Anonymous visitors can read live snapshots and create inquiries. Highest impact risks are unauthorized publication and inquiry disclosure. Enforce owner checks at each private entry. Limit abuse of paid email and uploads with database counters, bounded inputs and server-only integrations.

## Local verification

- [x] Ran the Better Auth and application migrations and seed against isolated PostgreSQL.
- [x] Reviewed Playwright screenshots at 1440×900, 768×1024 and 390×844. Adjusted desktop headline clipping, tablet text wrapping, shader lighting and pinned layout. Verified forward and reverse scrolling, case navigation, browser Back and mobile resizing.
- [x] Passed seven browser tests covering rendered pages, automated accessibility scans, CMS editing, protected preview, publication, removal, revision conflicts, rejected uploads, inquiry storage, rate limiting, delivery failure, static fallback and 404.
- [x] Checked the fixture returned to matching draft and live snapshots with no test inquiries.
- [x] Passed lint, TypeScript, production dependency audit and Next production build.
- [ ] Confirm owner copy, availability, location, real project media, links, experience, achievements and community content.
- [ ] Validate Neon, Cloudinary uploads, Vercel configuration and physical mobile GPU performance before launch.

## Personal redesign
- [x] Audit the availability-first hero, identical list layouts, missing event media and sales intake flow.
- [x] Adapt snapshots without overwriting the previous draft or live records.
- [x] Create a personal opening, interactive scrapbook, timeline, archive and journal.
- [x] Extend CMS, profile feed and contact controls.
- [x] Inspect responsive screenshots, retest publication and verify the build.

Reviewed full pages and motion at 1440 × 900, 768 × 1024 and 390 × 844 in Playwright. Fixed reduced-motion hydration, tightened hero spacing and distinguished project covers. Verified eight browser tests on the production build, including note publication, hidden content, mobile navigation, globe controls and inquiry rate limits. TypeScript, ESLint and production dependency audit passed. Compared both database snapshots to the pre-test values and verified that both matched.

Remaining owner review
- [ ] Add portrait and permitted event photography, then review personal wording, travel stories, tags, dates and current status.
- [ ] Verify hosted service credentials, real upload and email delivery before deploying.

- [x] Store contact submissions in PostgreSQL for review in Inquiries without email delivery.
- [x] Add a crop-specific hat overlap and reduced-motion-safe Polaroid lift.
