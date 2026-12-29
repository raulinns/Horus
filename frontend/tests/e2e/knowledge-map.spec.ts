import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const topic = (id: string, label: string) => ({ id, label, phase: null, phaseSource: "unknown", concepts: [{ id: "a", label: `${label} satu` }, { id: "b", label: `${label} dua` }], notes: id === "proses" ? [{ id: "n/proses", title: "Proses" }] : id === "respons" ? [{ id: "n/respons", title: "Respons", outline: true }] : [] });
const map = {
  domains: [{ id: "sistem", label: "Sistem" }],
  courses: [
    { id: "dasar", label: "IF1000 Dasar Sistem", semester: 1, domain: "sistem", topics: [topic("proses", "Proses"), topic("memori", "Memori")] },
    { id: "jaringan", label: "IF2000 Jaringan", semester: 2, domain: "sistem", topics: [topic("lapisan", "Lapisan Protokol")] },
    { id: "keamanan", label: "IF3000 Keamanan", semester: 3, domain: "sistem", topics: [topic("siem", "SIEM"), topic("respons", "Respons Insiden")] },
  ],
  relations: [
    { from: "dasar/proses.a", to: "jaringan/lapisan.a", text: "proses memakai protokol" },
    { from: "jaringan/lapisan.a", to: "keamanan/siem.a", text: "log berasal dari protokol" },
    { from: "keamanan/siem.a", to: "keamanan/respons.a", text: "peringatan memulai respons" },
  ],
  roles: [{ id: "soc", label: "SOC Analyst", topics: ["keamanan/respons"] }],
};
async function openMap(page: Page, data: object = map) {
  await page.route("**/content/knowledge-map.json", (route) => route.fulfill({ json: data }));
  await page.goto("/knowledge");
  await page.locator(".km-canvas canvas").first().waitFor();
  await page.locator(".km-card").evaluate((card) => card.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(500);
}
/** d3-zoom keeps the current transform on the canvas element. */
const zoomOf = (page: Page) => page.evaluate(() => {
  const canvas = [...document.querySelectorAll(".km-canvas canvas")].find((c) => "__zoom" in c) as unknown as { __zoom: { k: number; x: number; y: number } };
  return { k: canvas.__zoom.k, x: canvas.__zoom.x, y: canvas.__zoom.y };
});
/** Screen position of a course: search for it, so that the fit puts the only node in the middle. */
async function selectOnly(page: Page, query: string) {
  await page.getByRole("button", { name: "Graph settings" }).click();
  await page.getByRole("searchbox", { name: "Search", exact: true }).last().fill(query);
  await page.getByRole("button", { name: "Graph settings" }).click();
  await page.waitForTimeout(700);
  const { x, y } = await zoomOf(page);
  const box = (await page.locator(".km-canvas").boundingBox())!;
  await page.mouse.move(box.x + x, box.y + y);
  await page.waitForTimeout(1000); // the graph library refreshes its hit test every 800 ms
  await page.mouse.click(box.x + x, box.y + y);
  await expect(page.locator(".km-detail")).toBeVisible();
}

test("the fit leaves the map visible beside the detail panel", async ({ page }) => {
  await openMap(page);
  await selectOnly(page, "Dasar");
  await page.waitForTimeout(700);
  const { x, y } = await zoomOf(page);
  const canvas = (await page.locator(".km-canvas").boundingBox())!, panel = (await page.locator(".km-detail").boundingBox())!;
  // The node lies at the graph origin, so x and y are its place on the canvas.
  const covered = canvas.x + x > panel.x && canvas.y + y > panel.y;
  expect(covered).toBe(false);
  if (panel.width > canvas.width * 0.75) expect(Math.abs(x - canvas.width / 2)).toBeLessThan(5);
});

test("opening the topic map from a course clears the course search", async ({ page }) => {
  await openMap(page);
  await selectOnly(page, "Dasar");
  await page.getByRole("button", { name: "Open topic map" }).click();
  await expect(page.locator(".km-none")).toHaveCount(0);
});

test("the map does not undo a zoom that the user makes while the layout settles", async ({ page, isMobile }) => {
  test.skip(isMobile, "no mouse wheel");
  await openMap(page);
  const box = (await page.locator(".km-canvas").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 200);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(300);
  const mine = (await zoomOf(page)).k;
  await page.waitForTimeout(9000);
  expect((await zoomOf(page)).k).toBeCloseTo(mine, 3);
});

test("a role shows its targets and prerequisites in learning order", async ({ page }) => {
  await openMap(page);
  await page.getByLabel("Role").selectOption("SOC Analyst");
  const panel = page.getByRole("complementary", { name: "Learning path: SOC Analyst" });
  await expect(panel.locator("li > button")).toHaveText(["Proses", "Lapisan Protokol", "SIEM", "Respons Insiden"]);
  await expect(panel).toContainText("4 topics in learning order. 1 has finished notes.");
  await expect(panel.locator("li").first().getByRole("link", { name: "Read note: Proses" })).toHaveAttribute("href", /id=n%2Fproses/);
  await expect(panel.locator("li").nth(1)).toContainText("No notes yet");
  await expect(panel.locator("li").last()).toContainText("Target");
  await expect(panel.locator("li").last()).toContainText("Outline only");
  await panel.getByRole("button", { name: "SIEM" }).click();
  await expect(page.getByRole("complementary", { name: "SIEM" })).toBeVisible();
  await page.getByRole("button", { name: "Back to SOC Analyst" }).click();
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Close learning path" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page.getByLabel("Role")).toHaveValue("");
  await expect(page.locator(".km-course")).toHaveCount(2); // the course filter is back
});

test("a map without roles has no role selector", async ({ page }) => {
  await openMap(page, { ...map, roles: undefined });
  await expect(page.getByLabel("Role")).toHaveCount(0);
});

test("the learning path has no accessibility violations in both themes", async ({ page }) => {
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((value) => localStorage.setItem("horus-theme", value), theme);
    await openMap(page);
    await page.getByLabel("Role").selectOption("SOC Analyst");
    await expect(page.locator(".km-path")).toBeVisible();
    expect((await new AxeBuilder({ page }).include(".km-card").analyze()).violations.map(({ id, nodes }) => [id, nodes[0]!.html])).toEqual([]);
  }
});
