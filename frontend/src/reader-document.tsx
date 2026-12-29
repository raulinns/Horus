import { Children, cloneElement, Fragment, isValidElement, useLayoutEffect, useRef, type ReactNode } from "react";
import type { Element, Root } from "hast";

export interface ReaderHeading { id: string; title: string; level: 1 | 2 | 3 | 4 | 5 | 6 }
export interface ReaderPageModel { id: string; title: string; headings: ReaderHeading[]; nodes: ReactNode[] }
export interface ReaderDocument { pages: ReaderPageModel[]; headings: ReaderHeading[]; targets: Map<string, string> }
type NodeProps = { children?: ReactNode; id?: string; className?: string; node?: Element; "data-footnotes"?: unknown; "data-footnote-ref"?: unknown };

const textOf = (node: { value?: string; children?: unknown[] }): string => node.value ?? (node.children ?? []).map((child) => textOf(child as typeof node)).join("");

export function readerHeadingIds(options?: { usedIds: Set<string> }) {
  return (tree: Root) => {
    const ids = options?.usedIds ?? new Set<string>();
    const collect = (node: Root | Element | Root["children"][number]) => {
      if (node.type === "element" && typeof node.properties.id === "string") ids.add(node.properties.id);
      if ("children" in node) node.children.forEach(collect);
    };
    collect(tree);
    for (const node of tree.children) {
      if (node.type !== "element" || !/^h[1-6]$/.test(node.tagName) || node.properties.id) continue;
      const text = textOf(node);
      const explicit = /\s*\{#([a-z0-9]+(?:-[a-z0-9]+)*)\}\s*$/.exec(text);
      const base = explicit?.[1] ?? `reader-${text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-") || "heading"}`;
      let id = base;
      let suffix = 2;
      while (ids.has(id)) id = `${base}-${suffix++}`;
      ids.add(id);
      node.properties.id = id;
    }
  };
}

function flatNodes(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) => isValidElement<NodeProps>(child) && child.type === Fragment ? flatNodes(child.props.children) : [child]);
}

/** The text a reader sees: a formula counts once (its MathML), and side notes and footnote numbers do not count. */
export function textFromReact(children: ReactNode): string {
  return Children.toArray(children).map((child) => {
    if (typeof child === "string" || typeof child === "number") return String(child);
    if (!isValidElement<NodeProps>(child) || child.type === "annotation" || child.props["data-footnote-ref"] !== undefined || /(^| )(katex-html|side-note)( |$)/.test(child.props.className ?? "")) return "";
    return textFromReact(child.props.children);
  }).join("");
}

export function buildReaderDocument(content: ReactNode, options?: { english?: boolean }): ReaderDocument {
  const pages: ReaderPageModel[] = [];
  const headings: ReaderHeading[] = [];
  const targets = new Map<string, string>();
  let current: ReaderPageModel = { id: "reader-intro", title: options?.english ? "Introduction" : "Pengantar", headings: [], nodes: [] };
  const indexTargets = (node: ReactNode, pageId: string) => {
    if (!isValidElement<NodeProps>(node)) return;
    if (node.props.id) targets.set(node.props.id, pageId);
    Children.forEach(node.props.children, (child) => indexTargets(child, pageId));
  };
  for (const node of flatNodes(content)) {
    const props = isValidElement<NodeProps>(node) ? node.props : undefined;
    const tag = props?.node?.tagName ?? (isValidElement(node) && typeof node.type === "string" ? node.type : "");
    const title = textFromReact(props?.children).replace(/\s*\{#[^}]+\}\s*$/, "");
    const footnotes = props?.["data-footnotes"] !== undefined;
    if ((tag === "h2" && props?.id) || footnotes) {
      if (current.nodes.some((child) => typeof child !== "string" || child.trim())) pages.push(current);
      current = { id: footnotes ? "reader-footnotes" : props!.id!, title: footnotes ? options?.english ? "Footnotes" : "Catatan kaki" : title, headings: [], nodes: [] };
    }
    if (/^h[1-6]$/.test(tag) && props?.id) {
      const heading = { id: props.id, title, level: Number(tag[1]) as ReaderHeading["level"] };
      if (heading.level === 1 && current.id === "reader-intro") current.title = title;
      current.headings.push(heading);
      headings.push(heading);
    } else if (footnotes) {
      const heading = { id: current.id, title: current.title, level: 2 as const };
      current.headings.push(heading);
      headings.push(heading);
    }
    current.nodes.push(isValidElement(node) ? cloneElement(node, { key: `reader-node-${targets.size}-${current.nodes.length}` }) : node);
    indexTargets(node, current.id);
  }
  if (current.nodes.length || !pages.length) pages.push(current);
  for (const page of pages) targets.set(page.id, page.id);
  return { pages, headings, targets };
}

// Open/closed state of collapsible content (<details>) per page. It lives outside the components so it survives page
// changes, note changes and reloads in the same tab, and it is saved on every toggle instead of on unmount.
const detailsStorageKey = "horus-details-state";
const detailsState: Map<string, boolean[]> = (() => {
  try { return new Map(Object.entries(JSON.parse(sessionStorage.getItem(detailsStorageKey) ?? "{}") as Record<string, boolean[]>)); } catch { return new Map(); }
})();
const persistDetails = () => { try { sessionStorage.setItem(detailsStorageKey, JSON.stringify(Object.fromEntries(detailsState))); } catch { /* storage unavailable: keep in-memory state only */ } };

// Folds of a Material: Penjelasan, Prasyarat, Turunan and the author's own additions. "Mode lengkap" opens them all.
// Answers in a question map are callout-example, so they stay closed.
export const LAYER_FOLD_SELECTOR = "details.callout-note, details.callout-abstract, details.callout-tip, details.callout-extra";
export function setLayerFolds(root: ParentNode, open: boolean) { root.querySelectorAll<HTMLDetailsElement>(LAYER_FOLD_SELECTOR).forEach((details) => { details.open = open; }); }

export function ReaderPage({ page, memoryKey, fullMode = false }: { page: ReaderPageModel; memoryKey: string; fullMode?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const appliedMode = useRef<boolean | undefined>(undefined);
  useLayoutEffect(() => {
    const element = ref.current!;
    if (appliedMode.current === fullMode) return;
    const firstRender = appliedMode.current === undefined;
    appliedMode.current = fullMode;
    // First render keeps the folds the reader opened by hand; a mode change resets them all.
    if (firstRender) { const saved = detailsState.get(memoryKey); if (saved) element.querySelectorAll("details").forEach((details, index) => { if (saved[index] !== undefined) details.open = saved[index]!; }); if (fullMode) setLayerFolds(element, true); }
    else setLayerFolds(element, fullMode);
  }, [fullMode, memoryKey]);
  useLayoutEffect(() => {
    if (fullMode) return; // folds that the mode opens are not a choice of the reader
    const element = ref.current!;
    const remember = () => { detailsState.set(memoryKey, [...element.querySelectorAll("details")].map((details) => details.open)); persistDetails(); };
    element.addEventListener("toggle", remember, true); // toggle does not bubble
    return () => element.removeEventListener("toggle", remember, true);
  }, [memoryKey, fullMode]);
  return <section ref={ref} id={page.id === "reader-intro" ? page.id : undefined} data-reader-page={page.id} aria-label={page.title}>{page.id === "reader-footnotes" && <h2 id={page.id}>{page.title}</h2>}{page.nodes}</section>;
}
