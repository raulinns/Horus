import { expect, test, type Page } from "@playwright/test";

const id = "c/uts/note", lab = "c/uts/laboratory", url = `/knowledge?view=note&id=${id}`;
const demo = (name: string) => ({ id: `demo-${name}`, title: `Demo ${name}`, url: "/content/demos/counter.js" });
interface Fake { body: string; demos?: string[]; labDemos?: string[]; format?: string }
/** One note, with a Laboratory page beside it when `labDemos` is given. */
async function serve(page: Page, { body, demos = [], labDemos, format }: Fake) {
  const notes: Record<string, object> = { [id]: { id, title: "Catatan", frontmatter: { format }, body, links: demos.map((name) => ({ target: `${name}.js`, demo: `demo-${name}`, missing: false })), assets: {}, demos: demos.map(demo), warnings: [] } };
  if (labDemos) notes[lab] = { id: lab, title: "Laboratory", frontmatter: {}, body: "## Lab", links: [], assets: {}, demos: labDemos.map(demo), warnings: [] };
  await page.route("**/content/manifest.json", (route) => route.fulfill({ json: { folders: [], notes: Object.keys(notes).map((key) => ({ id: key, folderId: "c/uts", path: `${key}.md`, title: key, tags: ["satu"], type: "note", updated: "", file: `notes/${key.replaceAll("/", "_")}.json` })) } }));
  for (const [key, note] of Object.entries(notes)) await page.route(`**/content/notes/${key.replaceAll("/", "_")}.json`, (route) => route.fulfill({ json: note }));
}
const article = (page: Page) => page.locator("article.reference-viewer");
const paged = (page: Page) => page.addInitScript(() => localStorage.setItem("horus-one-section-per-page", "on"));
const dark = (page: Page) => page.addInitScript(() => localStorage.setItem("horus-theme", "dark"));
const upload = async (page: Page, body: string) => {
  await page.goto("/knowledge");
  await page.locator('input[type="file"]').setInputFiles({ name: "draft.md", mimeType: "text/markdown", buffer: Buffer.from(body) });
  await expect(article(page)).toBeVisible();
};
const position = (page: Page) => page.evaluate((key) => new Promise((resolve) => { const open = indexedDB.open("horus-device"); open.onsuccess = () => { const get = open.result.transaction("positions").objectStore("positions").get(key); get.onsuccess = () => resolve(get.result); }; }), id);
const contrast = (locator: ReturnType<Page["locator"]>) => locator.evaluate((element) => {
  const parse = (color: string) => color.match(/[\d.]+/g)!.map(Number);
  const light = (color: string) => parse(color).slice(0, 3).map((v) => v / 255 <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i]!, 0);
  let back: Element | null = element;
  while (back && (parse(getComputedStyle(back).backgroundColor)[3] ?? 1) === 0) back = back.parentElement;
  const pair = [light(getComputedStyle(element).color), light(back ? getComputedStyle(back).backgroundColor : "rgb(255,255,255)")].sort((a, b) => b - a);
  return (pair[0]! + .05) / (pair[1]! + .05);
});

test("the skip link moves the focus and keeps the page and the saved position", async ({ page }) => {
  await serve(page, { body: "## A\n\na\n\n## B\n\nb\n\n## C\n\nc" });
  await paged(page);
  await page.goto(`${url}#user-content-b`);
  await expect(article(page).getByRole("heading", { name: "B" })).toBeVisible();
  await expect.poll(() => position(page)).toBe("user-content-b");
  await page.locator(".skip-link").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#library-main")).toBeFocused();
  await expect(article(page).getByRole("heading", { name: "B" })).toBeVisible();
  expect(await position(page)).toBe("user-content-b");
});

test("a demo URL does not replace the saved position", async ({ page }) => {
  await serve(page, { body: "## A\n\n[x](x.js)", demos: ["x"], labDemos: ["x"] });
  await page.goto(`${url}#user-content-a`);
  await expect.poll(() => position(page)).toBe("user-content-a");
  await page.goto(`${url}#demo-x`);
  await expect(page.locator("#demo-dock")).toBeVisible();
  await page.waitForTimeout(300);
  expect(await position(page)).toBe("user-content-a");
});

test("a demo link works without a Laboratory page and with a demo that the page lacks", async ({ page }) => {
  await serve(page, { body: "[x](x.js) dan [y](y.js)", demos: ["x", "y"] });
  await page.goto(url);
  await article(page).getByRole("link", { name: "y" }).click();
  await expect(page.locator(".dock-select select")).toHaveValue("demo-y");
  await serve(page, { body: "[y](y.js)", demos: ["y"], labDemos: ["x"] });
  await page.reload();
  await expect(page.locator(".dock-select option")).toHaveText(["Demo x", "Demo y"]);
  await article(page).getByRole("link", { name: "y" }).click();
  await expect(page.locator(".dock-select select")).toHaveValue("demo-y");
});

test("a footnote keeps its reference in the Tab order; a missing section gives one full stop", async ({ page }) => {
  await serve(page, { body: "Satu[^1]. [tujuan](#tidak-ada) [[gone]]\n\n[^1]: Sumber." });
  await page.goto(url);
  const reference = article(page).locator("#user-content-fnref-1");
  await reference.click();
  await article(page).locator("[data-footnote-backref]").click();
  await expect(reference).toBeFocused();
  expect(await reference.evaluate((link: HTMLElement) => link.tabIndex)).toBe(0);
  await article(page).getByRole("link", { name: "tujuan" }).click();
  await expect(page.getByRole("alert")).toContainText("This section is not available in the note.");
  await expect(page.getByRole("alert")).not.toContainText("..");
  await expect(page.getByRole("alert")).not.toContainText("publish");
  await article(page).getByRole("link", { name: "gone" }).click();
  await expect(page.getByRole("alert")).toContainText("publish the target note.");
});

