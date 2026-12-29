// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const note = { id: "if3170/uts/alpha", title: "Alpha", frontmatter: {}, body: "## Satu\n\n> [!note]- Penjelasan\n> isi\n\n> [!example]- Jawaban\n> isi", links: [], assets: {}, demos: [], warnings: [] };
let root: Root;
const settle = () => act(async () => { await new Promise((done) => setTimeout(done, 30)); });
async function open(url: string) {
  history.replaceState(null, "", url);
  document.body.innerHTML = "<div></div>";
  vi.resetModules(); // a reload: state in module variables is gone too
  const { KnowledgeApp } = await import("../src/KnowledgeApp");
  root = createRoot(document.body.firstElementChild!);
  await act(async () => root.render(<KnowledgeApp />));
  await settle();
}
function storage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value), removeItem: (key: string) => void values.delete(key) };
}
const fold = (name: string) => document.querySelector<HTMLDetailsElement>(`article details.callout-${name}`)!;
const modeSwitch = () => [...document.querySelectorAll("label")].find((label) => label.textContent === "Mode lengkap")!.querySelector("input")!;
const click = (element: HTMLElement) => act(async () => element.click());

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("localStorage", storage()); vi.stubGlobal("sessionStorage", storage());
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("scrollTo", () => {});
  vi.stubGlobal("fetch", async (url: string) => url.endsWith("manifest.json") ? Response.json(JSON.parse(readFileSync("tests/fixtures/content/manifest.json", "utf8"))) : url.includes("/notes/") ? Response.json(note) : new Response("", { status: 404 }));
});
afterEach(async () => { await act(async () => root.unmount()); vi.unstubAllGlobals(); });

it("starts in ringkas, and Mode lengkap opens the layer folds and stays on after a reload", async () => {
  const url = `/knowledge?view=note&id=${note.id}`;
  await open(url);
  expect(modeSwitch().checked).toBe(false);
  expect(fold("note").open).toBe(false);
  await click(modeSwitch());
  expect([fold("note").open, fold("example").open]).toEqual([true, false]); // an answer stays closed
  await act(async () => root.unmount());
  vi.stubGlobal("sessionStorage", storage()); // a new tab: the state of single folds must not be what keeps them open
  await open(url);
  expect(modeSwitch().checked).toBe(true);
  expect(fold("note").open).toBe(true);
  await click(modeSwitch());
  await act(async () => root.unmount());
  await open(url);
  expect(modeSwitch().checked).toBe(false);
  expect(fold("note").open).toBe(false);
});

it("opens the reading guide from the Display panel", async () => {
  await open("/knowledge");
  await click(document.querySelector<HTMLElement>(".reading-settings-panel .reading-guide-link")!);
  await settle();
  expect(document.querySelector("article h2")?.textContent).toBeTruthy();
  expect(location.search).toContain("view=guide");
});
