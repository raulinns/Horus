import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { importPackage } from "../scripts/import-package.ts";

const fixtures = path.resolve(import.meta.dirname, "../../content/packages");
const template = path.join(fixtures, "template");
const knn = path.join(fixtures, "knn");
const get = (root: string, file: string) => readFile(path.join(root, file), "utf8");
const mutateJson = async (root: string, file: string, mutate: (value: any) => void) => { const value = JSON.parse(await get(root, file)); mutate(value); return JSON.stringify(value); };

describe("package importer contract", () => {
  it("rejects missing required fields rather than coercing them into strings", async () => {
    const source = await get(template, "index.md");
    for (const field of ["language", "status", "tags", "course"]) {
      const mutated = source.replace(new RegExp(`^${field}:.*\\n`, "m"), "");
      const result = await importPackage(template, "x", "x", new Map([["index.md", mutated]]));
      expect(result.model, field).toBeNull();
      expect(result.rawFallback).toBe(mutated);
      expect(result.diagnostics[0]?.code).toBe("INVALID_CANONICAL_NOTE");
    }
  });

  it("rejects divergent graph_ref and does not silently substitute a directive graph source", async () => {
    const source = await get(template, "index.md");
    const divergent = await importPackage(template, "x", "x", new Map([["index.md", source.replace("graph_ref: graph.json", "graph_ref: another.json")]]));
    expect(divergent.model).toBeNull();
    const directive = await importPackage(template, "x", "x", new Map([["index.md", source.replace('src="graph.json"', 'src="other.json"')]]));
    expect(directive.model?.graph).toBeNull();
    expect(directive.diagnostics.some((item) => item.code === "INVALID_GRAPH")).toBe(true);
  });

  it("imports both authoritative fixtures through one boundary", async () => {
    const [a, b] = await Promise.all([importPackage(template, "a", "a"), importPackage(knn, "b", "b")]);
    expect(a.model?.id).toBe("contoh-konsep"); expect(b.model?.id).toBe("knn-classification-unit");
    expect(a.model?.graph?.outline).toEqual(["konsep-utama"]); expect(b.model?.graph?.outline).toHaveLength(5);
  });

  it("rejects an unknown schema version", async () => {
    const text = await mutateJson(template, "content-package.json", (v) => { v.schema_version = "learning-content-package/v9"; });
    const result = await importPackage(template, "x", "x", new Map([["content-package.json", text]]));
    expect(result.diagnostics[0]?.code).toBe("MALFORMED_OR_UNSUPPORTED_PACKAGE");
    expect(result.rawFallback).toBe(await get(template, "index.md"));
  });

  it("rejects a missing manifest", async () => {
    expect((await importPackage(template, "x", "x", new Map([["content-package.json", null]]))).diagnostics[0]?.code).toBe("MALFORMED_OR_UNSUPPORTED_PACKAGE");
  });

  it("rejects duplicate IDs within a namespace", async () => {
    const text = await mutateJson(template, "references.json", (v) => { v.sources.push({ ...v.sources[0] }); });
    expect((await importPackage(template, "x", "x", new Map([["references.json", text]]))).diagnostics[0]?.code).toBe("DUPLICATE_ID");
  });

  it("allows the same ID in different namespaces", async () => {
    const text = await mutateJson(template, "references.json", (v) => { v.sources[0].id = "konsep-utama"; });
    expect((await importPackage(template, "x", "x", new Map([["references.json", text]]))).model).not.toBeNull();
  });

  it("warns on unresolved source references", async () => {
    const text = await mutateJson(template, "graph.json", (v) => { v.concepts[0].source_refs = ["missing-source"]; });
    expect((await importPackage(template, "x", "x", new Map([["graph.json", text]]))).diagnostics.some((d) => d.code === "UNRESOLVED_SOURCE_REFERENCE")).toBe(true);
  });

  it("handles malformed reference records without throwing", async () => {
    const text = await mutateJson(template, "references.json", (value) => { value.sources = [null]; });
    const result = await importPackage(template, "x", "x", new Map([["references.json", text]]));
    expect(result.model).not.toBeNull();
    expect(result.diagnostics.some((item) => item.code === "INVALID_REFERENCES")).toBe(true);
  });

  it("rejects incomplete source records instead of passing them to the viewer", async () => {
    const text = await mutateJson(template, "references.json", (value) => { value.sources = [{ id: "source-example" }]; });
    const result = await importPackage(template, "x", "x", new Map([["references.json", text]]));
    expect(result.model?.sources).toEqual([]);
    expect(result.diagnostics.some((item) => item.code === "INVALID_REFERENCES")).toBe(true);
  });

  it("rejects absolute source paths from the browser model", async () => {
    const text = await mutateJson(template, "references.json", (value) => { value.sources[0].source_path = "/home/private/secret"; });
    const result = await importPackage(template, "x", "x", new Map([["references.json", text]]));
    expect(result.model?.sources).toEqual([]);
    expect(JSON.stringify(result)).not.toContain("/home/private/secret");
    expect(result.diagnostics.some((item) => item.code === "INVALID_REFERENCES")).toBe(true);
  });

  it("warns when note source references do not resolve", async () => {
    const text = (await get(template, "index.md")).replace("source_refs: [source-example]", "source_refs: [missing-source]");
    const result = await importPackage(template, "x", "x", new Map([["index.md", text]]));
    expect(result.diagnostics.some((item) => item.code === "UNRESOLVED_SOURCE_REFERENCE")).toBe(true);
  });

  it.each(["diagrams/concept-overview/diagram.json", "demos/process-trace/demo.json"])("warns when %s source references do not resolve", async (file) => {
    const text = await mutateJson(template, file, (value) => { value.source_refs = ["missing-source"]; });
    const result = await importPackage(template, "x", "x", new Map([[file, text]]));
    expect(result.diagnostics.some((item) => item.code === "UNRESOLVED_SOURCE_REFERENCE")).toBe(true);
  });

  it.each(["propositions", "chains"])("warns on unresolved %s source references", async (field) => {
    const text = await mutateJson(knn, "graph.json", (value) => { value[field][0].source_refs = ["missing-source"]; });
    const result = await importPackage(knn, "x", "x", new Map([["graph.json", text]]));
    expect(result.diagnostics.some((item) => item.code === "UNRESOLVED_SOURCE_REFERENCE")).toBe(true);
  });

  it("does not expose invalid asset IDs in diagnostics", async () => {
    const text = await mutateJson(template, "content-package.json", (value) => { value.diagrams[0].id = "/home/private/secret"; });
    const result = await importPackage(template, "x", "x", new Map([["content-package.json", text]]));
    expect(JSON.stringify(result.diagnostics)).not.toContain("/home/private/secret");
    expect(result.diagnostics.some((item) => item.code === "MISSING_OR_INVALID_DIAGRAM")).toBe(true);
  });

  it("does not echo private paths from graph references", async () => {
    const text = await mutateJson(knn, "graph.json", (value) => { value.concepts[0].prerequisites = ["/home/private/secret"]; });
    const result = await importPackage(knn, "x", "x", new Map([["graph.json", text]]));
    expect(JSON.stringify(result.diagnostics)).not.toContain("/home/private/secret");
    expect(result.model?.graph).toBeNull();
  });

  it.each(["title", "parent", "outcome"])("rejects missing concept field %s", async (field) => {
    const text = await mutateJson(knn, "graph.json", (value) => { delete value.concepts[0][field]; });
    expect((await importPackage(knn, "x", "x", new Map([["graph.json", text]]))).model?.graph).toBeNull();
  });

  it("degrades structure for a missing heading anchor", async () => {
    const text = (await get(template, "index.md")).replace("{#konsep-utama}", "");
    const result = await importPackage(template, "x", "x", new Map([["index.md", text]]));
    expect(result.diagnostics.some((d) => d.code === "MISSING_HEADING_ANCHOR")).toBe(true);
    expect(result.model?.graph).toBeNull();
  });

  it("does not resolve graph anchors from fenced code", async () => {
    const text = (await get(template, "index.md")).replace("## Konsep Utama {#konsep-utama}", "```md\n## Konsep Utama {#konsep-utama}\n```");
    const result = await importPackage(template, "x", "x", new Map([["index.md", text]]));
    expect(result.model?.graph).toBeNull();
    expect(result.diagnostics.some((item) => item.code === "MISSING_HEADING_ANCHOR")).toBe(true);
  });

  it("rejects a graph cycle", async () => {
    const text = await mutateJson(knn, "graph.json", (v) => { v.concepts[0].prerequisites = ["hyperparameter-validation"]; });
    const result = await importPackage(knn, "x", "x", new Map([["graph.json", text]]));
    expect(result.model?.graph).toBeNull(); expect(result.diagnostics.some((d) => d.code === "INVALID_GRAPH")).toBe(true);
  });

  it("rejects graph/outline divergence", async () => {
    const text = await mutateJson(knn, "graph.json", (v) => { v.outline.pop(); });
    expect((await importPackage(knn, "x", "x", new Map([["graph.json", text]]))).model?.graph).toBeNull();
  });

  it("rejects duplicate heading anchors", async () => {
    const text = (await get(template, "index.md")) + "\n## Duplicate {#konsep-utama}\n";
    const result = await importPackage(template, "x", "x", new Map([["index.md", text]]));
    expect(result.model?.graph).toBeNull();
    expect(result.diagnostics.some((item) => item.code === "DUPLICATE_HEADING_ANCHOR")).toBe(true);
  });

  it("rejects outlines that put prerequisites after dependents", async () => {
    const text = await mutateJson(knn, "graph.json", (value) => { value.outline.reverse(); });
    expect((await importPackage(knn, "x", "x", new Map([["graph.json", text]]))).model?.graph).toBeNull();
  });

  it("rejects a different ordering of equally ready concepts", async () => {
    const text = await mutateJson(knn, "graph.json", (value) => {
      for (const concept of value.concepts) { concept.parent = null; concept.prerequisites = []; }
      [value.outline[1], value.outline[2]] = [value.outline[2], value.outline[1]];
    });
    expect((await importPackage(knn, "x", "x", new Map([["graph.json", text]]))).model?.graph).toBeNull();
  });

  it("localizes a missing diagram", async () => {
    const result = await importPackage(template, "x", "x", new Map([["diagrams/concept-overview/diagram.svg", null]]));
    expect(result.model).not.toBeNull(); expect(result.diagnostics.some((d) => d.code === "MISSING_OR_INVALID_DIAGRAM")).toBe(true);
  });

  it("rejects forbidden SVG content", async () => {
    const text = (await get(template, "diagrams/concept-overview/diagram.svg")).replace("</svg>", "<script>alert(1)</script></svg>");
    const result = await importPackage(template, "x", "x", new Map([["diagrams/concept-overview/diagram.svg", text]]));
    expect(result.model?.diagrams[0]?.svg).toBeNull(); expect(result.diagnostics.some((d) => d.code === "UNSAFE_SVG")).toBe(true);
  });

  it.each(["<style>rect{fill:url(https://evil.test/x)}</style>", "<image href=\"https://evil.test/x\"/>", "<rect style=\"fill:url(https://evil.test/x)\"/>"])("rejects SVG active content %s", async (payload) => {
    const text = (await get(template, "diagrams/concept-overview/diagram.svg")).replace("</svg>", `${payload}</svg>`);
    const result = await importPackage(template, "x", "x", new Map([["diagrams/concept-overview/diagram.svg", text]]));
    expect(result.model?.diagrams[0]?.svg).toBeNull();
  });

  it.each([/ viewBox="[^"]+"/, / role="img"/, /<title[^>]*>.*?<\/title>/, /<desc[^>]*>.*?<\/desc>/])("rejects SVG missing required structure %s", async (pattern) => {
    const text = (await get(template, "diagrams/concept-overview/diagram.svg")).replace(pattern, "");
    const result = await importPackage(template, "x", "x", new Map([["diagrams/concept-overview/diagram.svg", text]]));
    expect(result.model?.diagrams[0]?.svg).toBeNull();
  });

  it.each(["nonsense", "0 0 0 100", "0 0 -1 2", "0 0 1e999 1", "1 2 3"])("rejects invalid SVG viewBox %s", async (value) => {
    const text = (await get(template, "diagrams/concept-overview/diagram.svg")).replace('viewBox="0 0 720 240"', `viewBox="${value}"`);
    const result = await importPackage(template, "x", "x", new Map([["diagrams/concept-overview/diagram.svg", text]]));
    expect(result.model?.diagrams[0]?.svg).toBeNull();
  });

  it("reports malformed review metadata without throwing", async () => {
    const text = (await get(template, "index.md")).replace(/review:\n(?:  .*\n)+/, "review: null\n");
    const result = await importPackage(template, "x", "x", new Map([["index.md", text]]));
    expect(result.model).toBeNull(); expect(result.diagnostics[0]?.code).toBe("INVALID_CANONICAL_NOTE");
  });

  it.each([
    ["external URL", "<script>fetch('https://invalid.example')</script>"],
    ["storage", "<script>localStorage.setItem('x','1')</script>"],
    ["parent DOM", "<script>parent.document.body.innerHTML='x'</script>"]
  ])("rejects demo authority: %s", async (_name, payload) => {
    const text = (await get(template, "demos/process-trace/index.html")).replace("</body>", `${payload}</body>`);
    const result = await importPackage(template, "x", "x", new Map([["demos/process-trace/index.html", text]]));
    expect(result.model?.demos[0]?.html).toBeNull(); expect(result.diagnostics.some((d) => d.code === "UNSAFE_DEMO")).toBe(true);
  });

  it("blocks dynamically constructed demo navigation even without literal URLs", async () => {
    const text = (await get(template, "demos/process-trace/index.html")).replace("</body>", "<script>location.href=['https:', '', 'probe.invalid', 'leak?x=secret'].join('/')</script></body>");
    const result = await importPackage(template, "x", "x", new Map([["demos/process-trace/index.html", text]]));
    expect(result.model?.demos[0]?.html).toBeNull();
    expect(result.diagnostics.some((item) => item.code === "UNSAFE_DEMO")).toBe(true);
  });

  it("warns on malformed directives", async () => {
    const text = (await get(template, "index.md")).replace(':::diagram{id="concept-overview"}', ':::diagram{id=concept-overview}');
    expect((await importPackage(template, "x", "x", new Map([["index.md", text]]))).diagnostics.some((d) => d.code === "MALFORMED_DIRECTIVE")).toBe(true);
  });

  it("fails closed when canonical source is unavailable", async () => {
    const result = await importPackage(template, "x", "x", new Map([["index.md", null]]));
    expect(result.model).toBeNull(); expect(result.diagnostics[0]?.code).toBe("INVALID_CANONICAL_NOTE");
  });

  it("preserves inconsistent source status and warns", async () => {
    const text = (await get(template, "index.md")).replace("status: draft", "status: published");
    const result = await importPackage(template, "x", "x", new Map([["index.md", text]]));
    expect(result.model?.status).toBe("published"); expect(result.diagnostics.some((d) => d.code === "INCONSISTENT_REVIEW_STATUS")).toBe(true);
  });

  it("rejects path traversal before reading", async () => {
    const text = await mutateJson(template, "content-package.json", (v) => { v.entry = "../../private.md"; });
    const result = await importPackage(template, "x", "x", new Map([["content-package.json", text]]));
    expect(result.model).toBeNull(); expect(result.diagnostics[0]?.message).not.toContain(fixtures);
  });
});
