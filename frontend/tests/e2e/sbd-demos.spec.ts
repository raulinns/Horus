import { expect, test } from "@playwright/test";

test("bundled SBD simulators run in isolated frames", async ({ page }) => {
  await page.goto("/knowledge?view=note&id=sbd-laboratory");
  await expect(page.getByRole("heading", { name: "Laboratorium Sistem Basis Data", exact: true })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Laboratory navigation" })).toContainText("Page 1 of 3");
  await page.getByRole("link", { name: "demo-bplus-tree.html", exact: true }).click();
  await expect(page).toHaveURL(/#user-content-b-tree$/);
  await expect(page.getByRole("heading", { name: "B+-Tree", exact: true })).toBeVisible();
  const tree = page.locator('iframe[title="Simulator B+-tree"]');
  await expect(tree).toBeInViewport();
  await expect(tree).toHaveAttribute("sandbox", "allow-scripts");
  await expect(tree).toHaveAttribute("srcdoc", /Content-Security-Policy/);
  const treeFrame = page.frameLocator('iframe[title="Simulator B+-tree"]');
  await treeFrame.getByRole("button", { name: "Bangun dan Telusuri" }).click();
  await expect(treeFrame.locator("#bt-count")).not.toBeEmpty();
  await expect(page.locator('iframe[title="Simulator hashing"]')).toHaveCount(0);
  await page.getByRole("button", { name: "Next →", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Static Hashing", exact: true })).toBeVisible();
  await expect(page.locator('iframe[title="Simulator B+-tree"]')).toHaveCount(0);
  const hash = page.locator('iframe[title="Simulator hashing"]');
  await expect(hash).toHaveAttribute("sandbox", "allow-scripts");
  const hashFrame = page.frameLocator('iframe[title="Simulator hashing"]');
  await hashFrame.getByRole("button", { name: "Petakan Key" }).click();
  await expect(hashFrame.locator("#hash-result")).not.toBeEmpty();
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
