import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const first = '---\ntitle: Linear models\ntags: [study, regression]\nsource_url: https://example.org/original\n---\n# Linear models\nA read-only local note.\n\n## Foundations\nResidual analysis and $x^2$.\n\n### Assumptions\n#### Constraints\n##### Caveats\n###### Detail\nKeep these with their parent section.\n\n[Jump to practice](#user-content-practice)\n\n## Practice\n[[second|Open related note]]\n\n<script>window.injected = true</script>\n<iframe srcdoc="<script>window.parent.injected = true</script>"></iframe>\n';
const second = '---\ntitle: Model evaluation\ntags: [study]\n---\n# Model evaluation\nCompare predictions.\n\n## Evaluation\n| Metric | Value |\n| --- | --- |\n| Accuracy | 0.8 |\n';
// Notes are no longer uploadable through the UI; tests seed the browser library directly.
async function upload(page: Page, files: Array<{ name: string; content: string }>, folder = "") {
  await page.goto("/knowledge");
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  await page.evaluate(async ({ files, folder }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const r = indexedDB.open("horus-library", 1); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
    const store = () => db.transaction("library", "readwrite").objectStore("library");
    const current = await new Promise<any>((resolve) => { const r = store().get("current"); r.onsuccess = () => resolve(r.result); });
    const notes = files.map((file, index) => {
      const parts = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(file.content);
      const front = parts?.[1] ?? "";
      const body = parts?.[2] ?? file.content;
      const title = /^title:\s*(.+)$/m.exec(front)?.[1]?.trim() ?? /^#\s+(.+)$/m.exec(body)?.[1]?.trim() ?? file.name;
      const tags = (/^tags:\s*\[(.*)\]$/m.exec(front)?.[1] ?? "").split(",").map((t) => t.trim()).filter(Boolean);
      const sourceUrl = /^source_url:\s*(.+)$/m.exec(front)?.[1]?.trim();
      return { id: `seed-${index}-${file.name.replace(/\W/g, "-")}-${Date.now()}`, title, filename: file.name, markdown: file.content, body, frontmatter: front, tags, folder, importedAt: Date.now(), openedAt: 0, sourceUrl, folderSection: "material" };
    });
    current.notes.push(...notes);
    await new Promise<void>((resolve) => { const tx = db.transaction("library", "readwrite"); tx.objectStore("library").put(current, "current"); tx.oncomplete = () => resolve(); });
  }, { files, folder });
  await page.goto("/knowledge");
}

test("folders are read-only: no editor, no upload entry points", async ({ page }) => {
  await page.goto("/knowledge?view=folder&id=if3170-inteligensia-artifisial");
  await expect(page.getByRole("group", { name: "Folder mode" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Editor|Upload/ })).toHaveCount(0);
  await page.goto("/knowledge");
  await expect(page.getByText("Upload notes")).toHaveCount(0);
});

