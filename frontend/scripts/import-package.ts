import { createHash } from "node:crypto";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { JSDOM } from "jsdom";
import type { DemoModel, Diagnostic, DiagramModel, FixtureRecord, GraphModel, PackageModel, SourceRecord } from "../../shared/knowledge.ts";
import { maskFencedCode } from "../../shared/markdown.ts";

const SCHEMAS = {
  package: "learning-content-package/v1",
  note: "learning-note/v1",
  references: "learning-references/v1",
  graph: "learning-graph/v1",
  diagram: "learning-diagram/v1",
  demo: "interactive-demo/v1"
} as const;
const TRUSTED_DEMO_HASHES = new Set(["597c06681552a708638584280aa2f937355d697a947966ac67bf94a3e2a2650d"]);

type Json = Record<string, unknown>;
export type Overrides = Map<string, string | null>;

const diagnostic = (code: string, severity: Diagnostic["severity"], scope: Diagnostic["scope"], message: string, recovery: string, safePath?: string): Diagnostic =>
  ({ code, severity, scope, message, recovery, ...(safePath ? { safePath } : {}) });

function asObject(value: unknown, label: string): Json {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${label} must be an object`);
  return value as Json;
}
function strings(value: unknown): string[] { return Array.isArray(value) && value.every((v) => typeof v === "string") ? value : []; }
function sha256(value: string): string { return createHash("sha256").update(value).digest("hex"); }

function safeRelative(input: unknown): string {
  if (typeof input !== "string" || !input || input.includes("\0") || input.includes("\\") || /^[a-zA-Z]:/.test(input) || path.posix.isAbsolute(input) || /^[a-z]+:/i.test(input)) throw new Error("unsafe package path");
  const normalized = path.posix.normalize(input);
  if (normalized === ".." || normalized.startsWith("../")) throw new Error("package path escapes root");
  return normalized;
}

async function reader(root: string, overrides: Overrides) {
  const canonicalRoot = await realpath(root);
  return async (relative: string): Promise<string> => {
    relative = safeRelative(relative);
    if (overrides.has(relative)) {
      const overridden = overrides.get(relative) as string | null;
      if (overridden === null) throw new Error("file is unavailable");
      return overridden;
    }
    const candidate = path.join(canonicalRoot, relative);
    const resolved = await realpath(candidate);
    if (resolved !== canonicalRoot && !resolved.startsWith(canonicalRoot + path.sep)) throw new Error("package path escapes root");
    const info = await stat(resolved);
    if (!info.isFile() || info.size > 2_000_000) throw new Error("package file is not a bounded regular file");
    return readFile(resolved, "utf8");
  };
}

function json(text: string, label: string): Json { return asObject(JSON.parse(text), label); }

function frontmatter(text: string): { data: Json; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!match) throw new Error("canonical Markdown is missing YAML frontmatter");
  return { data: asObject(parseYaml(match[1]!), "frontmatter"), body: text.slice(match[0].length) };
}

function requireSchema(value: unknown, expected: string): void {
  if (value !== expected) throw new Error(`unsupported schema version: ${String(value)}`);
}

function duplicateIds(values: Array<{ id?: unknown; location: string }>): string[] {
  const seen = new Set<string>(), duplicates = new Set<string>();
  for (const item of values) if (typeof item.id === "string") seen.has(item.id) ? duplicates.add(item.id) : seen.add(item.id);
  return [...duplicates];
}

function validateGraph(raw: Json, headings: Set<string>, sourceIds: Set<string>, diagnostics: Diagnostic[]): GraphModel | null {
  try {
    requireSchema(raw.schema_version, SCHEMAS.graph);
    for (const field of ["groups", "concepts", "propositions", "chains", "outline"] as const) if (!Array.isArray(raw[field])) throw new Error(`graph.${field} must be an array`);
    const graph = raw as unknown as GraphModel;
    for (const group of graph.groups) if (!group || typeof group.title !== "string") throw new Error("invalid group fields");
    for (const concept of graph.concepts) {
      if (!concept || typeof concept.title !== "string" || typeof concept.group_id !== "string" || typeof concept.heading_id !== "string" || typeof concept.outcome !== "string" || !(concept.parent === null || typeof concept.parent === "string") || !Array.isArray(concept.prerequisites) || !concept.prerequisites.every((value) => typeof value === "string") || !Array.isArray(concept.source_refs) || !concept.source_refs.every((value) => typeof value === "string")) throw new Error("invalid concept fields");
    }
    for (const proposition of graph.propositions) if (!proposition || typeof proposition.text !== "string" || typeof proposition.concept_id !== "string" || !Array.isArray(proposition.source_refs) || !proposition.source_refs.every((value) => typeof value === "string")) throw new Error("invalid proposition fields");
    for (const chain of graph.chains) if (!chain || typeof chain.conclusion !== "string" || !Array.isArray(chain.premises) || !chain.premises.every((value) => typeof value === "string") || !Array.isArray(chain.source_refs) || !chain.source_refs.every((value) => typeof value === "string")) throw new Error("invalid chain fields");
    const conceptIds = new Set(graph.concepts.map((c) => c.id));
    const propIds = new Set(graph.propositions.map((p) => p.id));
    const groupIds = new Set(graph.groups.map((group) => group.id));
    const namespaces = [graph.groups, graph.concepts, graph.propositions, graph.chains];
    if (namespaces.some((items) => items.some((item) => typeof item.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) || new Set(items.map((item) => item.id)).size !== items.length)) throw new Error("invalid or duplicate graph ID");
    if (new Set(graph.concepts.map((concept) => concept.heading_id)).size !== graph.concepts.length) throw new Error("duplicate concept heading anchor");
    if (!conceptIds.has(graph.entry_concept_id)) throw new Error("entry concept does not resolve");
    if (graph.outline.length !== conceptIds.size || new Set(graph.outline).size !== conceptIds.size || graph.outline.some((id) => !conceptIds.has(id))) throw new Error("graph/outline divergence");
    for (const concept of graph.concepts) {
      if (!groupIds.has(concept.group_id)) throw new Error("unresolved concept group");
      if (!headings.has(concept.heading_id)) {
        diagnostics.push(diagnostic("MISSING_HEADING_ANCHOR", "error", "graph", "A graph heading anchor is missing.", "Read the canonical prose; repair the package anchor before using structure navigation.", "index.md"));
        throw new Error("graph references a missing heading");
      }
      for (const dependency of [...concept.prerequisites, ...(concept.parent ? [concept.parent] : [])]) if (!conceptIds.has(dependency)) throw new Error(`unresolved concept dependency: ${dependency}`);
      for (const dependency of [...concept.prerequisites, ...(concept.parent ? [concept.parent] : [])]) if (graph.outline.indexOf(dependency) >= graph.outline.indexOf(concept.id)) throw new Error("outline violates dependency order");
      for (const source of concept.source_refs) if (!sourceIds.has(source)) diagnostics.push(diagnostic("UNRESOLVED_SOURCE_REFERENCE", "warning", "source", "A source reference does not resolve.", "Keep the claim visible but treat its provenance as unresolved.", "graph.json"));
    }
    for (const proposition of graph.propositions) if (!conceptIds.has(proposition.concept_id)) throw new Error("unresolved proposition concept");
    for (const chain of graph.chains) {
      if (!propIds.has(chain.conclusion) || chain.premises.some((id) => !propIds.has(id))) throw new Error(`unresolved reasoning chain: ${chain.id}`);
    }
    for (const item of [...graph.groups, ...graph.propositions, ...graph.chains]) {
      if (item.source_refs !== undefined && (!Array.isArray(item.source_refs) || !item.source_refs.every((value) => typeof value === "string"))) throw new Error("invalid source references");
      for (const source of item.source_refs ?? []) if (!sourceIds.has(source)) diagnostics.push(diagnostic("UNRESOLVED_SOURCE_REFERENCE", "warning", "source", "A source reference does not resolve.", "Keep the claim visible but treat its provenance as unresolved.", "graph.json"));
    }
    const visited = new Set<string>(), active = new Set<string>();
    const visit = (id: string): void => {
      if (active.has(id)) throw new Error("graph prerequisite cycle");
      if (visited.has(id)) return;
      active.add(id);
      const concept = graph.concepts.find((c) => c.id === id)!;
      for (const dep of [...concept.prerequisites, ...(concept.parent ? [concept.parent] : [])]) visit(dep);
      active.delete(id); visited.add(id);
    };
    for (const id of conceptIds) visit(id);
    const ordered: string[] = [];
    while (ordered.length < graph.concepts.length) {
      const ready = graph.concepts.filter((concept) => !ordered.includes(concept.id) && [...concept.prerequisites, ...(concept.parent ? [concept.parent] : [])].every((id) => ordered.includes(id)));
      if (!ready.length) throw new Error("graph dependency cycle");
      ordered.push((ready.find((concept) => concept.id === graph.entry_concept_id) ?? ready[0]!).id);
    }
    if (ordered.some((id, index) => graph.outline[index] !== id)) throw new Error("outline differs from stable graph traversal");
    return graph;
  } catch {
    diagnostics.push(diagnostic("INVALID_GRAPH", "error", "graph", "Graph is malformed or has invalid references or ordering.", "Canonical Markdown remains available; repair graph.json to restore graph and outline.", "graph.json"));
    return null;
  }
}

function svgIsSafe(svg: string): boolean {
  if (/<!DOCTYPE|<!ENTITY|<\?/i.test(svg)) return false;
  const Parser = new JSDOM().window.DOMParser;
  const parsed = new Parser().parseFromString(svg, "image/svg+xml");
  const elements = new Set(["svg", "title", "desc", "defs", "marker", "path", "rect", "g", "circle", "line", "polyline", "polygon", "ellipse", "text", "tspan"]);
  const attributes = new Set(["xmlns", "viewBox", "role", "aria-labelledby", "aria-label", "id", "class", "width", "height", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry", "d", "points", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "opacity", "transform", "font-family", "font-size", "font-weight", "text-anchor", "dominant-baseline", "marker-end", "marker-start", "refX", "refY", "markerWidth", "markerHeight", "orient"]);
  if (parsed.documentElement.localName !== "svg" || parsed.querySelector("parsererror")) return false;
  const viewBox = parsed.documentElement.getAttribute("viewBox")?.trim().split(/[\s,]+/) ?? [];
  const svgNumber = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
  if (viewBox.length !== 4 || viewBox.some((value) => !svgNumber.test(value) || !Number.isFinite(Number(value))) || Number(viewBox[2]) <= 0 || Number(viewBox[3]) <= 0 || parsed.documentElement.getAttribute("role") !== "img" || !parsed.querySelector("svg > title")?.textContent?.trim() || !parsed.querySelector("svg > desc")?.textContent?.trim()) return false;
  return [...parsed.querySelectorAll("*")].every((element) => element.namespaceURI === "http://www.w3.org/2000/svg" && elements.has(element.localName) && [...element.attributes].every((attribute) => attributes.has(attribute.name) && (attribute.name === "xmlns" ? attribute.value === "http://www.w3.org/2000/svg" : !/(?:https?:|javascript:|data:|@import|\\|\/\*)/i.test(attribute.value) && (!/url\s*\(/i.test(attribute.value) || /^url\(#[a-zA-Z0-9_-]+\)$/.test(attribute.value)))));
}

function demoIsSafe(html: string): boolean {
  return !/(?:https?:)?\/\//i.test(html) && !/\b(?:localStorage|sessionStorage|indexedDB|document\.cookie|parent\.document|top\.)\b/.test(html);
}

export async function importPackage(root: string, key: string, label: string, overrides: Overrides = new Map()): Promise<FixtureRecord> {
  const diagnostics: Diagnostic[] = [];
  let read: Awaited<ReturnType<typeof reader>>;
  try { read = await reader(root, overrides); }
  catch { return { key, label, model: null, diagnostics: [diagnostic("INVALID_PACKAGE_ROOT", "fatal", "package", "Package directory is unavailable.", "Select a readable package directory.")] }; }
  let manifest: Json, manifestText: string;
  try {
    manifestText = await read("content-package.json");
    manifest = json(manifestText, "manifest");
  } catch (error) {
    return { key, label, model: null, diagnostics: [diagnostic("MALFORMED_OR_UNSUPPORTED_PACKAGE", "fatal", "package", "Manifest is missing, malformed, or uses an unsupported version.", "Use a learning-content-package/v1 manifest.", "content-package.json")] };
  }
  if (manifest.schema_version !== SCHEMAS.package) {
    let rawFallback: string | undefined;
    try { rawFallback = await read("index.md"); } catch { rawFallback = undefined; }
    return { key, label, model: null, ...(rawFallback === undefined ? {} : { rawFallback }), diagnostics: [diagnostic("MALFORMED_OR_UNSUPPORTED_PACKAGE", "fatal", "package", "Manifest uses an unsupported version.", "View the unparsed fixed-name source if available, or use a supported package.", "content-package.json")] };
  }
  let entryText: string, fm: Json, markdown: string;
  let rawFallback: string | undefined;
  try {
    const entry = safeRelative(manifest.entry);
    entryText = await read(entry);
    rawFallback = entryText;
    ({ data: fm, body: markdown } = frontmatter(entryText));
    requireSchema(fm.schema_version, SCHEMAS.note);
    if (manifest.id !== fm.id) throw new Error("manifest and note IDs differ");
    for (const field of ["id", "title", "summary", "language", "collection", "graph_ref", "created_at", "updated_at"]) if (typeof fm[field] !== "string" || !(fm[field] as string).trim()) throw new Error(`invalid note field: ${field}`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.id as string) || !["draft", "reviewed", "published"].includes(fm.status as string) || !(fm.course === null || typeof fm.course === "string")) throw new Error("invalid note identity/status/course");
    for (const field of ["tags", "aliases", "prerequisites", "concept_ids", "related_notes", "source_refs", "diagram_refs", "demo_refs", "media_refs"]) if (!Array.isArray(fm[field]) || !(fm[field] as unknown[]).every((value) => typeof value === "string")) throw new Error(`invalid note array: ${field}`);
    for (const field of ["diagrams", "demos", "media"]) if (!Array.isArray(manifest[field])) throw new Error(`missing manifest array: ${field}`);
    if (safeRelative(fm.graph_ref) !== safeRelative(manifest.graph)) throw new Error("graph_ref differs from manifest graph");
    const review = asObject(fm.review, "review");
    if (typeof review.required !== "boolean" || !(review.reviewed_by === null || typeof review.reviewed_by === "string") || !(review.reviewed_at === null || typeof review.reviewed_at === "string")) throw new Error("invalid review fields");
    const canonical = asObject(fm.canonical_source, "canonical_source");
    if (!["filesystem", "obsidian", "git"].includes(canonical.system as string)) throw new Error("invalid canonical source system");
    safeRelative(canonical.path);
  } catch (error) {
    return { key, label, model: null, ...(rawFallback === undefined ? {} : { rawFallback }), diagnostics: [diagnostic("INVALID_CANONICAL_NOTE", "fatal", "note", "Canonical note is unavailable or malformed.", "Read the unparsed source when available; repair the canonical note before enhanced rendering.")] };
  }
  const hashes: Record<string, string> = { "content-package.json": sha256(manifestText), [String(manifest.entry)]: sha256(entryText) };
  let sources: SourceRecord[] = [];
  try {
    const sourcePath = safeRelative(manifest.references);
    const sourceText = await read(sourcePath); hashes[sourcePath] = sha256(sourceText);
    const refs = json(sourceText, "references"); requireSchema(refs.schema_version, SCHEMAS.references);
    if (!Array.isArray(refs.sources) || refs.sources.some((source) => !source || typeof source !== "object" || Array.isArray(source) || typeof source.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(source.id) || typeof source.type !== "string" || typeof source.title !== "string" || !Array.isArray(source.authors) || !source.authors.every((value: unknown) => typeof value === "string") || !(source.year === null || typeof source.year === "number") || !(source.url === null || typeof source.url === "string") || !(source.source_path === null || typeof source.source_path === "string") || !(source.content_hash === null || typeof source.content_hash === "string") || typeof source.accessed_at !== "string" || !Array.isArray(source.inspected_locations) || !source.inspected_locations.every((value: unknown) => typeof value === "string") || typeof source.notes !== "string")) throw new Error("references.sources contains an invalid record");
    for (const source of refs.sources) if (source.source_path !== null) safeRelative(source.source_path);
    sources = refs.sources as SourceRecord[];
  } catch { diagnostics.push(diagnostic("INVALID_REFERENCES", "warning", "source", "References are unavailable or invalid.", "Read the note, but treat provenance as incomplete.")); }
  const sourceIds = new Set(sources.map((source) => source.id));
  const checkSourceRefs = (value: unknown): void => {
    if (!Array.isArray(value) || !value.every((source) => typeof source === "string")) {
      diagnostics.push(diagnostic("INVALID_SOURCE_REFERENCES", "warning", "source", "Source references are missing or malformed.", "Repair source references in the package."));
    } else if (value.some((source) => !sourceIds.has(source))) {
      diagnostics.push(diagnostic("UNRESOLVED_SOURCE_REFERENCE", "warning", "source", "A source reference does not resolve.", "Keep the content visible but treat its provenance as unresolved."));
    }
  };
  checkSourceRefs(fm.source_refs);
  const structuralMarkdown = maskFencedCode(markdown);
  const anchors = [...structuralMarkdown.matchAll(/^#{1,6}\s+.*?\{#([a-z0-9]+(?:-[a-z0-9]+)*)\}\s*$/gm)].map((match) => match[1]!);
  const headings = new Set(anchors);
  if (headings.size !== anchors.length) diagnostics.push(diagnostic("DUPLICATE_HEADING_ANCHOR", "error", "graph", "Heading anchors must be unique.", "Repair duplicate anchors before using structure navigation.", "index.md"));
  const directiveLines = structuralMarkdown.match(/^:::[^\n]*$/gm) ?? [];
  const validDirective = /^:::(?:diagram|demo)\{id="[a-z0-9]+(?:-[a-z0-9]+)*"\}$|^:::(?:knowledge-graph|learning-outline)\{src="[^"]+"\}$|^:::$|^:::(?:note|important|warning)$/;
  if (directiveLines.some((line) => !validDirective.test(line))) diagnostics.push(diagnostic("MALFORMED_DIRECTIVE", "warning", "note", "A Markdown directive is malformed or unsupported.", "Render the directive as escaped source until the package is repaired.", "index.md"));
  let graph: GraphModel | null = null;
  try {
    for (const match of maskFencedCode(markdown).matchAll(/^:::(?:knowledge-graph|learning-outline)\{src="([^"]+)"\}/gm)) if (safeRelative(match[1]) !== safeRelative(manifest.graph)) throw new Error("directive graph source differs from manifest");
    const graphPath = safeRelative(manifest.graph); const graphText = await read(graphPath); hashes[graphPath] = sha256(graphText);
    graph = validateGraph(json(graphText, "graph"), headings, new Set(sources.map((s) => s.id)), diagnostics);
    if (headings.size !== anchors.length) graph = null;
  } catch { diagnostics.push(diagnostic("INVALID_GRAPH", "error", "graph", "Graph is unavailable or invalid.", "Canonical Markdown remains available.")); }
  const diagrams: DiagramModel[] = [];
  for (const item of Array.isArray(manifest.diagrams) ? manifest.diagrams as Json[] : []) {
    try {
      if (typeof item.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) throw new Error("invalid diagram ID");
      const manifestPath = safeRelative(item.manifest); const manifestText = await read(manifestPath); const asset = json(manifestText, "diagram"); requireSchema(asset.schema_version, SCHEMAS.diagram);
      checkSourceRefs(asset.source_refs);
      if (asset.id !== item.id) throw new Error("diagram ID mismatch");
      const filePath = path.posix.join(path.posix.dirname(manifestPath), safeRelative(asset.file)); const svg = await read(filePath); const safe = svgIsSafe(svg);
      if (!safe) diagnostics.push(diagnostic("UNSAFE_SVG", "error", "asset", `Diagram '${String(item.id)}' contains forbidden content.`, "Use the accessible caption until the SVG is repaired.", filePath));
      diagrams.push({ id: String(item.id), title: String(asset.title), caption: String(asset.caption), alt: String(asset.alt), svg: safe ? svg : null, safe });
    } catch { diagnostics.push(diagnostic("MISSING_OR_INVALID_DIAGRAM", "error", "asset", "Diagram is unavailable or invalid.", "Use the note text and diagram metadata fallback.")); }
  }
  const demos: DemoModel[] = [];
  for (const item of Array.isArray(manifest.demos) ? manifest.demos as Json[] : []) {
    try {
      if (typeof item.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) throw new Error("invalid demo ID");
      const manifestPath = safeRelative(item.manifest); const manifestText = await read(manifestPath); const asset = json(manifestText, "demo"); requireSchema(asset.schema_version, SCHEMAS.demo);
      checkSourceRefs(asset.source_refs);
      if (asset.id !== item.id || asset.network_required !== false || asset.storage_required !== false) throw new Error("demo contract violation");
      const filePath = path.posix.join(path.posix.dirname(manifestPath), safeRelative(asset.entry)); const html = await read(filePath); const safe = demoIsSafe(html) && TRUSTED_DEMO_HASHES.has(sha256(html));
      if (!safe) diagnostics.push(diagnostic("UNSAFE_DEMO", "error", "asset", "Demo is not an approved fixture or requests forbidden authority.", "Read the demo summary; do not execute this asset.", filePath));
      demos.push({ id: String(item.id), title: String(asset.title), summary: String(asset.summary), html: safe ? html : null, preferredHeight: Number(asset.preferred_height) || 520, safe });
    } catch { diagnostics.push(diagnostic("MISSING_OR_INVALID_DEMO", "error", "asset", "Demo is unavailable or invalid.", "Use the note text and demo metadata fallback.")); }
  }
  const namespaces = [sources, graph?.groups ?? [], graph?.concepts ?? [], graph?.propositions ?? [], graph?.chains ?? [], diagrams, demos];
  const duplicates = namespaces.flatMap((items) => duplicateIds(items.map((item) => ({ id: item.id, location: "" }))));
  if (duplicates.length) return { key, label, model: null, diagnostics: [diagnostic("DUPLICATE_ID", "fatal", "package", "Duplicate IDs within a namespace.", "Rename duplicate IDs in the authoring package before importing.")] };
  const status = fm.status as PackageModel["status"];
  const review = asObject(fm.review, "review") as unknown as PackageModel["review"];
  if ((status === "reviewed" || status === "published") && (!review.reviewed_by || !review.reviewed_at)) diagnostics.push(diagnostic("INCONSISTENT_REVIEW_STATUS", "warning", "note", `Status '${status}' lacks complete review metadata.`, "Display the source status unchanged and request human review.", "index.md"));
  const canonical = asObject(fm.canonical_source, "canonical_source") as unknown as PackageModel["canonicalSource"];
  const model: PackageModel = {
    id: String(fm.id), title: String(fm.title), summary: String(fm.summary), language: String(fm.language), status,
    collection: String(fm.collection), course: fm.course === null ? null : String(fm.course), tags: strings(fm.tags), review,
    canonicalSource: canonical, rawMarkdown: entryText, markdown, graph, sources, diagrams, demos, diagnostics, hashes
  };
  return { key, label, model, diagnostics };
}
