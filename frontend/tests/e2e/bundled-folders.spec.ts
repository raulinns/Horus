import { expect, test, type Page } from "@playwright/test";

async function materialIds(page: Page, prefix: string, folderId: string) {
  const all = await page.locator(`main a[href*='id=${prefix}']`).evaluateAll((links) => links.map((a) => /id=([^&#]+)/.exec(a.getAttribute("href") ?? "")?.[1] ?? ""));
  return [...new Set(all)].filter((id) => id !== folderId && !/-(guide|laboratory|question-map|gallery|sources)$/.test(id));
}
const note = (id: string) => `/knowledge?view=note&id=${id}`;

test.describe("if3170-inteligensia-artifisial", () => {
  test("Sources lists every source file with its description", async ({ page }) => {
    await page.goto(note("if3170-sources"));
    const items = page.getByRole("list", { name: "Sources" }).getByRole("listitem");
    await expect(items).toHaveCount(3);
    await expect(items.first()).toContainText("10a-Decision-Tree.pdf");
    await expect(items.first()).toContainText("information gain");
  });

  test("Gallery shows each image once", async ({ page }) => {
    await page.goto(note("if3170-gallery"));
    await expect(page.locator("main img").first()).toBeVisible();
    const srcs = await page.locator("main img").evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));
    expect(srcs.length).toBeGreaterThan(0);
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  test("a heading fragment moves to the page that holds it", async ({ page }) => {
    for (const fragment of ["user-content-contoh-membangun-pohon-play-tennis", "contoh-membangun-pohon-play-tennis"]) {
      await page.goto(`${note("if3170-decision-tree-learning")}#${fragment}`);
      await expect(page.getByRole("heading", { name: "Contoh: membangun pohon Play Tennis" })).toBeVisible();
    }
  });

  test("materials follow the declared order", async ({ page }) => {
    await page.goto("/knowledge?view=folder&id=if3170-inteligensia-artifisial");
    await expect.poll(() => materialIds(page, "if3170-", "if3170-inteligensia-artifisial")).toEqual(["decision-tree-knn", "decision-tree-learning", "knn"].map((slug) => `if3170-${slug}`));
  });
});

test.describe("if3140-sistem-basis-data", () => {
  test("Sources lists every source file", async ({ page }) => {
    await page.goto(note("sbd-sources"));
    await expect(page.getByRole("list", { name: "Sources" }).getByRole("listitem").first()).toBeVisible();
  });

  test("Gallery shows each slide once", async ({ page }) => {
    await page.goto(note("sbd-gallery"));
    await expect(page.locator(".sbd-gallery figure").first()).toBeAttached();
    const srcs = await page.locator("main img").evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));
    expect(srcs.length).toBeGreaterThan(1);
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  test("materials follow order, not alphabetical filename order", async ({ page }) => {
    await page.goto("/knowledge?view=folder&id=if3140-sistem-basis-data");
    await expect.poll(() => materialIds(page, "sbd-", "if3140-sistem-basis-data")).toEqual(["pengantar", "storage-indeks", "performance-tuning", "query-sql", "transaksi", "concurrency"].map((slug) => `sbd-${slug}`));
  });
});
