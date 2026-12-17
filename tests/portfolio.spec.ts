import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { db, pages, messages, pool } from "../lib/db";
import { item, groups, readSite } from "../lib/content";
import { eq } from "drizzle-orm";
const origin = process.env.SITE_URL!;
test.beforeAll(async () => {
  if (
    !/^http:\/\/localhost:30[0-9]{2}$/.test(origin) ||
    !/^postgres:\/\/postgres:[a-f0-9]{64}@127\.0\.0\.1:55473\/postgres$/.test(
      process.env.DATABASE_URL ?? "",
    ) ||
    process.env.ADMIN_EMAIL !== "owner@example.test" ||
    process.env.CLOUDINARY_API_KEY
  )
    throw Error("Use the isolated local fixture only");
  await pool.query(
    "DELETE FROM limits WHERE key LIKE 'login%' OR key LIKE 'contact%'",
  );
});
test.afterAll(() => pool.end());
for (const [width, height] of [
  [1440, 900],
  [768, 1024],
  [390, 844],
]) {
  test("review " + width, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width < 900,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto(origin);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("h1")).toContainText("Akshansh");
    await page.screenshot({
      path: info.outputPath("page.png"),
      fullPage: true,
      animations: "disabled",
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    if (width === 390) {
      await page.getByLabel("Menu").click();
      await page.getByRole("link", { name: "Projects", exact: true }).click();
    }
    await page.getByLabel("Change pixel sticker").click();
    await expect(page.locator(".badge span")).toHaveText("★");
    await page.keyboard.press("Tab");
    const violations = (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze()
    ).violations;
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual(
      [],
    );
    await context.close();
  });
}
test("interactive project navigation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(1800);
  await page.mouse.move(1050, 480);
  await page.screenshot({ path: test.info().outputPath("motion.png") });
  await page.getByRole("link", { name: "My story" }).click();
  await page.waitForTimeout(1700);
  await page.screenshot({ path: test.info().outputPath("pin.png") });
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(1700);
  await page.screenshot({ path: test.info().outputPath("scroll.png") });
  await page.mouse.wheel(0, -1200);
  await page.waitForTimeout(1600);
  await page
    .getByRole("link", { name: /Knot Studies/ })
    .click({ timeout: 6000 });
  await expect(page.locator("article")).toBeVisible();
  await page.goBack();
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});
test("protected publishing, contact and CMS", async ({ page, request }) => {
  const [snapshot] = await db.select().from(pages);
  const original = {
    ...snapshot,
    draft: readSite(snapshot.draft),
    live: readSite(snapshot.live),
  };
  const privateName = "Private-" + crypto.randomUUID();
  const post = (path: string, data: unknown) =>
    request.post(path, { headers: { origin }, data });
  expect((await post("/api/admin", {})).status()).toBe(403);
  expect((await post("/api/admin?upload", {})).status()).toBe(403);
  expect((await request.get("/preview", { maxRedirects: 0 })).status()).toBe(
    307,
  );
  expect((await post("/api/auth/sign-up/email", {})).ok()).toBe(false);
  const form = {
    name: "QA",
    type: "Open source",
    email: crypto.randomUUID() + "@example.test",
    message: privateName,
    website: "" as const,
  };
  expect(
    (await post("/api/contact", { ...form, website: "spam" })).status(),
  ).toBe(400);
  expect((await post("/api/contact", form)).status()).toBe(201);
  const [record] = await db
    .select()
    .from(messages)
    .where(eq(messages.body, form));
  expect(record.status).toBe("New");
  await page.goto("/admin");
  await page.getByLabel("Email").fill(process.env.ADMIN_EMAIL!);
  await page.getByLabel("Password").fill(process.env.ADMIN_PASSWORD!);
  await page.getByText("Sign in").click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("dashboard.png") });
  const tab = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await tab("Profile");
  await page.getByLabel(/^name$/i).fill(privateName);
  await page.getByLabel("Available").uncheck();
  await tab("Hero");
  await page.getByLabel("Intro").fill("QA introduction");
  await tab("Branding");
  await page.getByLabel("Logo").fill("XY");
  await tab("SEO");
  await page.getByLabel("Description").fill(privateName);
  await tab("Sections");
  await page.getByLabel("About").uncheck();
  await page.getByLabel("Move down").first().click();
  for (const name of [
    "Services",
    "Experience",
    "Expertise",
    "Community",
    "Achievements",
    "Social",
  ]) {
    await tab(name);
    await page.getByText("Add entry").click();
    await page.getByLabel("Title", { exact: true }).last().fill("Temp");
    page.once("dialog", (d) => d.accept());
    await page.getByText("Remove", { exact: true }).last().click();
  }
  await tab("Inquiries");
  await expect(page.getByText(privateName, { exact: true })).toBeVisible();
  await tab("Media");
  await expect(page.locator("input[type=file]")).toHaveCount(1);
  await tab("Writing");
  await page.getByText("Add entry").click();
  await page.getByLabel("Title", { exact: true }).last().fill("A private note");
  await page.getByLabel("Slug").last().fill("secret-note");
  await page.getByLabel("Tags (comma separated)").last().fill("test, journal");
  await page.getByLabel("Markdown editor").last().fill("## Notebook test");
  await tab("Projects");
  await page.getByText("Add entry").click();
  await page.getByLabel("Title", { exact: true }).last().fill("QA private");
  await page.getByLabel("Slug").last().fill("qa-private");
  await page.getByText("Save draft").click();
  await expect(page.getByText("Draft saved")).toBeVisible();
  const api = page.request;
  const cmd = (data: unknown, path = "/api/admin") =>
    api.post(path, { data, headers: { origin } });
  const [row] = await db.select().from(pages);
  let revision = row.revision;
  async function mutate(content: typeof row.draft, action = "save") {
    const r = await cmd({ action, content, revision });
    expect(r.status(), await r.text()).toBe(200);
    revision = (await r.json()).revision;
  }
  try {
    expect(
      (
        await cmd({
          action: "save",
          content: row.draft,
          revision: original.revision,
        })
      ).status(),
    ).toBe(409);
    expect(
      (
        await cmd({
          action: "save",
          content: {
            ...row.draft,
            lists: {
              ...row.draft.lists,
              Social: [{ ...item("bad"), url: "javascript:void(0)" }],
            },
          },
          revision,
        })
      ).status(),
    ).toBe(400);
    expect(
      (
        await api.post("/api/admin", {
          headers: { origin: "https://invalid.example" },
          data: {},
        })
      ).status(),
    ).toBe(403);
    expect((await cmd({}, "/api/admin?upload")).status()).toBe(415);
    expect(
      (
        await api.post("/api/admin?upload", {
          headers: { origin, "content-type": "image/webp" },
          data: readFileSync("public/shape0.webp"),
        })
      ).status(),
    ).toBe(503);
    expect((await api.get("/preview?slug=qa-private")).status()).toBe(200);
    expect(row.draft.available).toBe(false);
    expect(row.draft.logo).toBe("XY");
    expect(row.draft.layout[0].title).toBe("Story");
    expect(row.draft.layout[1].visible).toBe(false);
    expect(row.draft.description).toBe(privateName);
    expect(row.draft.intro).toBe("QA introduction");
    for (const path of ["/", "/api/portfolio", "/llms.txt"]) {
      const body = await (await request.get(path)).text();
      expect(body).not.toContain("QA private");
      expect(body).not.toContain(privateName);
    }
    expect((await request.get("/notes/secret-note")).status()).toBe(404);
    expect(
      (await api.get("/preview?kind=Writing&slug=secret-note")).status(),
    ).toBe(200);
    const s = structuredClone(original.draft);
    s.lists.Writing = structuredClone(row.draft.lists.Writing);
    s.lists.Projects = structuredClone(row.draft.lists.Projects);
    for (const k of groups)
      if (k !== "Projects" && k !== "Media" && k !== "Writing")
        s.lists[k].unshift({ ...item("QA " + k), url: "https://example.com/" });
    s.layout.reverse();
    s.lists.Projects[0].visible = false;
    s.lists.Projects.at(-1)!.text = "## Safe\n\n<script>alert(1)</script>";
    await mutate(s, "publish");
    const data = await (await request.get("/api/portfolio")).json();
    expect(data.projects.map((v: { slug: string }) => v.slug)).toContain(
      "qa-private",
    );
    expect(data.projects[0].slug).not.toBe(s.lists.Projects[0].slug);
    await page.goto("/notes/secret-note");
    await expect(page.locator("article h2")).toHaveText("Notebook test");
    await page.goto("/work/qa-private");
    await expect(page.locator("article h2")).toHaveText("Safe");
    await expect(page.locator("article script")).toHaveCount(0);
    expect(
      (
        await cmd({ action: "status", id: record.id, status: "Archived" })
      ).status(),
    ).toBe(200);
    expect((await cmd({ action: "retry", id: record.id })).status()).toBe(400);
  } finally {
    await mutate(original.live, "publish");
    await mutate(original.draft);
    // The isolated fixture may still have the pre-journal JSON structure.
    // Retain it verbatim after testing the read adapter and editor.
    const restored = await pool.query(
      "UPDATE portfolio SET draft=$1, live=$2 WHERE revision=$3 AND id=1",
      [snapshot.draft, snapshot.live, revision],
    );
    expect(restored.rowCount).toBe(1);
    await db.delete(messages).where(eq(messages.id, record.id));
  }
  expect((await request.get("/work/qa-private")).status()).toBe(404);
  expect((await cmd({}, "/api/logout")).ok()).toBe(true);
  expect((await cmd({})).status()).toBe(403);
});

