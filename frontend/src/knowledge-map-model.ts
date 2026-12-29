// Pure model of the dashboard knowledge map. The data is knowledge-map.json, written by the Go build from
// Horus-Content/_knowledge-map/graph.json (learning-workflow skill). A relation joins two concepts; topic and
// course edges are derived from the relations, so every arrow carries the concept reasons behind it.

/** `outline`: the note has headings but no content yet. */
export interface KmNoteRef { id: string; title: string; outline?: boolean }
/** A job role and its target topics (`course/topic`); the prerequisites follow from the relations. */
export interface KmRole { id: string; label: string; topics: string[] }
export interface KmTopicData { id: string; label: string; phase: string | null; phaseSource: string; concepts: { id: string; label: string }[]; notes: KmNoteRef[] }
export interface KmCourseData { id: string; label: string; semester: number; domain: string; topics: KmTopicData[] }
export interface KmRelation { from: string; to: string; text: string }
export interface KnowledgeMapData { domains: { id: string; label: string }[]; courses: KmCourseData[]; relations: KmRelation[]; roles?: KmRole[] }

export type KmLevel = "course" | "topic";
export interface KmCourse { kind: "course"; id: string; label: string; code: string; name: string; semester: number; domain: string; topics: string[] }
export interface KmTopic { kind: "topic"; id: string; label: string; course: string; domain: string; semester: number; phase: string | null; phaseSource: string; concepts: string[]; notes: KmNoteRef[] }
export interface KmConcept { kind: "concept"; id: string; label: string; topic: string; course: string }
export interface KmEdge { from: string; to: string; reasons: KmRelation[] }
export interface KmModel {
  domains: Record<string, string>;
  courses: Record<string, KmCourse>;
  topics: Record<string, KmTopic>;
  concepts: Record<string, KmConcept>;
  relations: KmRelation[];
  inRel: Record<string, KmRelation[]>;
  outRel: Record<string, KmRelation[]>;
  topicEdges: KmEdge[];
  /** Course edges drawn on the map, without the arrows that close a cycle (see buildModel). */
  courseEdges: KmEdge[];
  /** Every course edge, including those that close a cycle. */
  courseEdgesAll: KmEdge[];
  rank: Record<string, number>;
}

export const DOMAIN_COLORS: Record<string, string> = {
  matematika: "#8b7cf6", pemrograman: "#4f8ef7", sistem: "#14b8a6", "data-ai": "#f2a33a",
  rekayasa: "#ec5f9e", web: "#3fbf6f", humaniora: "#a8a29e", ekstra: "#f97316",
};
export const topicOf = (concept: string) => concept.split(".")[0]!;
export const courseOf = (key: string) => key.split("/")[0]!;

function aggregate(relations: KmRelation[], key: (id: string) => string): KmEdge[] {
  const edges = new Map<string, KmEdge>();
  for (const r of relations) {
    const a = key(r.from), b = key(r.to);
    if (a === b) continue;
    const k = `${a}\u0000${b}`;
    if (!edges.has(k)) edges.set(k, { from: a, to: b, reasons: [] });
    edges.get(k)!.reasons.push(r);
  }
  return [...edges.values()];
}

