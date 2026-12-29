import { expect, test, type Page } from "@playwright/test";

const contentRequests = (page: Page) => {
  const urls: string[] = [];
  page.on("request", (request) => { const { pathname } = new URL(request.url()); if (pathname.startsWith("/content/") || /^\/(?:raw|[^/]+\.pdf)/.test(pathname)) urls.push(pathname); });
  return urls;
};
const deviceStores = (page: Page) => page.evaluate(async () => {
  const databases = await indexedDB.databases();
  const result: Record<string, string[]> = {};
  for (const { name } of databases) {
    const db = await new Promise<IDBDatabase>((resolve) => { const request = indexedDB.open(name!); request.onsuccess = () => resolve(request.result); });
    result[name!] = [...db.objectStoreNames];
    db.close();
  }
  return result;
});

test("first load requests the manifest and no note, search index, or source", async ({ page }) => {
  const urls = contentRequests(page);
  await page.goto("/knowledge");
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  // The library home also asks for the optional knowledge map; the fixture has none, so the section stays hidden.
  expect(urls.sort()).toEqual(["/content/knowledge-map.json", "/content/manifest.json"]);
  await expect(page.locator("#library-knowledge-map")).toHaveCount(0);
  const names = await page.locator("#library-folders .library-card h3").allTextContents();
  expect(names).toEqual(["Extracurricular", "Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"]);
});

test("a folder lists its tree, shortcut, Materi sizes, and empty state", async ({ page }) => {
  await page.goto("/knowledge");
  await page.getByRole("link", { name: /Semester 5/ }).click();
  await page.getByRole("link", { name: /IF3170 Inteligensi Artifisial/ }).click();
  await expect(page.getByRole("link", { name: /UTS/ })).toBeVisible();
  const materi = page.getByRole("table", { name: "Materi" });
  await expect(materi).toContainText("kuliah-1.pdf");
  await expect(materi).toContainText("200 kB");
  await expect(materi).toContainText("50.0 MB");
  await page.goto("/knowledge");
  await page.getByRole("link", { name: /Semester 6/ }).click();
  await expect(page.getByText("Shortcut", { exact: true })).toBeVisible();
  await page.goto("/knowledge");
  await page.getByRole("link", { name: /Semester 1$|Semester 1 / }).first().click();
  await expect(page.getByRole("heading", { name: "This folder is empty" })).toBeVisible();
});

test("a file over 10 MB asks before it loads", async ({ page }) => {
  await page.goto("/knowledge?view=folder&id=semester-5/if3170");
  const asked: string[] = [];
  page.on("dialog", async (dialog) => { asked.push(dialog.message()); await dialog.dismiss(); });
  const popups: string[] = [];
  page.on("popup", (popup) => popups.push(popup.url()));
  await page.getByRole("link", { name: "rekaman.pdf" }).click();
  expect(asked).toHaveLength(1);
  expect(asked[0]).toContain("50.0 MB");
  expect(popups).toEqual([]);
});

test("opening a note requests only its JSON; math, callout, and links render", async ({ page }) => {
  const urls = contentRequests(page);
  await page.goto("/knowledge");
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  urls.length = 0;
  await page.goto("/knowledge?view=note&id=if3170/uts/alpha");
  await expect(page.getByRole("heading", { name: "Alpha note", level: 1 })).toBeVisible();
  expect(urls.sort()).toEqual(["/content/manifest.json", "/content/notes/alpha.12345678.json"]);
  await expect(page.locator(".katex").first()).toBeVisible();
  await expect(page.getByText("Callout body.")).toBeVisible();
});

test("search index loads on first search only, with retry on failure", async ({ page }) => {
  const urls = contentRequests(page);
  let fail = true;
  await page.route("**/content/search-index.json", (route) => fail ? route.fulfill({ status: 500 }) : route.continue());
  await page.goto("/knowledge");
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  expect(urls).not.toContain("/content/search-index.json");
  await page.getByLabel("Search notes").fill("calout body");
  await expect(page.getByText("Search could not load.")).toBeVisible();
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("option", { name: /Alpha note/ })).toBeVisible();
  expect(urls.filter((url) => url.endsWith("search-index.json"))).toHaveLength(2);
});

