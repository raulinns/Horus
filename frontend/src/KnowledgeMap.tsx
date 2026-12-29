import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import ForceGraph from "force-graph";
import { ArrowsIn, ArrowsOut, GearSix, X } from "@phosphor-icons/react";
import { Button, Disclosure, Switch, TextInput } from "./design-system";
import { buildModel, closure, courseOf, DOMAIN_COLORS, layeredPositions, learningPath, reduceEdges, topicOf, wrapLabel, type KmCourse, type KmEdge, type KmLevel, type KmModel, type KmTopic, type KnowledgeMapData } from "./knowledge-map-model";
import "./knowledge-map.css";

type Ref = KmCourse | KmTopic;
interface GNode { id: string; ref: Ref; ghost: boolean; deg: number; lines: string[]; group: string; x?: number; y?: number; vx?: number; vy?: number; fx?: number; fy?: number }
interface GLink { source: string | GNode; target: string | GNode; reasons: KmEdge["reasons"] }
type ColorBy = "domain" | "semester" | "exam" | "course";
type Layout = "layered" | "free";

// Graph settings, kept per device like the Horus reading settings.
interface Settings {
  colorBy: ColorBy; backgrounds: boolean; arrows: boolean; textFade: number; nodeSize: number; linkWidth: number;
  direct: boolean; orphans: boolean; external: boolean; withNotes: boolean; layout: Record<KmLevel, Layout>;
  center: number; repel: number; linkForce: number; linkDistance: number;
}
const DEFAULTS: Settings = {
  colorBy: "domain", backgrounds: true, arrows: true, textFade: 5, nodeSize: 1, linkWidth: 1,
  direct: true, orphans: true, external: true, withNotes: false, layout: { course: "layered", topic: "free" },
  center: 0.03, repel: 60, linkForce: 0.3, linkDistance: 30,
};
const SETTINGS_KEY = "horus-knowledge-map";
function loadSettings(): Settings {
  try { const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "{}") as Partial<Settings>; return { ...DEFAULTS, ...saved, layout: { ...DEFAULTS.layout, ...saved.layout } }; } catch { return DEFAULTS; }
}

const EXAM_LABEL: Record<string, string> = { UTS: "UTS", UAS: "UAS", null: "No exam" };
const EXAM_COLORS: Record<string, string> = { UTS: "#4f8ef7", UAS: "#f2a33a", null: "#a8a29e" };
const SEMESTER_COLORS = ["#f97316", "#a8a29e", "#8b7cf6", "#4f8ef7", "#14b8a6", "#3fbf6f", "#f2a33a", "#ec5f9e", "#e05252"];
const endId = (end: string | GNode) => typeof end === "string" ? end : end.id;
const courseName = (c: KmCourse) => c.code ? `${c.code} ${c.name}` : c.name;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Label size in graph units: labels scale with zoom, as in Obsidian, and stay readable once the map is fitted. */
const labelSize = (level: KmLevel, count: number) => level === "course" ? 6 : count <= 60 ? 4.6 : 3.2;

function groupOf(ref: Ref, colorBy: ColorBy, model: KmModel): { key: string; label: string } {
  const course = ref.kind === "course" ? ref : model.courses[ref.course]!;
  if (colorBy === "semester") return { key: `s${course.semester}`, label: course.semester ? `Semester ${course.semester}` : "Extracurricular" };
  if (colorBy === "exam" && ref.kind === "topic") return { key: `e${ref.phase}`, label: EXAM_LABEL[String(ref.phase)]! };
  if (colorBy === "course") return { key: `c${course.id}`, label: courseName(course) };
  return { key: `d${course.domain}`, label: model.domains[course.domain] ?? course.domain };
}
function groupColor(key: string, model: KmModel): string {
  if (key.startsWith("d")) return DOMAIN_COLORS[key.slice(1)] ?? "#888";
  if (key.startsWith("s")) return SEMESTER_COLORS[Number(key.slice(1))] ?? "#888";
  if (key.startsWith("e")) return EXAM_COLORS[key.slice(1)] ?? "#888";
  const index = model.rank[key.slice(1)] ?? 0;
  return `hsl(${(index * 137.5) % 360} 58% 56%)`;
}