export function buildModel(data: KnowledgeMapData): KmModel {
  const courses: Record<string, KmCourse> = {}, topics: Record<string, KmTopic> = {}, concepts: Record<string, KmConcept> = {};
  for (const c of data.courses) {
    const coded = /^[A-Z]{2}\d{4}\b/.test(c.label);
    courses[c.id] = { kind: "course", id: c.id, label: c.label, code: coded ? c.label.split(" ")[0]! : "", name: coded ? c.label.split(" ").slice(1).join(" ") : c.label, semester: c.semester, domain: c.domain, topics: [] };
    for (const t of c.topics) {
      const tid = `${c.id}/${t.id}`;
      topics[tid] = { kind: "topic", id: tid, label: t.label, course: c.id, domain: c.domain, semester: c.semester, phase: t.phase, phaseSource: t.phaseSource, concepts: [], notes: t.notes };
      courses[c.id]!.topics.push(tid);
      for (const k of t.concepts) {
        const kid = `${tid}.${k.id}`;
        concepts[kid] = { kind: "concept", id: kid, label: k.label, topic: tid, course: c.id };
        topics[tid]!.concepts.push(kid);
      }
    }
  }
  const relations = data.relations.filter((r) => concepts[r.from] && concepts[r.to]);
  const inRel: Record<string, KmRelation[]> = {}, outRel: Record<string, KmRelation[]> = {};
  for (const r of relations) { (inRel[r.to] ??= []).push(r); (outRel[r.from] ??= []).push(r); }
  const order = Object.values(courses).sort((a, b) => (a.semester || 99) - (b.semester || 99) || a.id.localeCompare(b.id));
  const rank = Object.fromEntries(order.map((c, i) => [c.id, i]));
  const courseEdgesAll = aggregate(relations, courseOf);
  // Courses can depend on each other through different topics, directly or through a longer cycle. The map drops
  // the arrows of a cycle that go against semester and course order (the rule of build_map.py), so it stays acyclic.
  const reaches = reachability(courseEdgesAll);
  const courseEdges = courseEdgesAll.filter((e) => rank[e.from]! < rank[e.to]! || !reaches(e.to, e.from));
  const domains = Object.fromEntries(data.domains.map((d) => [d.id, d.label]));
  return { domains, courses, topics, concepts, relations, inRel, outRel, topicEdges: aggregate(relations, topicOf), courseEdges, courseEdgesAll, rank };
}

/** Test for a path from → … → to. With `indirect`, the edge from → to itself does not count. */
function reachability(edges: { from: string; to: string }[]) {
  const adj = new Map<string, string[]>();
  for (const e of edges) (adj.get(e.from) ?? adj.set(e.from, []).get(e.from)!).push(e.to);
  return (from: string, to: string, indirect = false) => {
    const seen = new Set<string>(), stack = (adj.get(from) ?? []).filter((x) => !indirect || x !== to);
    while (stack.length) {
      const k = stack.pop()!;
      if (k === to) return true;
      if (seen.has(k)) continue;
      seen.add(k); stack.push(...(adj.get(k) ?? []));
    }
    return false;
  };
}

/** Transitive reduction of acyclic edges: drop A → C when a path A → … → C exists among the given edges. */
export function reduceEdges<T extends { from: string; to: string }>(edges: T[]): T[] {
  const reaches = reachability(edges);
  return edges.filter((e) => !reaches(e.from, e.to, true));
}

/** Concepts reachable through relations: "in" = every prerequisite, "out" = every dependent. */
export function closure(model: KmModel, start: Iterable<string>, dir: "in" | "out"): Set<string> {
  const seen = new Set<string>(), stack = [...start];
  while (stack.length) {
    const k = stack.pop()!;
    for (const r of (dir === "in" ? model.inRel[k] : model.outRel[k]) ?? []) {
      const n = dir === "in" ? r.from : r.to;
      if (!seen.has(n)) { seen.add(n); stack.push(n); }
    }
  }
  return seen;
}

/** Topics to learn for a role: its targets and every prerequisite, each after the topics it needs. */
export function learningPath(model: KmModel, targets: string[]): string[] {
  const known = targets.filter((id) => model.topics[id]);
  const needed = new Set([...known, ...[...closure(model, known.flatMap((id) => model.topics[id]!.concepts), "in")].map(topicOf)]);
  // A map file from another build could hold a cycle; `seen` keeps the walk finite then.
  const order: string[] = [], seen = new Set<string>();
  const place = new Map(Object.keys(model.topics).map((id, i) => [id, model.rank[courseOf(id)]! * 10_000 + i]));
  const byPlace = (a: string, b: string) => place.get(a)! - place.get(b)!;
  const before = new Map<string, string[]>();
  for (const e of model.topicEdges) if (needed.has(e.from) && needed.has(e.to)) (before.get(e.to) ?? before.set(e.to, []).get(e.to)!).push(e.from);
  const visit = (id: string) => {
    if (seen.has(id)) return;
    seen.add(id);
    (before.get(id) ?? []).sort(byPlace).forEach(visit);
    order.push(id);
  };
  [...needed].sort(byPlace).forEach(visit);
  return order;
}

