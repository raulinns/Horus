export type Severity = "fatal" | "error" | "warning";

export interface Diagnostic {
  code: string;
  severity: Severity;
  scope: "package" | "note" | "graph" | "asset" | "source";
  safePath?: string;
  message: string;
  recovery: string;
}

export interface SourceRecord {
  id: string;
  type: string;
  title: string;
  authors: string[];
  year: number | null;
  url: string | null;
  source_path: string | null;
  content_hash: string | null;
  accessed_at: string;
  inspected_locations: string[];
  notes: string;
}

export interface Concept {
  id: string;
  title: string;
  group_id: string;
  parent: string | null;
  prerequisites: string[];
  heading_id: string;
  source_refs: string[];
  outcome: string;
}

export interface Proposition { id: string; text: string; concept_id: string; source_refs: string[] }
export interface Chain { id: string; premises: string[]; conclusion: string; source_refs: string[] }

export interface GraphModel {
  schema_version: "learning-graph/v1";
  entry_concept_id: string;
  groups: Array<{ id: string; title: string; source_refs?: string[] }>;
  concepts: Concept[];
  propositions: Proposition[];
  chains: Chain[];
  outline: string[];
}

export interface DiagramModel {
  id: string;
  title: string;
  caption: string;
  alt: string;
  svg: string | null;
  safe: boolean;
}

export interface DemoModel {
  id: string;
  title: string;
  summary: string;
  html: string | null;
  preferredHeight: number;
  safe: boolean;
}

export interface PackageModel {
  id: string;
  title: string;
  summary: string;
  language: string;
  status: "draft" | "reviewed" | "published";
  collection: string;
  course: string | null;
  tags: string[];
  review: { required: boolean; reviewed_by: string | null; reviewed_at: string | null };
  canonicalSource: { system: "filesystem" | "obsidian" | "git"; path: string };
  rawMarkdown: string;
  markdown: string;
  graph: GraphModel | null;
  sources: SourceRecord[];
  diagrams: DiagramModel[];
  demos: DemoModel[];
  diagnostics: Diagnostic[];
  hashes: Record<string, string>;
}

export interface FixtureRecord { key: string; label: string; model: PackageModel | null; diagnostics: Diagnostic[]; rawFallback?: string }
