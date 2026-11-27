import { expect, test } from "@playwright/test";

test("bundled SBD simulators mount as in-page plugins", async ({ page }) => {
  await page.goto("/knowledge?view=note&id=sbd-laboratory");
  await expect(page.getByRole("heading", { name: "Laboratorium Sistem Basis Data", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Laboratory navigation" })).toContainText("Page 1 of 3");
  await page.getByRole("link", { name: "bplus-tree.js", exact: true }).click();
  await expect(page).toHaveURL(/#folder-demo-bplus-tree$/);
  const tree = page.locator("#folder-demo-bplus-tree");
  await expect(tree).toBeVisible();
  await expect(page.locator("iframe")).toHaveCount(0);
  await tree.getByRole("button", { name: "Bangun dan Telusuri" }).click();
  await expect(tree.locator("[data-role=count]")).toContainText("10 / 10");
  await expect(tree.getByText(/Leaf:/)).toBeVisible();
  await expect(page.locator("#folder-demo-static-hashing")).toHaveCount(0);
  await page.getByRole("button", { name: "Next →", exact: true }).click();
  const hash = page.locator("#folder-demo-static-hashing");
  await expect(hash).toBeVisible();
  await expect(page.locator("#folder-demo-bplus-tree")).toHaveCount(0);
  await hash.getByRole("button", { name: "Petakan Key" }).click();
  await expect(hash.getByRole("table")).toBeVisible();
});

test("SBD Gallery and Sources use safe continuous layouts", async ({ page }) => {
  await page.goto("/knowledge?view=note&id=sbd-gallery");
  await expect(page.getByRole("navigation", { name: "Section navigation" })).toHaveCount(0);
  await expect(page.locator(".sbd-gallery figure")).toHaveCount(72);
  await expect(page.locator(".sbd-gallery img")).toHaveCount(72);
  await expect(page.locator(".sbd-gallery figcaption").first()).toContainText("01-Introduction-to-Database-System.pdf, page 4");
  await expect(page.locator(".sbd-gallery figcaption").first()).toContainText("slide-01-004.jpg");

  await page.goto("/knowledge?view=note&id=sbd-sources");
  await expect(page.getByRole("navigation", { name: "Section navigation" })).toHaveCount(0);
  await expect(page.locator(".sbd-sources")).toBeVisible();
  const hrefs = await page.locator(".sbd-sources a").evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
  expect(hrefs.length).toBeGreaterThan(0);
  expect(hrefs.every((value) => new URL(value).protocol === "https:")).toBe(true);
});
