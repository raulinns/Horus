import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const id = "if3170/uas/question-map";
const url = `/knowledge?view=note&id=${id}`;
const fixture = readFileSync("tests/fixtures/question-map/question-map.md", "utf8");
const body = fixture.replace(/^---[\s\S]*?---\n/, "");

async function serve(page: Page, frontmatter: Record<string, unknown> = { title: "Peta Soal", format: "soal" }) {
  await page.route("**/content/manifest.json", (route) => route.fulfill({ json: { folders: [], notes: [{ id, folderId: "if3170/uas", path: "question-map.md", title: "Peta Soal", tags: [], type: "note", updated: "", file: "notes/question-map.json" }] } }));
  await page.route("**/content/notes/question-map.json", (route) => route.fulfill({ json: { id, title: "Peta Soal", frontmatter, body, links: [], assets: {}, demos: [], warnings: [] } }));
}
const stage = (page: Page) => page.locator(".question-stage");
const title = (page: Page) => stage(page).locator("> h2");
const status = (page: Page) => page.locator(".question-head p");

test("two buttons, one question, and a closed answer after each move with the arrow keys", async ({ page }) => {
  await serve(page);
  await page.goto(url);
  await expect(page.locator(".question-head button")).toHaveText(["Filter", "Ringkasan"]);
  await expect(title(page)).toContainText("Biaya jalur");
  await stage(page).locator("summary").first().click();
  await expect(stage(page).locator("details").first()).toHaveAttribute("open", "");
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("Heuristik yang admissible");
  await expect(stage(page).locator("details[open]")).toHaveCount(0);
  expect(page.url()).toContain("#user-content-heuristik-yang-admissible");
  await page.keyboard.press("ArrowLeft");
  await expect(title(page)).toContainText("Biaya jalur");
  await expect(stage(page).locator("details[open]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Sebelumnya" })).toBeDisabled();
});

test("the filter works with the keyboard alone and Escape returns to its button", async ({ page }) => {
  await serve(page);
  await page.goto(url);
  const open = page.locator(".question-head button").first();
  await open.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Filter soal" });
  await dialog.getByRole("button", { name: /^UAS/ }).focus();
  await page.keyboard.press("Space");
  await expect(dialog.getByRole("button", { name: "Tampilkan 2 soal" })).toBeVisible();
  await dialog.getByRole("combobox", { name: "Materi" }).focus();
  await page.keyboard.press("c"); // type-ahead: Clustering
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await expect(status(page)).toHaveText("UAS, Clustering: 2 soal");
  await expect(title(page)).toHaveText("Pernyataan tentang agglomerative clustering");
});

test("a summary cell sets the filter, closes the popup, and opens the first question", async ({ page }) => {
  await serve(page);
  await page.goto(url);
  await page.getByRole("button", { name: "Ringkasan" }).click();
  const dialog = page.getByRole("dialog", { name: "Ringkasan jumlah soal" });
  await expect(dialog.locator("tfoot td").last()).toHaveText("8");
  await expect(dialog.locator("tbody tr").nth(1).locator("td").last()).toHaveText("4");
  await dialog.getByRole("button", { name: "Pencarian, Praktikum, 1 soal" }).click();
  await expect(dialog).toBeHidden();
  await expect(status(page)).toHaveText("Praktikum, Pencarian: 1 soal");
  await expect(title(page)).toHaveText("Praktikum k-NN");
});

test("a fragment opens its question and releases a filter that hides it", async ({ page }) => {
  await serve(page);
  await page.goto(`${url}#user-content-pengaruh-nilai-k`);
  await expect(title(page)).toHaveText("Pengaruh nilai k");
  await page.getByRole("button", { name: "Filter" }).click();
  await page.getByRole("combobox", { name: "Materi" }).selectOption("Pencarian");
  await page.keyboard.press("Escape");
  await expect(status(page)).toHaveText("Pencarian: 3 soal");
  await page.evaluate(() => { location.hash = "#user-content-jarak-euclidean-dan-1-nn"; });
  await expect(title(page)).toHaveText("Jarak Euclidean dan 1-NN");
  await expect(status(page)).toHaveText("Semua materi dan ujian: 8 soal");
  // A target inside the body opens the folds around it.
  await page.evaluate(() => { location.hash = "#user-content-pemeriksaan"; });
  await expect(page.getByRole("heading", { name: "Pemeriksaan" })).toBeInViewport();
  // The skip link is not a question: the reader stays where it is.
  await page.evaluate(() => { location.hash = "#library-main"; });
  await expect(title(page)).toHaveText("Jarak Euclidean dan 1-NN");
});