test("overview, inline search, folder upload, tags and reading stay connected", async ({ page }) => {
  const failures: string[] = [];
  page.on("pageerror", (error) => failures.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Library navigation" })).toHaveCount(0);
  expect(await page.locator(".library-section > .library-section-heading h2").allTextContents()).toEqual(["Recent", "Folders", "Notes", "Tags"]);
  await expect(page.locator("aside.package-rail")).toHaveCount(0);
  await page.getByRole("link", { name: "Show more folders" }).click();
  await page.getByLabel("New folder name").fill("Machine learning");
  await page.getByRole("button", { name: "Create folder" }).click();
  await expect(page.getByRole("heading", { name: "Machine learning", exact: true })).toBeVisible();
  await expect(page.locator(".material-tabs")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Folder workspace" }).getByRole("link")).toHaveText(["Guide", "Materials", "Laboratory", "Question Map", "Gallery", "Sources"]);
  await expect(page.getByRole("group", { name: "Folder mode" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Upload notes" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Course essentials" })).toBeVisible();
  await page.getByRole("navigation", { name: "Folder workspace" }).getByRole("link", { name: "Laboratory" }).click();
  await expect(page.getByRole("heading", { name: "No laboratory page is set up" })).toBeVisible();
  const folder = new URL(page.url()).searchParams.get("id")!;
  await upload(page, [{ name: "linear.md", content: first }, { name: "second.md", content: second }], folder);
  await page.goto(`/knowledge?view=folder&id=${folder}`);
  await expect(page.getByRole("heading", { name: "Machine learning", exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: "Folder mode" })).toHaveCount(0);
  await expect(page.locator(".material-tabs")).toHaveCount(0);
  await page.locator(".folder-note-list").getByRole("link", { name: /Linear models/ }).click();
  const noteNavigation = page.getByRole("navigation", { name: "Material navigation" });
  await expect(noteNavigation.locator(".tab-scroll a")).toHaveText(["Guide", "Linear models", "Model evaluation", "Laboratory", "Question Map", "Gallery", "Sources"]);
  await expect(noteNavigation.getByRole("link", { name: "Linear models" })).toHaveAttribute("aria-current", "page");
  await expect(noteNavigation).not.toContainText("Sources & metadata");
  await page.getByRole("button", { name: "Show contents", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Contents" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Note contents", exact: true }).getByRole("link")).toHaveText(["Linear models", "Foundations", "Assumptions", "Constraints", "Caveats", "Detail", "Practice"]);
  await page.getByRole("navigation", { name: "Note contents", exact: true }).getByRole("link", { name: "Foundations", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Assumptions", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Content headers" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /content headers/i })).toHaveCount(0);
  await noteNavigation.getByRole("link", { name: "Model evaluation" }).click();
  await expect(page.getByRole("navigation", { name: "Content headers" })).toHaveCount(0);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Assumptions", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Jump to practice" }).click();
  await expect(page.getByRole("heading", { name: "Practice", exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Assumptions", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Next →", exact: true }).click();
  await page.getByRole("link", { name: "Open related note", exact: true }).click();
  await expect(page.getByText("Opened from")).toContainText("Linear models");
  await expect(page.getByRole("heading", { name: "Model evaluation", exact: true }).first()).toBeVisible();
  await page.getByText("Opened from").getByRole("link", { name: "Linear models", exact: true }).click();
  await page.getByRole("link", { name: "Sources & metadata", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Material navigation" })).not.toContainText("Sources & metadata");
  await expect(page.getByRole("link", { name: "Open original source" })).toHaveAttribute("href", "https://example.org/original");
  await page.getByText("Original Markdown", { exact: true }).click();
  await expect(page.locator("pre").last()).toHaveText(first);
  expect(await page.evaluate(() => (window as Window & { injected?: boolean }).injected)).toBeUndefined();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Sources & metadata" })).toBeVisible();
  await page.getByRole("link", { name: "Horus library" }).click();
  await expect(page.getByRole("region", { name: "Recent", exact: true }).getByRole("heading", { name: "Linear models" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search notes" }).fill("residual regression");
  await expect(page.locator(".library-results").getByRole("link", { name: /Linear models/ })).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  await page.keyboard.press("Escape");
  await expect(page.locator(".library-results")).toHaveCount(0);
  await page.getByRole("region", { name: "Tags", exact: true }).getByRole("link", { name: /#regression/ }).click();
  await expect(page.locator(".library-card h3")).toHaveText(["Linear models"]);
  await page.getByRole("link", { name: "Horus library", exact: true }).click();
  await page.getByRole("link", { name: "Show more notes" }).click();
  await expect(page.getByRole("heading", { name: "All notes" })).toBeVisible();
  expect(await page.locator(".library-card h3").count()).toBeGreaterThanOrEqual(11);
  expect(failures).toEqual([]);
});

test("SBD material navigation contains H1 documents while Contents keeps the full hierarchy", async ({ page }) => {
  const materialTitles = [
    "Guide",
    "1. Introduction to Database System",
    "2. Storage and File Structure; Indexing",
    "3. Database Performance Tuning",
    "4. Query Processing, Optimization, dan SQL Tuning",
    "5. Transaction",
    "6. Concurrency Control: Lock-Based Protocol",
    "Laboratory",
    "Question Map",
    "Gallery",
    "Sources",
  ];
  await page.goto("/knowledge?view=note&id=sbd-pengantar");
  const materialNavigation = page.getByRole("navigation", { name: "Material navigation" });
  const materials = materialNavigation.locator(".tab-scroll a");
  await expect(materials).toHaveText(materialTitles);
  await expect(page.getByRole("navigation", { name: "Content headers" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /content headers/i })).toHaveCount(0);
  await page.getByRole("button", { name: "Show contents" }).click();
  const contentsNavigation = page.getByRole("navigation", { name: "Note contents", exact: true });
  const contents = contentsNavigation.getByRole("link");
  await expect(contents.first()).toHaveText("1. Introduction to Database System");
  await expect(page.getByRole("navigation", { name: "Note contents", exact: true }).getByRole("link", { name: "Introduction", exact: true })).toHaveCount(0);
  await expect(contentsNavigation.getByRole("link", { name: "Sistem Basis Data dan DBMS", exact: true })).toBeVisible();
  await expect(contentsNavigation.getByRole("link", { name: "Contoh dan Maknanya", exact: true })).toHaveCount(0);
  await contentsNavigation.getByRole("link", { name: "Sistem Basis Data dan DBMS", exact: true }).click();
  await expect(page.locator(".callout-example .callout-title").first()).toHaveText("Example");
  await materialNavigation.getByRole("link", { name: "Guide", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Panduan Catatan Sistem Basis Data", exact: true })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Bukti", exact: true })).toHaveCount(0);
  await expect(page.getByRole("columnheader")).toHaveText(["Field", "Nilai"]);
  await expect(page.getByRole("navigation", { name: "Section navigation" })).toHaveCount(0);
  await expect(page.locator(".material-content h2")).toHaveText(["Identitas mata kuliah", "Ringkasan", "Sumber utama", "Outline", "Knowledge graph"]);
});

test("unfiled notes, missing links, focus mode and safe rendering", async ({ page }) => {
  await upload(page, [{ name: "linear.md", content: first }]);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Linear models", exact: true })).toBeVisible();
  await page.getByRole("link", { name: /linear.md Linear models/ }).click();
  await page.getByLabel("Display", { exact: true }).click();
  await page.getByRole("switch", { name: "One section per page" }).uncheck();
  await expect(page.getByRole("heading", { name: "Practice", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Open related note" }).click();
  await expect(page.getByRole("alert")).toContainText("add the target note");
  await page.getByRole("button", { name: "Focus mode", exact: true }).click();
  await expect(page.locator(".nav-shell")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator(".nav-shell")).toBeVisible();
  expect(await page.evaluate(() => (window as Window & { injected?: boolean }).injected)).toBeUndefined();
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.goto("/knowledge?view=note&id=does-not-exist");
  await expect(page.getByRole("heading", { name: "We couldn’t find that page" })).toBeVisible();
});

test("light and dark library and reader remain responsive and accessible", async ({ page }, testInfo) => {
  await upload(page, [{ name: "linear.md", content: first }]);
  for (const theme of ["light", "dark"]) {
    await page.goto("/knowledge");
    if (theme === "dark") { await page.getByLabel("Display", { exact: true }).click(); await page.getByRole("switch", { name: "Dark theme" }).check(); await page.getByLabel("Display", { exact: true }).click(); }
    for (const state of ["overview", "search", "reader", "source"]) {
      if (state === "search") await page.getByRole("searchbox", { name: "Search notes" }).fill("linear");
      if (state === "reader") { await page.keyboard.press("Escape"); await page.getByRole("region", { name: "Notes", exact: true }).getByRole("link", { name: /linear.md Linear models/ }).click(); }
      if (state === "source") await page.getByRole("link", { name: "Sources & metadata", exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
      expect(result.violations, `${theme} ${state}`).toEqual([]);
      if (state === "overview" || state === "reader") await page.screenshot({ path: `/tmp/horus-library-${testInfo.project.name}-${theme}-${state}.png`, fullPage: true });
    }
  }
});

test("storage denial has an honest recovery state", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "indexedDB", { get() { throw new DOMException("Storage blocked", "SecurityError"); } }));
  await page.goto("/knowledge");
  await expect(page.getByRole("alert")).toContainText("Your browser storage could not be opened");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your library" })).toHaveCount(0);
});

test("every application page uses the original viewer chrome and reading styles", async ({ page }) => {
  const chromeStyles = () => page.evaluate(() => {
    const rules: Array<[string, string[]]> = [
      [".topbar", ["height", "paddingLeft", "paddingRight", "backgroundColor"]],
      [".brand-name", ["fontFamily", "fontSize", "fontWeight", "lineHeight"]],
      [".top-search input", ["fontFamily", "fontSize", "lineHeight", "paddingTop", "paddingBottom", "borderRadius", "backgroundColor"]],
      [".reading-settings", ["marginTop", "marginBottom", "paddingBottom", "borderBottomWidth"]],
      [".reading-settings summary", ["fontSize", "minHeight", "paddingTop", "borderRadius"]],
      [".viewer", ["paddingTop", "paddingLeft", "paddingRight", "maxWidth"]]
    ];
    return rules.map(([selector, properties]) => {
      const style = getComputedStyle(document.querySelector(selector)!);
      return [selector, properties.map((property) => style[property as keyof CSSStyleDeclaration])];
    });
  });
  await page.goto("/?syntax-test");
  await expect(page.locator(".nav-shell")).toBeVisible();
  const original = await chromeStyles();
  const readingStyle = await page.locator(".horus-reading").evaluate((element) => {
    const style = getComputedStyle(element);
    return [style.padding, style.fontFamily, style.fontSize, style.lineHeight, style.borderRadius, style.backgroundColor];
  });
  for (const path of ["/knowledge", "/knowledge?view=folders", "/knowledge?view=folder&id=if3140-sistem-basis-data", "/knowledge?view=all", "/knowledge?view=recent", "/knowledge?view=tags", "/knowledge?view=tag&id=markdown", "/knowledge?view=note&id=sbd-pengantar", "/knowledge?view=note&id=sbd-pengantar#note-source", "/knowledge?view=missing"]) {
    await page.goto(path);
    await expect(page.locator(".nav-shell")).toBeVisible();
    await expect(page.locator(".library-footer")).toHaveCount(0);
    expect(await chromeStyles(), path).toEqual(original);
    await expect(page.locator(".library-header, .library-reader-tools, .library-paper")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
    if (path.includes("view=note")) {
      expect(await page.locator(".horus-reading").evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.padding, style.fontFamily, style.fontSize, style.lineHeight, style.borderRadius, style.backgroundColor];
      })).toEqual(readingStyle);
    }
  }
  await page.goto("/knowledge?view=folder&id=if3170-inteligensia-artifisial");
  await expect(page.locator(".material-tabs")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Folder workspace" }).getByRole("link", { name: "Materials" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".folder-note-list").getByRole("link")).toHaveCount(8);
  await page.locator(".library-main > a", { hasText: "Library" }).click();
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  await page.getByRole("link", { name: /IF3140 Sistem Basis Data/ }).first().click();
  await page.getByRole("navigation", { name: "Folder workspace" }).getByRole("link", { name: "Materials" }).click();
  await expect(page.locator(".folder-note-list").getByRole("link")).toHaveCount(11);
});

test("knowledge routing, product switcher and page label stay connected", async ({ page }) => {
  const target = "contoh-membangun-pohon-play-tennis";
  await page.goto(`/knowledge?view=note&id=if3170-decision-tree-learning#user-content-${target}`);
  await expect(page).toHaveURL(new RegExp(`id=if3170-decision-tree-learning#user-content-${target}$`));
  await expect(page.getByRole("navigation", { name: "Section navigation" })).toContainText(/Page [2-9]\d* of \d+/);
  await expect(page.getByRole("navigation", { name: "Section navigation" })).toContainText("Chapter Contoh: membangun pohon Play Tennis");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Contoh: membangun pohon Play Tennis", exact: true })).toBeVisible();
  await page.getByLabel("Switch product").click();
  await expect(page.locator(".domain-menu")).toContainText("Tasks");
  await expect(page.locator(".domain-menu")).toContainText("Coming soon");
  await expect(page.locator(".domain-menu").getByRole("link", { name: /Knowledge/ })).toHaveAttribute("href", "/knowledge");
  await page.keyboard.press("Escape");
  await expect(page.locator(".domain-menu")).toBeHidden();
  await expect(page.getByLabel("Switch product")).toBeFocused();
  await page.goto("/tasks");
  await expect(page.getByRole("heading", { name: "Page not available" })).toBeVisible();
  await page.getByRole("link", { name: "Go to Knowledge" }).click();
  await expect(page).toHaveURL(/\/knowledge$/);
});

test("display controls, collection views and printing apply to the current note", async ({ page }) => {
  await page.goto("/knowledge");
  await expect(page.getByRole("button", { name: "Print" })).toHaveCount(0);
  await page.goto("/knowledge?view=all");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".library-grid.library-list")).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: /^decision-tree-knn\.md/ }).first().click();
  const totalPages = Number(/of (\d+)/.exec(await page.getByRole("navigation", { name: "Section navigation" }).innerText())![1]);
  await expect(page.getByRole("region", { name: "Related notes" })).toHaveCount(0);
  await page.getByLabel("Display", { exact: true }).click();
  await page.getByRole("switch", { name: "Dark theme" }).check();
  await expect(page.locator(".library-app")).toHaveAttribute("data-theme", "dark");
  const paper = page.locator(".reference-viewer");
  expect(await page.locator(".library-app").evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(0, 0, 0)");
  expect(await paper.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe("rgb(0, 0, 0)");
  const widthInput = page.getByLabel("Reading width");
  await widthInput.fill("100");
  await widthInput.blur();
  await expect(widthInput).toHaveValue("480");
  await expect(paper).toHaveCSS("max-width", "480px");
  const narrow = await paper.evaluate((element) => element.getBoundingClientRect().width);
  await widthInput.fill("9999");
  await widthInput.blur();
  await expect(widthInput).toHaveValue("1300");
  await expect(paper).toHaveCSS("max-width", "1300px");
  const wide = await paper.evaluate((element) => element.getBoundingClientRect().width);
  expect(wide).toBeGreaterThanOrEqual(narrow);
  await widthInput.fill("840");
  await expect(paper).toHaveCSS("max-width", "840px");
  await widthInput.fill("");
  await widthInput.blur();
  await expect(widthInput).toHaveValue("840");
  await page.getByLabel("Display", { exact: true }).click();
  await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
  await page.evaluate(() => { window.print = () => { window.dispatchEvent(new Event("beforeprint")); document.body.dataset.printPages = String(document.querySelectorAll("[data-reader-page]").length); window.dispatchEvent(new Event("afterprint")); }; });
  await page.getByRole("button", { name: "Print" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-print-pages", String(totalPages));
  await page.getByRole("link", { name: "Sources & metadata", exact: true }).click();
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-reader-page]")).toHaveCount(totalPages);
  await expect(page.getByRole("heading", { name: "Sources & metadata" })).toHaveCount(0);
  await expect(page.locator("#library-related-notes")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.getByRole("heading", { name: "Sources & metadata" })).toBeVisible();
  await page.goto("/knowledge?view=folders");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".library-grid.library-list")).toBeVisible();
  await page.getByRole("button", { name: "Cards", exact: true }).click();
  await expect(page.locator(".library-grid.library-list")).toHaveCount(0);
});
