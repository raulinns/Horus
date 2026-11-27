import { readdirSync, existsSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

// Generic checks for every demo module (content/knowledge/<folder>/demos/*.js), mounted inside the app.
const root = path.resolve(process.cwd(), "../content/knowledge");
const demos = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_") && existsSync(path.join(root, entry.name, "demos")))
  .flatMap((entry) => readdirSync(path.join(root, entry.name, "demos")).filter((file) => file.endsWith(".js")).map((file) => ({ folder: entry.name, file, id: `folder-demo-${file.replace(/\.js$/, "")}` })));

for (const demo of demos) {
  test(`${demo.folder}/${demo.file} follows the demo standard`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`/knowledge?view=folder&id=${demo.folder}&section=laboratory`);
    const host = page.locator(`#${demo.id}`);
    await expect(host).toBeVisible();
    for (const heading of ["Tujuan", "Algoritma", "Kontrol dan variabel", "Asumsi"]) await expect(host.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    const status = host.locator('[role="status"]');
    const submit = host.locator('form button[type="submit"]');
    const reset = host.locator('[data-action="reset"]');
    const alert = host.locator('[role="alert"]');
    const field = host.locator("form input[type=text], form textarea").first();
    const original = await field.inputValue();
    // normal case
    await submit.click();
    await expect(alert).toBeHidden();
    await expect(status).not.toContainText(/belum dihitung|berubah/i);
    // changed input invalidates the stale result
    await field.fill(original + "1");
    await expect(status).toContainText(/berubah/i);
    // invalid case: empty input gives an alert and no stale stepper
    await field.fill("");
    await submit.click();
    await expect(alert).toBeVisible();
    await expect(host.locator("[data-role=step]")).toBeHidden();
    // reset restores defaults and clears feedback
    await reset.click();
    await expect(field).toHaveValue(original);
    await expect(status).toContainText(/belum/i);
    await expect(alert).toBeHidden();
    // keyboard: Enter on the submit button runs the demo
    await submit.focus();
    await page.keyboard.press("Enter");
    await expect(status).not.toContainText(/belum dihitung/i);
    // optional stepper
    if (await host.locator('[data-action="next"]').count()) {
      const count = host.locator('[data-role="count"]');
      const last = await count.innerText();
      await host.locator('[data-action="prev"]').click();
      await expect(count).not.toHaveText(last);
      await host.locator('[data-action="next"]').click();
      await expect(count).toHaveText(last);
      await host.locator('[data-role="step"]').fill("0");
      await expect(count).toContainText(/^0 \//);
    }
    // optional presets recompute
    const preset = host.locator('[data-role="preset"]');
    if (await preset.count()) {
      const options = await preset.locator("option").evaluateAll((items) => items.map((item) => (item as HTMLOptionElement).value));
      await preset.selectOption(options[options.length - 1]!);
      await expect(alert).toBeHidden();
      await expect(status).not.toContainText(/belum dihitung|berubah/i);
    }
    expect(errors, "no page errors").toEqual([]);
  });
}

test("at least one demo module exists", () => { expect(demos.length).toBeGreaterThan(0); });
