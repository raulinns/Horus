import { readFile } from "node:fs/promises";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { importPackage } from "../../frontend/scripts/import-package";
import { Markdown } from "../../frontend/src/App";
import { buildReaderDocument } from "../../frontend/src/reader-document";

const authoring = process.env.LEARNING_AUTHORING_ROOT ?? "/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik";
const skill = path.join(authoring, "outputs/learning-workflow");

it.each([
  ["generic template", path.join(skill, "assets/templates/note-package")],
  ["corrected kNN", path.join(authoring, "audit-learning-workflow-2026-10-30/rewrite-forward-v2/package")],
  ["new Horus example", path.join(skill, "assets/examples/horus-materi")],
])("imports and statically renders final bytes: %s (not browser or safety acceptance)", async (name, root) => {
  const result = await importPackage(root, "skill-update", name);
  expect(result.diagnostics).toEqual([]);
  expect(result.model).not.toBeNull();
  const model = result.model!;
  const rawGraph = JSON.parse(await readFile(path.join(root, "graph.json"), "utf8"));
  expect(model.graph?.outline).toEqual(rawGraph.outline);
  const html = renderToStaticMarkup(Markdown({ model }));
  const document = new DOMParser().parseFromString(html, "text/html");
  expect(document.querySelectorAll(".graph-panel")).toHaveLength(1);
  expect(document.querySelectorAll(".outline-panel")).toHaveLength(1);
  expect(document.querySelectorAll(".concept-node")).toHaveLength(rawGraph.concepts.length);
  expect([...document.querySelectorAll(".outline-panel li a")].map((link) => link.getAttribute("href"))).toEqual(rawGraph.outline.map((identity: string) => `#${rawGraph.concepts.find((concept: { id: string }) => concept.id === identity).heading_id}`));
  for (const concept of rawGraph.concepts) expect(document.querySelectorAll(`[id="${concept.heading_id}"]`)).toHaveLength(1);
  if (name === "new Horus example") {
    const pages = buildReaderDocument(Markdown({ model }));
    expect(pages.targets.get("fondasi")).toBe("fondasi");
    expect(pages.targets.get("syarat")).toBe("syarat-dan-penerapan");
    expect(pages.targets.get("penerapan")).toBe("syarat-dan-penerapan");
    expect(pages.targets.get("konteks")).toBe("konteks");
    expect(model.graph?.chains[0]?.premises).toHaveLength(2);
    expect(document.querySelectorAll('.reasoning-chain [aria-label="and"]')).toHaveLength(1);
    expect(document.querySelector(".katex")).not.toBeNull();
    expect(document.querySelector(".callout-note")).not.toBeNull();
    expect(pages.pages.flatMap((page) => page.headings).length).toBeGreaterThan(rawGraph.outline.length);
  }
});
