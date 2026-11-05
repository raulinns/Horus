import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

for (const theme of ["light", "dark"] as const) {
  for (const state of ["reading", "controls", "source"] as const) {
    test(`design-system extraction preserves ${theme} ${state}`, async ({ page }) => {
      await page.goto("/?syntax-test");
      await expect(page.getByRole("heading", { name: "Markdown Extended Syntax Test", exact: true })).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      if (theme === "dark") await page.getByRole("button", { name: "Switch to dark theme" }).click();
      if (state === "controls") await page.locator(".reading-settings summary").click();
      if (state === "source") {
        await page.getByRole("navigation", { name: "Navigasi materi" }).getByRole("link", { name: "Sumber", exact: true }).click();
        await page.locator("#viewer-frontmatter").click();
      }
      await expect(page).toHaveScreenshot(`${theme}-${state}.png`, { animations: "disabled", maxDiffPixels: 0 });
    });
  }
}

test("the documented primitives work outside the viewer shell", async ({ page }) => {
  await page.setContent(await readFile(new URL("../../../docs/design-system.html", import.meta.url), "utf8"));
  await page.evaluate(() => document.fonts.ready);
  for (const mode of ["light", "dark"]) {
    const panel = page.locator(`.mode-panel[data-theme="${mode}"]`).first();
    const input = panel.getByRole("searchbox", { name: "Cari bagian catatan" });
    await input.fill("Materi perkuliahan");
    await expect(input).toHaveValue("Materi perkuliahan");
    const toggle = panel.getByRole("switch", { name: "Satu header per halaman" });
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).not.toBeChecked();
    const summary = panel.locator("summary");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(panel.locator("details")).toHaveAttribute("open", "");
    expect(await input.evaluate((element) => getComputedStyle(element).borderRadius)).toBe("12px");
    expect(await input.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(mode === "light" ? "rgb(248, 250, 252)" : "rgb(20, 20, 20)");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator(".app")).toHaveCount(0);
});

test("the extracted input preserves the reader ref shortcut and React events", async ({ page }) => {
  await page.goto("/?syntax-test");
  await expect(page.getByRole("heading", { name: "Markdown Extended Syntax Test", exact: true })).toBeVisible();
  await page.keyboard.press("/");
  const input = page.getByRole("searchbox", { name: "Cari bagian catatan" });
  await expect(input).toBeFocused();
  await input.fill("Heading 3");
  await page.locator(".search-results").getByRole("link", { name: "Heading 3", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Heading 3", exact: true })).toBeVisible();
  await expect(input).toHaveValue("");
});
