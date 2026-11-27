import { expect, test, type Page } from "@playwright/test";

const markdown = "---\ntitle: Peta Soal\n---\n\n## UTS\n\nPeta UTS.\n\n> [!example]- Contoh UTS\n> isi contoh UTS\n\n## UAS\n\nPeta UAS.\n\n## Latihan Materi A\n\nSoal A1.\n\n> [!example]- Jawaban A1\n> isi jawaban\n\n### Kelompok A\n\nSoal A2.\n\n## Latihan Materi B\n\nSoal B1.\n";

async function seed(page: Page) {
  await page.goto("/knowledge");
  await expect(page.getByRole("heading", { name: "Your library" })).toBeVisible();
  await page.evaluate(async (text) => {
    const db: IDBDatabase = await new Promise((resolve) => { const r = indexedDB.open("horus-library", 1); r.onsuccess = () => resolve(r.result); });
    const current: any = await new Promise((resolve) => { const r = db.transaction("library").objectStore("library").get("current"); r.onsuccess = () => resolve(r.result); });
    const body = text.replace(/^---[\s\S]*?---\n/, "");
    const base = { markdown: text, body, frontmatter: "title: Peta Soal", tags: [], folder: "", importedAt: 1, openedAt: 0 };
    current.notes.push({ ...base, id: "seed-qm", title: "Peta Soal", filename: "question-map.md", folderSection: "question-map" }, { ...base, id: "seed-other", title: "Lain", filename: "lain.md", markdown: "# Lain\n\nIsi.", body: "# Lain\n\nIsi.", folderSection: "material" });
    await new Promise<void>((resolve) => { const tx = db.transaction("library", "readwrite"); tx.objectStore("library").put(current, "current"); tx.oncomplete = () => resolve(); });
  }, markdown);
}

test("Question Map is paged: UTS, UAS, then one page per material", async ({ page }) => {
  await seed(page);
  await page.goto("/knowledge?view=note&id=seed-qm");
  const pager = page.getByRole("navigation", { name: "Section navigation" });
  await expect(pager).toContainText("Page 1 of 4");
  await expect(page.getByRole("heading", { name: "UTS", exact: true })).toBeVisible();
  await pager.getByRole("button", { name: /Next/ }).or(pager.getByRole("link", { name: /Next/ })).click();
  await pager.getByRole("button", { name: /Next/ }).or(pager.getByRole("link", { name: /Next/ })).click();
  await expect(pager).toContainText("Page 3 of 4");
  await expect(page.getByRole("heading", { level: 2, name: "Latihan Materi A" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Kelompok A" })).toBeVisible();
});

test("opened collapsible content stays open across pages, notes and reloads", async ({ page }) => {
  await seed(page);
  await page.goto("/knowledge?view=note&id=seed-qm");
  const details = page.locator("[data-reader-page] details");
  await expect(details).toHaveCount(1);
  await details.locator("summary").click();
  await expect(details).toHaveJSProperty("open", true);
  const pager = page.getByRole("navigation", { name: "Section navigation" });
  const next = pager.getByRole("button", { name: /Next/ }).or(pager.getByRole("link", { name: /Next/ }));
  const previous = pager.getByRole("button", { name: /Previous/ }).or(pager.getByRole("link", { name: /Previous/ }));
  await next.click();
  await previous.click();
  await expect(details).toHaveJSProperty("open", true);
  await page.goto("/knowledge?view=note&id=seed-other");
  await expect(page.getByRole("heading", { name: "Lain" })).toBeVisible();
  await page.goto("/knowledge?view=note&id=seed-qm");
  await expect(details).toHaveJSProperty("open", true);
  await page.reload();
  await expect(details).toHaveJSProperty("open", true);
  await details.locator("summary").click();
  await page.waitForFunction(() => /false/.test(sessionStorage.getItem("horus-details-state") ?? ""));
  await page.reload();
  await expect(details).toHaveJSProperty("open", false);
});

test("the Contents panel keeps its open state when moving between sections", async ({ page }, testInfo) => {
  const narrow = testInfo.project.name === "mobile";
  await page.goto("/knowledge?view=note&id=if3170-decision-tree-knn");
  const toggle = page.getByRole("button", { name: /(Show|Hide) contents/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const navigation = page.getByRole("navigation", { name: "Material navigation" });
  await navigation.getByRole("link", { name: "Guide", exact: true }).click();
  await expect(page).toHaveURL(/id=if3170-guide/);
  await expect(toggle).toHaveAttribute("aria-expanded", narrow ? "false" : "true");
  await navigation.getByRole("link", { name: /Question Map/ }).click();
  await expect(page).toHaveURL(/id=if3170-question-map/);
  await expect(toggle).toHaveAttribute("aria-expanded", narrow ? "false" : "true");
  if (!narrow) {
    await page.reload();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await toggle.click();
    await navigation.getByRole("link", { name: "Guide", exact: true }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});