export function wrapLabel(text: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && `${line} ${word}`.length > max) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines.length > 2 ? [lines[0]!, lines.slice(1).join(" ")] : lines;
}

export interface LayoutBox { id: string; width: number; height: number; labelHeight: number; order: number }
/**
 * Layered layout: longest-path layers, then barycenter sweeps to reduce crossings. Each slot is as wide as its
 * label, so nodes, labels and arrowheads never overlap. Returns fixed positions (node centers).
 */
export function layeredPositions(boxes: LayoutBox[], edges: { from: string; to: string }[], dir: "td" | "lr", gap = { x: 18, y: 38 }) {
  const ids = boxes.map((b) => b.id), byId = new Map(boxes.map((b) => [b.id, b]));
  const pred = new Map(ids.map((i) => [i, [] as string[]])), succ = new Map(ids.map((i) => [i, [] as string[]]));
  for (const e of edges) if (byId.has(e.from) && byId.has(e.to)) { succ.get(e.from)!.push(e.to); pred.get(e.to)!.push(e.from); }
  const level = new Map<string, number>(), visiting = new Set<string>();
  const depth = (id: string): number => {
    if (level.has(id)) return level.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const ps = pred.get(id)!;
    const d = ps.length ? 1 + Math.max(...ps.map(depth)) : 0;
    visiting.delete(id); level.set(id, d);
    return d;
  };
  ids.forEach(depth);
  const layers: string[][] = [];
  for (const id of ids) (layers[level.get(id)!] ??= []).push(id);
  for (let i = 0; i < layers.length; i++) layers[i] ??= [];
  const base = (id: string) => byId.get(id)!.order;
  layers.forEach((layer) => layer.sort((a, b) => base(a) - base(b)));
  const pos = new Map<string, number>();
  const index = (layer: string[]) => layer.forEach((id, i) => pos.set(id, i / Math.max(1, layer.length - 1)));
  layers.forEach(index);
  for (let sweep = 0; sweep < 8; sweep++) {
    const down = sweep % 2 === 0;
    for (const layer of down ? layers.slice(1) : layers.slice(0, -1).reverse()) {
      const key = new Map(layer.map((id) => { const nb = (down ? pred : succ).get(id)!; return [id, nb.length ? nb.reduce((s, x) => s + pos.get(x)!, 0) / nb.length : pos.get(id)!]; }));
      layer.sort((a, b) => key.get(a)! - key.get(b)! || base(a) - base(b));
      index(layer);
    }
  }
  const out = new Map<string, { x: number; y: number }>();
  if (dir === "td") {
    const rowHeight = Math.max(...boxes.map((b) => b.height)) + gap.y;
    layers.forEach((layer, li) => {
      const total = layer.reduce((s, id) => s + byId.get(id)!.width + gap.x, 0);
      let x = -total / 2;
      for (const id of layer) { const w = byId.get(id)!.width + gap.x; out.set(id, { x: x + w / 2, y: li * rowHeight }); x += w; }
    });
  } else {
    const colWidth = Math.max(...boxes.map((b) => b.width)) + gap.x + 50;
    layers.forEach((layer, li) => {
      const total = layer.reduce((s, id) => s + byId.get(id)!.height + gap.y, 0);
      let y = -total / 2;
      for (const id of layer) { const b = byId.get(id)!, h = b.height + gap.y; out.set(id, { x: li * colWidth, y: y + (h - b.labelHeight) / 2 }); y += h; }
    });
  }
  return out;
}