test("contact rate limits and visitor feedback", async ({ page, request }) => {
  const id = crypto.randomUUID() + "@example.test";
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const details = {
    name: "Test",
    email: id,
    type: "Just saying hello",
    message: "Private project brief",
    website: "",
  };
  for (const [key, value] of Object.entries(details))
    if (key === "type")
      await page.locator("select[name=type]").selectOption(value);
    else if (value) await page.locator('[name="' + key + '"]').fill(value);
  await page.getByText("Send message", { exact: false }).click();
  await expect(page.getByText(/has arrived/)).toBeVisible();
  const submit = () =>
    request.post("/api/contact", { data: details, headers: { origin } });
  expect((await submit()).status()).toBe(201);
  expect((await submit()).status()).toBe(429);
  await pool.query("DELETE FROM inquiries WHERE body->>'email'=$1", [id]);
});

test("static fallback and missing pages", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 2 });
  });
  await page.goto("/playground");
  await page.getByLabel("Next sculpture").click();
  await expect(page.locator(".exhibit .object")).toHaveCSS(
    "background-image",
    /shape1.webp/,
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  expect((await page.goto("/unknown-page"))?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /404/ })).toBeVisible();
});

test("garden, gallery, atlas and conversation", async ({ page }) => {
  await page.goto("/");
  await page.locator("#Community summary").first().click();
  await expect(page.locator("#Community details .prose").first()).toBeVisible();
  await page.getByRole("button", { name: "Personal", exact: true }).click();
  await expect(page.locator(".build")).toHaveCount(2);
  await expect(
    page.locator("input[name=budget],input[name=company]"),
  ).toHaveCount(0);
  await expect(page.locator("select option")).toHaveCount(8);
  await page.goto("/now");
  await expect(page.getByRole("heading", { name: "Right now" })).toBeVisible();
  await page.goto("/playground");
  await page.getByRole("button", { name: "Singapore" }).click();
  await expect(page.locator(".atlas p")).toContainText("Singapore");
  await page.locator(".atlas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1400);
  await page.screenshot({ path: test.info().outputPath("atlas.png") });
});