test("Back to the URL without a fragment returns to the first question", async ({ page }) => {
  await serve(page);
  await page.goto(url);
  await expect(title(page)).toContainText("Biaya jalur");
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("Heuristik yang admissible");
  await page.goBack();
  await expect(title(page)).toContainText("Biaya jalur");
});

test("Mode lengkap opens the folds again after an empty filter", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("horus-full-mode", "on"));
  await serve(page);
  await page.goto(`${url}#user-content-jarak-euclidean-dan-1-nn`);
  await expect(stage(page).locator("details[open]")).toHaveCount(1);
  await page.getByRole("button", { name: "Filter" }).click();
  await page.getByRole("combobox", { name: "Tahun" }).selectOption("2021/2022");
  await page.getByRole("dialog").getByRole("button", { name: /^Kuis/ }).click();
  await expect(stage(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Hapus filter" }).click();
  await expect(stage(page).locator("details[open]")).toHaveCount(1);
});

test("the same fragment reveals a question that an empty filter hides", async ({ page }) => {
  await serve(page);
  await page.goto(`${url}#user-content-pengaruh-nilai-k`);
  await page.getByRole("button", { name: "Filter" }).click();
  await page.getByRole("combobox", { name: "Materi" }).selectOption("Pencarian");
  await page.getByRole("combobox", { name: "Tahun" }).selectOption("2021/2022");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Tidak ada soal yang cocok")).toBeVisible();
  await page.evaluate(() => { window.dispatchEvent(new PopStateEvent("popstate")); });
  await expect(stage(page)).toBeVisible();
  await expect(status(page)).toHaveText("Semua materi dan ujian: 8 soal");
});

test("the list keeps sections and folds away in a narrow view", async ({ page, isMobile }) => {
  await serve(page);
  await page.goto(url);
  const list = page.locator(".question-list");
  if (isMobile) {
    await expect(list).not.toHaveAttribute("open", "");
    await list.locator("summary").click();
  } else await expect(list.locator("summary")).toBeHidden();
  await list.getByRole("link", { name: "Langkah pengerjaan" }).click();
  await expect(title(page)).toHaveText("Langkah pengerjaan");
  if (isMobile) await expect(list).not.toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(title(page)).toHaveText("Pernyataan tentang agglomerative clustering");
});

test("arrow keys scroll a focused wide table and leave the question alone", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the table only scrolls in a narrow view");
  await serve(page);
  await page.goto(`${url}#user-content-jarak-euclidean-dan-1-nn`);
  await expect(title(page)).toBeFocused();
  await page.keyboard.press("Tab");
  const table = stage(page).locator(".table-wrap");
  await expect(table).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => table.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
  await expect(title(page)).toHaveText("Jarak Euclidean dan 1-NN");
});

test("light and dark themes have no accessibility violations", async ({ page }) => {
  await serve(page);
  for (const theme of ["light", "dark"]) {
    await page.goto(url);
    await page.evaluate((value) => localStorage.setItem("horus-theme", value), theme);
    await page.goto(`${url}#user-content-jarak-euclidean-dan-1-nn`);
    await page.reload();
    await expect(page.locator(".library-app")).toHaveAttribute("data-theme", theme);
    // Browsers focus a scrolling table by themselves (tested below), which axe does not know.
    // The shared note renderer writes KaTeX headers (`| $x_1$ |`) that axe reads as empty; that is not part of this view.
    const scan = () => new AxeBuilder({ page }).include(".question-map").disableRules(["empty-table-header", "scrollable-region-focusable"]).analyze();
    expect((await scan()).violations).toEqual([]);
    await page.screenshot({ path: test.info().outputPath(`${theme}.png`) });
    for (const name of ["Filter", "Ringkasan"]) {
      await page.locator(".question-head").getByRole("button", { name }).click();
      expect((await scan()).violations).toEqual([]);
      await page.screenshot({ path: test.info().outputPath(`${theme}-${name}.png`) });
      await page.keyboard.press("Escape");
    }
  }
});

test("without format: soal the map stays a plain note, and printing keeps every question", async ({ page }) => {
  await serve(page, { title: "Peta Soal" });
  await page.goto(url);
  await expect(page.locator(".reference-viewer h4")).not.toHaveCount(0);
  await expect(page.locator(".question-map")).toHaveCount(0);
  await page.unrouteAll();
  await serve(page);
  await page.reload();
  await expect(page.locator(".reference-viewer")).toHaveCount(0);
  await page.evaluate(() => { window.dispatchEvent(new Event("beforeprint")); });
  await expect(page.locator(".reference-viewer h4")).not.toHaveCount(0);
  await page.evaluate(() => { window.dispatchEvent(new Event("afterprint")); });
  await expect(page.locator(".reference-viewer")).toHaveCount(0);
});
