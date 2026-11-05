import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("the isolated syntax reference remains available for regression checks", async ({ page }) => {
  const apiRequests: string[] = [];
  page.on("request", (request) => { if (new URL(request.url()).pathname.startsWith("/api/")) apiRequests.push(request.url()); });
  for (const path of ["/", "/knowledge?note=old-note", "/?fixture=template", "/?fixture=knn", "/?fixture=loading"]) {
    await page.goto(`${path}${path.includes("?") ? "&" : "?"}syntax-test`);
    await expect(page.locator(".app")).toHaveAttribute("data-material", "showcase");
    const materials = page.getByRole("navigation", { name: "Navigasi materi" });
    await expect(materials.getByRole("link")).toHaveText(["Markdown Extended Syntax Test", "Sumber"]);
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Markdown Extended Syntax Test", exact: true })).toBeVisible();
    await expect(page.locator(".knowledge-app")).toHaveCount(0);
  }
  expect(apiRequests).toEqual([]);
});

test("Header 2 stays with its parent and reader navigation does not reload", async ({ page }, testInfo) => {
  await page.goto("/?syntax-test#user-content-heading-2");
  await page.evaluate(() => { (window as Window & { navigationMarker?: boolean }).navigationMarker = true; });
  await expect(page.getByRole("heading", { name: "Heading 3", exact: true })).toBeVisible();
  if (testInfo.project.name === "mobile") await page.getByRole("button", { name: "Buka Daftar Konten" }).click();
  const materials = page.getByRole("navigation", { name: "Daftar Materi", exact: true });
  await expect(materials.getByRole("link")).toHaveText(["Markdown Extended Syntax Test"]);
  const contents = page.getByRole("navigation", { name: "Daftar Isi", exact: true });
  await expect(contents.getByRole("link", { name: "Heading 3", exact: true })).toBeAttached();
  await expect(contents.getByRole("link", { name: "Heading 4", exact: true })).toBeAttached();
  await contents.getByRole("link", { name: "Heading 3", exact: true }).click();
  await page.getByRole("button", { name: "Selanjutnya" }).click();
  await expect(page.locator("[data-reader-page]")).toHaveAttribute("data-reader-page", "user-content-paragraph-dan-line-break");
  await page.goBack();
  await expect(page.locator("#user-content-heading-3")).toBeVisible();
  expect(await page.evaluate(() => (window as Window & { navigationMarker?: boolean }).navigationMarker)).toBe(true);
});

test("reading mode, source disclosures and theme remain available", async ({ page }) => {
  await page.goto("/?syntax-test&fixture=knn&mode=all#user-content-heading-3");
  await expect(page).toHaveURL(/\/\?mode=all#user-content-heading-3$/);
  await page.locator(".reading-settings summary").click();
  const toggle = page.getByRole("switch", { name: "Satu header per halaman" });
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(page.locator("[data-reader-page]")).toHaveCount(1);
  await page.locator(".reading-settings summary").click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator(".app")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("navigation", { name: "Navigasi materi" }).getByRole("link", { name: "Sumber", exact: true }).click();
  for (const id of ["viewer-frontmatter", "viewer-markdown-source"]) {
    const disclosure = page.locator(`details:has(summary#${id})`);
    const initial = await disclosure.getAttribute("open");
    await disclosure.locator("summary").click();
    if (initial === null) await expect(disclosure).toHaveAttribute("open", "");
    else await expect(disclosure).not.toHaveAttribute("open");
  }
});

test("showcase has no serious accessibility violations or horizontal page overflow", async ({ page }) => {
  await page.goto("/?syntax-test");
  await expect(page.getByRole("heading", { name: "Markdown Extended Syntax Test", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
});