export default function KnowledgeMap({ data, theme, noteHref }: { data: KnowledgeMapData; theme: string; noteHref: (id: string) => string }) {
  const model = useMemo(() => buildModel(data), [data]);
  const [settings, setSettingsState] = useState<Settings>(loadSettings);
  const setSettings = (patch: Partial<Settings>) => setSettingsState((current) => { const next = { ...current, ...patch }; try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ } return next; });
  const [level, setLevel] = useState<KmLevel>("course");
  const [course, setCourse] = useState("");
  const [roleId, setRoleId] = useState("");
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [marked, setMarked] = useState<{ ids: Set<string>; label: string } | null>(null);
  const [panel, setPanel] = useState<"settings" | null>(null);
  const [full, setFull] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null), canvasRef = useRef<HTMLDivElement>(null);
  const graph = useRef<ForceGraph<GNode, GLink> | null>(null);
  const role = data.roles?.find((item) => item.id === roleId);
  const path = useMemo(() => role && learningPath(model, role.topics), [model, role]);
  const live = useRef({ hover: null as string | null, selected: null as string | null, marked: null as Set<string> | null, level, layout: "layered" as Layout, settings, dark: false, colors: {} as Record<string, string>, nodes: [] as GNode[], neighbors: new Map<string, Set<string>>(), anchors: new Map<string, [number, number]>() });
  const layout = path ? "layered" : settings.layout[level]; // a learning path reads from top to bottom
  live.current.settings = settings; live.current.layout = layout;
  const needFit = useRef(false), fitRef = useRef<(ms?: number) => void>(() => {});

  const graphData = useMemo(() => buildGraph(model, { level, course, path, query, hidden, settings }), [model, level, course, path, query, hidden, settings.direct, settings.orphans, settings.external, settings.withNotes, settings.colorBy]);
  const groups = useMemo(() => {
    const seen = new Map<string, { key: string; label: string; count: number }>();
    for (const n of buildGraph(model, { level, course, path, query: "", hidden: new Set(), settings }).nodes) {
      const g = groupOf(n.ref, settings.colorBy, model);
      seen.set(g.key, { ...g, count: (seen.get(g.key)?.count ?? 0) + 1 });
    }
    return [...seen.values()];
  }, [model, level, course, path, settings.colorBy, settings.external, settings.withNotes, settings.direct, settings.orphans]);

  // Create the canvas once; the accessors read the latest state through `live`.
  useEffect(() => {
    const el = canvasRef.current!;
    const g = new ForceGraph<GNode, GLink>(el);
    graph.current = g;
    const radius = (n: GNode) => ((live.current.level === "course" ? 3 : 2) + Math.sqrt(n.deg) * 0.4) * live.current.settings.nodeSize;
    const focusOf = () => { const s = live.current; return s.hover ?? (s.selected && s.nodes.some((n) => n.id === s.selected) ? s.selected : null); };
    const lit = (id: string) => {
      const s = live.current;
      if (s.marked) return s.marked.has(id);
      const f = focusOf();
      return !f || id === f || !!s.neighbors.get(f)?.has(id);
    };
    const linkLit = (l: GLink) => {
      const s = live.current, a = endId(l.source), b = endId(l.target);
      if (s.marked) return s.marked.has(a) && s.marked.has(b);
      const f = focusOf();
      return !!f && (a === f || b === f);
    };
    const dimmed = () => !!(live.current.marked || focusOf());
    g.nodeId("id").nodeRelSize(1).nodeVal((n) => radius(n) ** 2).nodeLabel(() => "")
      .linkColor((l) => linkLit(l) ? live.current.colors.action! : dimmed() ? live.current.colors.faint! : live.current.colors.edge!)
      .linkWidth((l) => (linkLit(l) ? 1.2 : 0.5) * live.current.settings.linkWidth)
      .linkDirectionalArrowLength(() => live.current.settings.arrows ? (live.current.level === "course" ? 3.5 : 2.4) : 0)
      .linkDirectionalArrowRelPos(1)
      .linkDirectionalArrowColor((l) => linkLit(l) ? live.current.colors.action! : live.current.colors.edge!)
      .linkCurvature(0.06)
      .linkDirectionalParticles((l) => linkLit(l) ? 2 : 0).linkDirectionalParticleWidth(1.6).linkDirectionalParticleSpeed(0.005)
      .linkDirectionalParticleColor(() => live.current.colors.action!)
      .onRenderFramePre((ctx) => {
        // Group backgrounds: a soft radial wash behind each colour group, like the reference graph view.
        const s = live.current;
        // In the layered layout a group spreads over many layers, so its wash would only blur the map.
        if (!s.settings.backgrounds || s.layout !== "free") return;
        const byGroup = new Map<string, GNode[]>();
        for (const n of s.nodes) if (n.x !== undefined && !n.ghost) (byGroup.get(n.group) ?? byGroup.set(n.group, []).get(n.group)!).push(n);
        for (const [key, ns] of byGroup) {
          if (ns.length < 2) continue;
          const cx = ns.reduce((a, n) => a + n.x!, 0) / ns.length, cy = ns.reduce((a, n) => a + n.y!, 0) / ns.length;
          const spread = Math.sqrt(ns.reduce((a, n) => a + (n.x! - cx) ** 2 + (n.y! - cy) ** 2, 0) / ns.length);
          const r = Math.min(spread * 1.6 + 30, 900);
          const color = groupColor(key, model);
          const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          gradient.addColorStop(0, withAlpha(color, s.dark ? 0.2 : 0.12));
          gradient.addColorStop(1, withAlpha(color, 0));
          ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.fill();
        }
      })
      .nodeCanvasObjectMode(() => "replace")
      .nodeCanvasObject((n, ctx, scale) => {
        const s = live.current, r = radius(n), on = lit(n.id), size = labelSize(s.level, s.nodes.length);
        const color = groupColor(n.group, model);
        ctx.globalAlpha = n.ghost ? (on ? 0.45 : 0.08) : on ? 1 : 0.15;
        ctx.beginPath(); ctx.arc(n.x!, n.y!, r, 0, 2 * Math.PI); ctx.fillStyle = color; ctx.fill();
        if (n.id === s.selected) { ctx.lineWidth = 0.8; ctx.strokeStyle = s.colors.text!; ctx.beginPath(); ctx.arc(n.x!, n.y!, r + 1.8, 0, 2 * Math.PI); ctx.stroke(); }
        const hot = n.id === s.hover || n.id === s.selected;
        const px = size * scale;
        const fade = s.level === "course" || s.nodes.length <= 60 || hot ? 1 : Math.max(0, Math.min(1, (px - s.settings.textFade) / 2));
        if (fade > 0) {
          ctx.globalAlpha *= fade;
          ctx.textAlign = "center"; ctx.textBaseline = "top";
          let y = n.y! + r + size * 0.4;
          n.lines.forEach((line, i) => {
            const code = s.level === "course" && i === 0 && n.ref.kind === "course" && !!n.ref.code;
            ctx.font = `${code || hot ? 600 : 400} ${size}px Inter, system-ui, sans-serif`;
            ctx.lineWidth = size * 0.4; ctx.strokeStyle = s.colors.surface!; ctx.strokeText(line, n.x!, y);
            ctx.fillStyle = hot || code ? s.colors.text! : s.colors.secondary!; ctx.fillText(line, n.x!, y);
            y += size * 1.2;
          });
        }
        ctx.globalAlpha = 1;
      })
      .nodePointerAreaPaint((n, color, ctx) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(n.x!, n.y!, radius(n) + 3, 0, 2 * Math.PI); ctx.fill(); })
      .onNodeHover((n) => { live.current.hover = n?.id ?? null; el.style.cursor = n ? "pointer" : ""; })
      .onNodeClick((n) => { setSelected(n.id); setPanel(null); })
      .onBackgroundClick(() => { if (!live.current.marked) setSelected(null); })
      .autoPauseRedraw(false).minZoom(0.1).maxZoom(16).cooldownTicks(260);
    // Node and label blocks repel each other, so arrows keep room in the free layout.
    let nodes: GNode[] = [];
    g.d3Force("collide", Object.assign((alpha: number) => {
      const size = labelSize(live.current.level, nodes.length), k = Math.min(1, alpha * 2.5) * 0.6;
      const labels = live.current.level === "course" || nodes.length <= 60;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]!, b = nodes[j]!;
        if (!labels) { // large graph: labels are hidden at overview zoom, so only the dots keep apart
          const dx = b.x! - a.x!, dy = b.y! - a.y!, d = Math.hypot(dx, dy) || 1, min = 6 * live.current.settings.nodeSize;
          if (d < min) { const push = ((min - d) / d) * k; a.vx! -= dx * push; a.vy! -= dy * push; b.vx! += dx * push; b.vy! += dy * push; }
          continue;
        }
        const ox = (Math.max(...a.lines.map((l) => l.length)) + Math.max(...b.lines.map((l) => l.length))) * size * 0.28 + 4 - Math.abs(b.x! - a.x!);
        const oy = (a.lines.length + b.lines.length) * size * 0.6 + 8 - Math.abs(b.y! - a.y!);
        if (ox > 0 && oy > 0) {
          if (ox < oy) { const d = (b.x! >= a.x! ? 1 : -1) * ox * k; a.vx! -= d; b.vx! += d; } else { const d = (b.y! >= a.y! ? 1 : -1) * oy * k; a.vy! -= d; b.vy! += d; }
        }
      }
    }, { initialize: (ns: GNode[]) => { nodes = ns; } }));
    // Center force: pulls every node toward the origin, scaled by the setting.
    g.d3Force("gravity", Object.assign((alpha: number) => {
      const k = live.current.settings.center * alpha;
      for (const n of nodes) { n.vx! -= n.x! * k; n.vy! -= n.y! * k; }
      // Group force: each colour group has an anchor on a circle, so groups gather as separate clusters.
      const kg = 0.06 * alpha, anchors = live.current.anchors;
      for (const n of nodes) { const a = anchors.get(n.group); if (a) { n.vx! += (a[0] - n.x!) * kg; n.vy! += (a[1] - n.y!) * kg; } }
    }, { initialize: () => {} }));
    // A zoom or pan by the user cancels the automatic fit that waits for the layout to settle.
    const keepView = () => { needFit.current = false; };
    el.addEventListener("wheel", keepView, { passive: true }); el.addEventListener("pointerdown", keepView);
    // Fit once the simulation settles after new data.
    g.onEngineStop(() => { if (needFit.current) { needFit.current = false; fitRef.current(); } });
    // Fit again whenever the canvas changes size: on first load the card gets its final width after the graph starts.
    let resizeTimer = 0;
    const resize = new ResizeObserver(() => {
      g.width(el.clientWidth).height(el.clientHeight);
      window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(() => fitRef.current(0), 80);
    });
    resize.observe(el);
    return () => { el.removeEventListener("wheel", keepView); el.removeEventListener("pointerdown", keepView); resize.disconnect(); window.clearTimeout(resizeTimer); g._destructor(); graph.current = null; };
  }, []);

  useEffect(() => {
    const css = getComputedStyle(cardRef.current!);
    const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    live.current.dark = theme === "dark";
    live.current.colors = { text: v("--horus-text", "#18212f"), secondary: v("--horus-text-secondary", "#526174"), edge: v("--horus-border-strong", "#bcc7d4"), faint: v("--horus-border", "#dce2e9"), action: v("--horus-action", "#1d5c9b"), surface: v("--horus-surface", "#fff") };
  }, [theme, full]);
  useEffect(() => { live.current.selected = selected; live.current.marked = marked?.ids ?? null; }, [selected, marked]);

  // Forces follow the settings without rebuilding the graph.
  useEffect(() => {
    const g = graph.current; if (!g) return;
    // Repulsion fades with distance, so far groups do not push each other off the canvas.
    g.d3Force("charge")?.strength?.(-settings.repel * (level === "course" ? 2.5 : 1))?.distanceMax?.(level === "course" ? 600 : 220);
    g.d3Force("link")?.distance?.(settings.linkDistance * (level === "course" ? 1.8 : 1))?.strength?.(settings.linkForce);
    if (layout === "free") g.d3ReheatSimulation();
  }, [settings.repel, settings.linkForce, settings.linkDistance, settings.center, level, layout]);

  // New data or layout: fixed positions for the layered layout, free ones for the force layout.
  useEffect(() => {
    const g = graph.current; if (!g) return;
    live.current.level = level; live.current.nodes = graphData.nodes;
    live.current.neighbors = new Map();
    for (const l of graphData.links) {
      const a = endId(l.source), b = endId(l.target);
      (live.current.neighbors.get(a) ?? live.current.neighbors.set(a, new Set()).get(a)!).add(b);
      (live.current.neighbors.get(b) ?? live.current.neighbors.set(b, new Set()).get(b)!).add(a);
    }
    const counts = new Map<string, number>();
    for (const n of graphData.nodes) counts.set(n.group, (counts.get(n.group) ?? 0) + 1);
    const keys = [...counts.keys()].sort(), ring = keys.length > 1 ? 40 + Math.sqrt(graphData.nodes.length) * 14 : 0;
    live.current.anchors = new Map(keys.map((key, i) => { const t = (2 * Math.PI * i) / keys.length - Math.PI / 2; return [key, [Math.cos(t) * ring, Math.sin(t) * ring]]; }));
    if (layout === "free") for (const n of graphData.nodes) if (n.x === undefined) { const a = live.current.anchors.get(n.group)!; n.x = a[0] + (Math.random() - 0.5) * 20; n.y = a[1] + (Math.random() - 0.5) * 20; }
    const size = labelSize(level, graphData.nodes.length);
    if (layout === "layered") {
      const boxes = graphData.nodes.map((n, order) => {
        const labelHeight = n.lines.length * size * 1.2;
        return { id: n.id, width: Math.max(...n.lines.map((l) => l.length)) * size * 0.56, height: 8 + labelHeight, labelHeight, order };
      });
      const pos = layeredPositions(boxes, graphData.links.map((l) => ({ from: endId(l.source), to: endId(l.target) })), level === "course" || path ? "td" : "lr", { x: 14, y: 30 });
      for (const n of graphData.nodes) { const p = pos.get(n.id)!; n.fx = n.x = p.x; n.fy = n.y = p.y; }
    } else for (const n of graphData.nodes) { delete n.fx; delete n.fy; }
    g.graphData(graphData);
    g.d3ReheatSimulation();
    needFit.current = layout === "free"; // layered positions are fixed, so only the free layout needs a fit at the end
    if (layout === "layered") { const timer = window.setTimeout(() => fit(), 120); return () => window.clearTimeout(timer); }
    const early = window.setTimeout(() => { if (needFit.current) fit(500); }, 900); // a first fit while the layout settles
    return () => window.clearTimeout(early);
  }, [graphData, layout]);

  useEffect(() => { const t = window.setTimeout(() => fit(300), 60); return () => window.clearTimeout(t); }, [full, !!selected || !!path && !panel]);
  useEffect(() => { if (!full) return; const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); }; window.addEventListener("keydown", esc); return () => window.removeEventListener("keydown", esc); }, [full]);

  function fit(ms = 600) {
    const g = graph.current, el = canvasRef.current; if (!g || !el || !graphData.nodes.length) return;
    const size = labelSize(level, graphData.nodes.length);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const n of graphData.nodes) {
      if (n.x === undefined || n.y === undefined) continue;
      const hw = Math.max(...n.lines.map((l) => l.length)) * size * 0.28 + 6;
      x0 = Math.min(x0, n.x - hw); x1 = Math.max(x1, n.x + hw); y0 = Math.min(y0, n.y - 8); y1 = Math.max(y1, n.y + 8 + n.lines.length * size * 1.2);
    }
    if (!Number.isFinite(x0)) return;
    // The detail panel covers the right side, or the bottom on a narrow screen: keep the map out of it.
    const detail = cardRef.current?.querySelector<HTMLElement>(".km-detail"), below = !!detail && detail.offsetWidth > el.clientWidth * 0.75;
    const side = detail && !below ? Math.min(360, el.clientWidth * 0.5) : 0, bottom = detail && below ? detail.offsetHeight + 12 : 0;
    const w = el.clientWidth - side - 48, h = el.clientHeight - bottom - 96;
    const z = Math.min(4, w / Math.max(1, x1 - x0), h / Math.max(1, y1 - y0));
    g.zoom(z, ms); g.centerAt((x0 + x1) / 2 + side / 2 / z, (y0 + y1) / 2 + (bottom / 2 - 12) / z, ms);
  }
  fitRef.current = fit;
  function open(id: string) {
    if (model.concepts[id]) id = topicOf(id);
    if (path && !path.includes(id)) setRoleId(""); // the map of the role does not hold this topic
    if (model.topics[id]) {
      if (level !== "topic") setLevel("topic");
      if (course && model.topics[id]!.course !== course && !graphData.nodes.some((n) => n.id === id)) setCourse(model.topics[id]!.course);
    } else if (level !== "course") setLevel("course");
    setQuery(""); setMarked(null); setSelected(id);
  }
  function mark(target: Ref, dir: "in" | "out") {
    const own = target.kind === "topic" ? target.concepts : target.topics.flatMap((t) => model.topics[t]!.concepts);
    const reach = closure(model, own, dir);
    const node = (k: string) => level === "topic" ? topicOf(k) : courseOf(k);
    const ids = new Set([...own, ...reach].map(node));
    setMarked({ ids, label: dir === "in" ? `Prerequisites of ${target.label}` : `Built on ${target.label}` });
  }
  function chooseRole(id: string) { setRoleId(id); setSelected(null); setMarked(null); setQuery(""); setHidden(new Set()); setCourse(""); setPanel(null); if (id) setLevel("topic"); }
  function switchLevel(next: KmLevel) { setRoleId(""); setLevel(next); setSelected(null); setMarked(null); setHidden(new Set()); }

  const sel: Ref | undefined = selected ? ((model.topics[selected] as KmTopic | undefined) ?? model.courses[selected]) : undefined;
  const courseList = Object.values(model.courses).sort((a, b) => model.rank[a.id]! - model.rank[b.id]!);
  return <div ref={cardRef} className={`km-card${full ? " km-full" : ""}`}>
    <div ref={canvasRef} className="km-canvas" role="img" aria-label={level === "course" ? "Knowledge map of courses and their prerequisites" : "Knowledge map of topics and their prerequisites"} />
    <div className="km-bar">
      <div className="km-seg" role="group" aria-label="Map">
        <button type="button" aria-pressed={level === "course"} onClick={() => switchLevel("course")}>Courses</button>
        <button type="button" aria-pressed={level === "topic"} onClick={() => switchLevel("topic")}>Topics</button>
      </div>
      {!!data.roles?.length && <label className="km-course"><span className="km-sr">Role</span><select value={roleId} onChange={(e) => chooseRole(e.target.value)}><option value="">Role: any</option>{data.roles.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>}
      {level === "topic" && !path && <label className="km-course"><span className="km-sr">Course</span><select value={course} onChange={(e) => { setCourse(e.target.value); setSelected(null); setMarked(null); }}><option value="">All courses</option>{courseList.map((c) => <option key={c.id} value={c.id}>{courseName(c)}</option>)}</select></label>}
      {marked && <span className="km-marked" role="status">{marked.label}<button type="button" onClick={() => setMarked(null)} aria-label="Clear highlight"><X aria-hidden /></button></span>}
      <span className="km-spacer" />
      <Button className="km-icon" aria-pressed={panel === "settings"} aria-label="Graph settings" onClick={() => { setPanel(panel === "settings" ? null : "settings"); setSelected(null); }}><GearSix aria-hidden /></Button>
      <Button className="km-icon" aria-label={full ? "Collapse map" : "Expand map"} onClick={() => setFull(!full)}>{full ? <ArrowsIn aria-hidden /> : <ArrowsOut aria-hidden />}</Button>
    </div>
    {!graphData.nodes.length && <p className="km-none">No {level === "course" ? "courses" : "topics"} match these filters.</p>}
    {panel === "settings" && <aside className="km-settings" aria-label="Graph settings">
      <Disclosure summary="Filters" open>
        <label className="km-row km-stack"><span>Search</span><TextInput type="search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        {level === "topic" && <Toggle label="Prerequisites from other courses" checked={settings.external} onChange={(v) => setSettings({ external: v })} />}
        {level === "topic" && <Toggle label="Only topics with notes" checked={settings.withNotes} onChange={(v) => setSettings({ withNotes: v })} />}
        <Toggle label="Orphans" checked={settings.orphans} onChange={(v) => setSettings({ orphans: v })} />
      </Disclosure>
      <Disclosure summary="Groups" open>
        <label className="km-row"><span>Color by</span><select value={settings.colorBy} onChange={(e) => { setSettings({ colorBy: e.target.value as ColorBy }); setHidden(new Set()); }}>
          <option value="domain">Domain</option><option value="semester">Semester</option>{level === "topic" && <option value="exam">Exam</option>}<option value="course">Course</option>
        </select></label>
        <ul className="km-legend">{groups.map((g) => <li key={g.key}><button type="button" aria-pressed={!hidden.has(g.key)} onClick={() => setHidden((h) => { const n = new Set(h); n.has(g.key) ? n.delete(g.key) : n.add(g.key); return n; })}>
          <span className="km-dot" style={{ background: groupColor(g.key, model) }} />{g.label}<small>{g.count}</small></button></li>)}</ul>
        <Toggle label="Group backgrounds" checked={settings.backgrounds && layout === "free"} disabled={layout !== "free"} onChange={(v) => setSettings({ backgrounds: v })} />
      </Disclosure>
      <Disclosure summary="Display">
        <label className="km-row"><span>Layout</span><select value={layout} disabled={!!path} onChange={(e) => setSettings({ layout: { ...settings.layout, [level]: e.target.value as Layout } })}><option value="layered">Layered</option><option value="free">Free</option></select></label>
        <Toggle label="Direct links only" checked={settings.direct} onChange={(v) => setSettings({ direct: v })} />
        <Toggle label="Arrows" checked={settings.arrows} onChange={(v) => setSettings({ arrows: v })} />
        <Slider label="Text fade threshold" min={0} max={12} step={0.5} value={settings.textFade} onChange={(v) => setSettings({ textFade: v })} />
        <Slider label="Node size" min={0.5} max={3} step={0.1} value={settings.nodeSize} onChange={(v) => setSettings({ nodeSize: v })} />
        <Slider label="Link thickness" min={0.3} max={3} step={0.1} value={settings.linkWidth} onChange={(v) => setSettings({ linkWidth: v })} />
      </Disclosure>
      <Disclosure summary="Forces">
        {layout === "layered" && <p className="km-note">Forces apply to the free layout.</p>}
        <fieldset disabled={layout === "layered"} className="km-fieldset">
          <Slider label="Center force" min={0} max={0.3} step={0.01} value={settings.center} onChange={(v) => setSettings({ center: v })} />
          <Slider label="Repel force" min={10} max={500} step={10} value={settings.repel} onChange={(v) => setSettings({ repel: v })} />
          <Slider label="Link force" min={0} max={1} step={0.05} value={settings.linkForce} onChange={(v) => setSettings({ linkForce: v })} />
          <Slider label="Link distance" min={10} max={200} step={5} value={settings.linkDistance} onChange={(v) => setSettings({ linkDistance: v })} />
        </fieldset>
      </Disclosure>
      <Button variant="page" onClick={() => { setSettingsState(DEFAULTS); try { localStorage.removeItem(SETTINGS_KEY); } catch { /* storage unavailable */ } setHidden(new Set()); setQuery(""); }}>Restore defaults</Button>
    </aside>}
    {role && path && !sel && !panel && <aside className="km-detail" aria-label={`Learning path: ${role.label}`}>
      <Button className="km-icon km-close" onClick={() => chooseRole("")} aria-label="Close learning path"><X aria-hidden /></Button>
      <RolePath label={role.label} targets={role.topics} path={path} model={model} open={open} noteHref={noteHref} />
    </aside>}
    {sel && <aside className="km-detail" aria-label={sel.label}>
      <Button className="km-icon km-close" onClick={() => setSelected(null)} aria-label="Close details"><X aria-hidden /></Button>
      {role && <button type="button" className="km-crumb km-link" onClick={() => setSelected(null)}>Back to {role.label}</button>}
      {sel.kind === "topic"
        ? <TopicDetail topic={sel} model={model} noteHref={noteHref} open={open} mark={mark} />
        : <CourseDetail course={sel} model={model} open={open} mark={mark} openTopics={() => { setRoleId(""); setLevel("topic"); setCourse(sel.id); setSettings({ layout: { ...settings.layout, topic: "layered" } }); setSelected(null); setMarked(null); setQuery(""); setHidden(new Set()); }} />}
    </aside>}
  </div>;
}