test("a local note keeps its open side note while the reader searches, and is listed once", async ({ page, isMobile }) => {
  await upload(page, "# Draft\n\nIstilah^[Arti istilah.] ini.");
  if (isMobile) {
    await article(page).getByRole("button", { name: "Catatan samping 1" }).click();
    await page.getByLabel("Search notes").fill("a");
    await expect(article(page).getByRole("button", { name: "Catatan samping 1" })).toHaveAttribute("aria-expanded", "true");
  }
  await page.reload();
  await expect(article(page)).toBeVisible();
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "Back to library" }).click();
  await expect(page.locator("#library-on-this-device .library-card")).toHaveCount(1);
});

test("titles and counts name what the page shows", async ({ page }) => {
  await serve(page, { body: "x" });
  await page.goto("/knowledge");
  await expect(page.locator("#library-tags .library-card-footer")).toContainText("1 note");
  await expect(page.locator("#library-tags .library-card-footer")).not.toContainText("1 notes");
  await page.goto("/knowledge?view=note&id=nope");
  await expect(page.getByRole("heading", { name: /find that page/ })).toBeVisible();
  await expect(page).toHaveTitle("Page not found · Horus");
  await page.goto("/anything");
  await expect(page).toHaveTitle("Horus");
});

test("the map is requested again after a temporary failure", async ({ page }) => {
  await serve(page, { body: "x" });
  let status = 503;
  await page.route("**/content/knowledge-map.json", (route) => route.fulfill({ status, json: { domains: [], courses: [], relations: [] } }));
  await page.goto("/knowledge");
  await expect(page.locator("#library-tags")).toBeVisible();
  await expect(page.locator("#library-knowledge-map")).toHaveCount(0);
  status = 200;
  await page.locator("#library-tags .library-card").click();
  await page.getByRole("link", { name: "← Library" }).click();
  await expect(page.locator("#library-knowledge-map")).toBeVisible();
});

test("tables keep whole words and scroll; code blocks use the code font", async ({ page, isMobile }) => {
  await serve(page, { body: "| Classifier | Presisi | Sensitivitas | Spesifisitas | Akurasi | Keterangan |\n|---|---|---|---|---|---|\n| Classifier | 500 | 841 | 1200 | 99 | Perbandingan |\n\n```\nkode\n```" });
  await page.goto(url);
  expect(await article(page).locator("td").first().evaluate((cell) => getComputedStyle(cell).overflowWrap)).toBe("normal");
  if (isMobile) expect(await article(page).locator(".table-wrap").evaluate((wrap) => wrap.scrollWidth > wrap.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await article(page).locator("pre code").evaluate((code) => getComputedStyle(code).fontFamily)).toContain("JetBrains Mono");
});

test("dark theme: titles, demo errors and tabs stay readable and react to the pointer", async ({ page, isMobile }) => {
  await serve(page, { body: "> [!success] Berhasil\n> isi", labDemos: ["x"] });
  await dark(page);
  await page.goto(url);
  const title = article(page).locator(".callout-title");
  const stops = await title.evaluate((element) => getComputedStyle(element).backgroundImage.match(/rgb\([^)]+\)/g) ?? []);
  for (const stop of stops) expect(await title.evaluate((element, color) => { (element as HTMLElement).style.color = color; return true; }, stop) && await contrast(title), stop).toBeGreaterThan(4.5);
  await article(page).evaluate((element) => element.insertAdjacentHTML("beforeend", '<p class="demo-error">Salah</p>'));
  expect(await contrast(article(page).locator(".demo-error"))).toBeGreaterThan(4.5);
  if (isMobile) return;
  const tab = page.locator(".route-tab").first();
  const before = await tab.evaluate((element) => getComputedStyle(element).backgroundColor);
  await tab.hover();
  expect(await tab.evaluate((element) => getComputedStyle(element).backgroundColor)).not.toBe(before);
});

test("the Demo button fits on a phone", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await serve(page, { body: "x", labDemos: ["x"] });
  await page.goto(url);
  expect(await page.locator(".dock-toggle").evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(true);
});

test("a dark note prints dark text on white, without the panel and the skip link", async ({ page }) => {
  await serve(page, { body: "**Tebal** dan ==sorot== [t](https://a.b)\n\n> [!success] Judul\n> isi `kode`\n\n| A |\n|---|\n| b |", labDemos: ["x"] });
  await dark(page);
  await page.goto(url);
  await page.getByRole("button", { name: "Show demonstrations" }).click();
  await expect(page.locator("#demo-dock")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  for (const selector of ["strong", "mark", "a", "code", "th", ".callout-title"]) expect(await contrast(article(page).locator(selector).first()), selector).toBeGreaterThan(4.5);
  expect(await article(page).evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(255, 255, 255)");
  await expect(page.locator("#demo-dock")).toBeHidden();
  await expect(page.locator(".skip-link")).toBeHidden();
});

test("the reading guide prints its text", async ({ page }) => {
  await page.goto("/knowledge?view=guide");
  await page.emulateMedia({ media: "print" });
  await expect(article(page)).toBeVisible();
});

test("the reading width reaches 1300 px on a wide screen", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.setViewportSize({ width: 1920, height: 900 });
  await serve(page, { body: "x" });
  await page.goto(url);
  await page.locator(".reading-settings summary").click();
  await page.getByLabel(/Reading width/).fill("1300");
  await expect.poll(async () => Math.round((await article(page).boundingBox())!.width)).toBe(1300);
});