test("a search result opens its heading, marks the words, and works from the keyboard", async ({ page }) => {
  await page.goto("/knowledge");
  const input = page.getByRole("combobox", { name: "Search notes" });
  await input.fill("chapter");
  const options = page.getByRole("option");
  await expect(options).toHaveCount(3);
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  await input.press("ArrowUp");
  await expect(options.last()).toHaveAttribute("aria-selected", "true");
  await expect(input).toHaveAttribute("aria-activedescendant", (await options.last().getAttribute("id"))!);
  await input.press("Escape");
  await expect(options).toHaveCount(0);
  await input.fill("mroe text");
  await input.press("Enter");
  await expect(page).toHaveURL(/id=if3170%2Futs%2Falpha.*#user-content-second-chapter$/);
  await expect.poll(() => page.evaluate(() => [...CSS.highlights.get("search-hit") ?? []].map(String))).toEqual(["More", "text"]);
});

test("a demo runs only after the demo panel is opened", async ({ page }) => {
  const urls = contentRequests(page);
  await page.goto("/knowledge?view=note&id=if3170/uts/alpha");
  await expect(page.getByRole("button", { name: "Show demonstrations" })).toBeVisible();
  expect(urls).not.toContain("/content/demos/counter.js");
  expect(await page.evaluate(() => (globalThis as { __demoRan?: boolean }).__demoRan)).toBeUndefined();
  await page.getByRole("button", { name: "Show demonstrations" }).click();
  await expect(page.getByRole("button", { name: "Count 0" })).toBeVisible();
});

test("a demo link in a note opens the panel with that demo and keeps the page", async ({ page }) => {
  await page.goto("/knowledge?view=note&id=if3170/uts/laboratory");
  await expect(page.getByRole("button", { name: "Count 0" })).toHaveCount(0);
  await page.locator(".material-content a[href='#demo-counter']").first().click();
  await expect(page.getByRole("button", { name: "Count 0" })).toBeVisible();
  expect(page.url()).not.toContain("#demo-counter");
});

test("a URL that names a demo opens the panel", async ({ page }) => {
  await page.goto("/knowledge?view=note&id=if3170/uts/laboratory#demo-counter");
  await expect(page.getByRole("button", { name: "Count 0" })).toBeVisible();
});

test("reload restores recent notes and position; IndexedDB holds no library", async ({ page }) => {
  await page.goto("/knowledge?view=note&id=if3170/uts/alpha");
  await page.getByLabel("Show contents").click().catch(() => {});
  await page.goto("/knowledge?view=note&id=if3170/uts/alpha#user-content-second-chapter");
  await expect(page.getByRole("heading", { name: "Second chapter" })).toBeVisible();
  await expect.poll(() => page.evaluate(() => indexedDB.databases().then((list) => list.length))).toBeGreaterThan(0);
  await page.goto("/knowledge");
  await expect(page.locator("#library-recent")).toContainText("Alpha note");
  await page.goto("/knowledge?view=note&id=if3170/uts/alpha");
  await expect(page.getByRole("heading", { name: "Second chapter" })).toBeVisible();
  await expect(page).toHaveURL(/#user-content-second-chapter$/); // the position is restored after an asynchronous read
  expect(await deviceStores(page)).toEqual({ "horus-device": ["positions", "recent", "uploads"] });
});

test("local upload loads on demand and stays out of manifest and search", async ({ page }) => {
  await page.goto("/knowledge");
  await page.locator('input[type="file"]').setInputFiles({ name: "draft.md", mimeType: "text/markdown", buffer: Buffer.from("# Private draft\n\nSecret quokka.\n") });
  await expect(page.getByRole("heading", { name: "Private draft" })).toBeVisible();
  await page.goto("/knowledge");
  await page.getByLabel("Search notes").fill("quokka");
  await expect(page.getByText(/Nothing matches/)).toBeVisible();
  await expect(page.locator("#library-on-this-device")).toContainText("Private draft");
});