function withAlpha(color: string, alpha: number) {
  if (color.startsWith("#")) return `${color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;
  return color.replace(")", ` / ${alpha})`);
}

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled?: boolean; onChange: (value: boolean) => void }) {
  return <label className={`km-row${disabled ? " km-off" : ""}`}><span>{label}</span><Switch checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /></label>;
}
function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return <label className="km-row km-stack"><span>{label}</span><input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>;
}

function buildGraph(model: KmModel, o: { level: KmLevel; course: string; path?: string[]; query: string; hidden: Set<string>; settings: Settings }): { nodes: GNode[]; links: GLink[] } {
  const { level, course, settings } = o;
  const pick: Record<string, Ref> = level === "topic" ? model.topics : model.courses;
  const edges: KmEdge[] = level === "topic" ? model.topicEdges : model.courseEdges;
  let visible = new Set(Object.values(pick).filter((n) => level === "course" || !course || (n.kind === "topic" && n.course === course)).map((n) => n.id));
  if (level === "topic" && o.path) visible = new Set(o.path);
  else if (level === "topic" && settings.withNotes) visible = new Set([...visible].filter((id) => model.topics[id]!.notes.length));
  const external = new Set<string>();
  if (course && !o.path && level === "topic" && settings.external) {
    // Only the direct outside prerequisites, so the course stays the subject of the map.
    for (const e of edges) if (visible.has(e.to) && !visible.has(e.from) && model.topics[e.from]!.course !== course) external.add(e.from);
  }
  const q = norm(o.query.trim());
  let all = new Set([...visible, ...external]);
  if (q) all = new Set([...all].filter((id) => norm(pick[id]!.label).includes(q)));
  all = new Set([...all].filter((id) => !o.hidden.has(groupOf(pick[id]!, settings.colorBy, model).key)));
  let links: GLink[] = edges.filter((e) => all.has(e.from) && all.has(e.to)).map((e) => ({ source: e.from, target: e.to, reasons: e.reasons }));
  if (settings.direct) links = reduceEdges(links.map((l) => ({ ...l, from: l.source as string, to: l.target as string }))).map(({ source, target, reasons }) => ({ source, target, reasons }));
  const deg: Record<string, number> = {};
  for (const l of links) { deg[l.source as string] = (deg[l.source as string] ?? 0) + 1; deg[l.target as string] = (deg[l.target as string] ?? 0) + 1; }
  if (!settings.orphans) all = new Set([...all].filter((id) => deg[id]));
  const nodes = [...all].map((id) => {
    const ref = pick[id]!;
    const lines = ref.kind === "course" ? (ref.code ? [ref.code, ...wrapLabel(ref.name, 20)] : wrapLabel(ref.name, 18)) : wrapLabel(ref.label, 18);
    return { id, ref, ghost: external.has(id), deg: deg[id] ?? 0, lines, group: groupOf(ref, settings.colorBy, model).key };
  });
  return { nodes, links };
}

function Block({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) {
  return <section className="km-block"><div className="km-block-head"><h4>{title}{count !== undefined && <span>{count}</span>}</h4>{action}</div>{children}</section>;
}

function Links({ edges, dir, model, open }: { edges: KmEdge[]; dir: "in" | "out"; model: KmModel; open: (id: string) => void }) {
  return <ul className="km-list">{edges.map((e) => {
    const id = dir === "in" ? e.from : e.to, ref = (model.topics[id] as KmTopic | undefined) ?? model.courses[id]!;
    const where = ref.kind === "topic" ? model.courses[ref.course]!.code || model.courses[ref.course]!.name : "";
    return <li key={id}><button type="button" className="km-link" onClick={() => open(id)}>{ref.label}</button>{where && <span className="km-meta">{where}</span>}
      <ul className="km-why">{e.reasons.slice(0, 2).map((r) => <li key={r.from + r.to}>{model.concepts[r.from]!.label} → {model.concepts[r.to]!.label}. {r.text}</li>)}{e.reasons.length > 2 && <li>{e.reasons.length - 2} more</li>}</ul></li>;
  })}</ul>;
}

function TopicDetail({ topic, model, noteHref, open, mark }: { topic: KmTopic; model: KmModel; noteHref: (id: string) => string; open: (id: string) => void; mark: (t: Ref, dir: "in" | "out") => void }) {
  const course = model.courses[topic.course]!;
  const ins = model.topicEdges.filter((e) => e.to === topic.id), outs = model.topicEdges.filter((e) => e.from === topic.id);
  return <>
    <button type="button" className="km-crumb km-link" onClick={() => open(course.id)}>{courseName(course)}</button>
    <h3>{topic.label}</h3>
    <p className="km-sub">{EXAM_LABEL[String(topic.phase)]}{topic.phaseSource === "inferred" ? ", inferred from slide order" : ""}</p>
    <Block title="Notes" count={topic.notes.length}>{topic.notes.length ? <ul className="km-notes">{topic.notes.map((n) => <li key={n.id}><a href={noteHref(n.id)}>{n.title}{n.outline && <span className="km-meta">Outline only</span>}</a></li>)}</ul> : <p className="km-note">No notes for this topic yet.</p>}</Block>
    <Block title="Concepts" count={topic.concepts.length}>{topic.concepts.map((k) => {
      const needs = model.inRel[k] ?? [], usedFor = model.outRel[k] ?? [];
      const item = (id: string, text: string) => <li key={id}><button type="button" className="km-link" onClick={() => open(id)}>{model.concepts[id]!.label}</button>{topicOf(id) !== topic.id && <span className="km-meta">{model.topics[topicOf(id)]!.label}</span>}<p>{text}</p></li>;
      return <Disclosure key={k} className="km-concept" summary={model.concepts[k]!.label}>
        {needs.length > 0 && <><h5>Needs</h5><ul className="km-list">{needs.map((r) => item(r.from, r.text))}</ul></>}
        {usedFor.length > 0 && <><h5>Used for</h5><ul className="km-list">{usedFor.map((r) => item(r.to, r.text))}</ul></>}
        {!needs.length && !usedFor.length && <p className="km-note">No links to other concepts yet.</p>}
      </Disclosure>;
    })}</Block>
    <Block title="Prerequisites" count={ins.length} action={ins.length ? <Button onClick={() => mark(topic, "in")}>Show on map</Button> : undefined}>{ins.length ? <Links edges={ins} dir="in" model={model} open={open} /> : <p className="km-note">None. This topic is a starting point.</p>}</Block>
    <Block title="Used by" count={outs.length} action={outs.length ? <Button onClick={() => mark(topic, "out")}>Show on map</Button> : undefined}>{outs.length ? <Links edges={outs} dir="out" model={model} open={open} /> : <p className="km-note">No later topic builds on this one yet.</p>}</Block>
  </>;
}

function RolePath({ label, targets, path, model, open, noteHref }: { label: string; targets: string[]; path: string[]; model: KmModel; open: (id: string) => void; noteHref: (id: string) => string }) {
  const written = path.filter((id) => model.topics[id]!.notes.some((n) => !n.outline)).length;
  return <>
    <p className="km-crumb">Learning path</p>
    <h3>{label}</h3>
    <p className="km-sub">{path.length} topics in learning order. {written} {written === 1 ? "has" : "have"} finished notes.</p>
    <ol className="km-path">{path.map((id) => {
      const topic = model.topics[id]!, course = model.courses[topic.course]!, note = topic.notes.find((n) => !n.outline) ?? topic.notes[0];
      return <li key={id} data-target={targets.includes(id) || undefined}>
        <button type="button" className="km-link" onClick={() => open(id)}>{topic.label}</button>
        <span className="km-path-meta">{targets.includes(id) && <strong>Target</strong>}<span>{course.code || course.name}</span>{!note ? <span>No notes yet</span> : note.outline ? <span>Outline only</span> : <a href={noteHref(note.id)} aria-label={`Read note: ${note.title}`}>Read note</a>}</span>
      </li>;
    })}</ol>
  </>;
}

function CourseDetail({ course, model, open, mark, openTopics }: { course: KmCourse; model: KmModel; open: (id: string) => void; mark: (t: Ref, dir: "in" | "out") => void; openTopics: () => void }) {
  const ins = model.courseEdgesAll.filter((e) => e.to === course.id), outs = model.courseEdgesAll.filter((e) => e.from === course.id);
  return <>
    <p className="km-crumb">{course.semester ? `Semester ${course.semester}` : "Extracurricular"}, {model.domains[course.domain]}</p>
    <h3>{courseName(course)}</h3>
    <Button variant="page" className="km-primary" onClick={openTopics}>Open topic map</Button>
    {(["UTS", "UAS", null] as const).map((phase) => {
      const ts = course.topics.filter((t) => model.topics[t]!.phase === phase);
      return ts.length ? <Block key={String(phase)} title={EXAM_LABEL[String(phase)]!} count={ts.length}><ul className="km-topics">{ts.map((t) => { const n = model.topics[t]!.notes.length; return <li key={t}><button type="button" className="km-link" onClick={() => open(t)}>{model.topics[t]!.label}</button>{n > 0 && <span className="km-meta">{n} {n === 1 ? "note" : "notes"}</span>}</li>; })}</ul></Block> : null;
    })}
    <Block title="Prerequisites" count={ins.length} action={ins.length ? <Button onClick={() => mark(course, "in")}>Show on map</Button> : undefined}>{ins.length ? <Links edges={ins} dir="in" model={model} open={open} /> : <p className="km-note">None.</p>}</Block>
    <Block title="Used by" count={outs.length}>{outs.length ? <Links edges={outs} dir="out" model={model} open={open} /> : <p className="km-note">None.</p>}</Block>
  </>;
}
