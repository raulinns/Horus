import { useEffect, useId, useState, type ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { visit } from "unist-util-visit";
import DOMPurify from "dompurify";
import type { Root, RootContent, Text } from "mdast";
import type { Root as HtmlRoot } from "hast";
import showcase from "./showcase.md?raw";
import folderImage from "./showcase-folder.svg?no-inline";
import { maskFencedCode } from "./markdown";
import { decodeFragment } from "./navigation";
import { readerHeadingIds } from "./reader-document";
import { SideNote } from "./side-notes";

const trustedDiagrams = new Set([showcase].flatMap((markdown) => [...markdown.matchAll(/```mermaid\n([\s\S]*?)\n```/g)].map((match) => match[1]!.trim())));
const slug = (value: string) => value.toLowerCase().trim().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s+/g, "-");

// A formula follows the rule of remark-math: a run of dollar signs up to an equal run, inside one paragraph.
const COMMENT_OR_MATH = /%%[\s\S]*?%%|(?<![\\$])(\$+)(?!\$)(?:(?!\n[ \t]*\n)[\s\S])+?(?<!\$)\1(?!\$)/g;
/** Blanks code and formulas, so that the note syntax below is never read inside them. Comments stay visible. */
function maskLiterals(markdown: string): string {
  const blank = (text: string) => text.replace(/[^\n]/g, " ");
  return maskFencedCode(markdown).replace(/(`+)([^`\n]|`(?!\1))*?\1/g, blank).replace(COMMENT_OR_MATH, (match) => match.startsWith("%%") ? match : blank(match));
}
// Text in `^[...]` may hold links; an unbalanced bracket, as in a half-open interval, ends at the first "]".
const SIDE_NOTE = /\^\[((?:[^[\]\n]|\[\[[^\]\n]+\]\]|\[[^[\]\n]*\])+|[^\]\n]+)\]/g;

export function prepareShowcase(markdown: string): string {
  const masked = maskLiterals(markdown);
  const changes: Array<{ start: number; end: number; value: string }> = [];
  for (const match of masked.matchAll(/%%[\s\S]*?%%/g)) changes.push({ start: match.index!, end: match.index! + match[0].length, value: "" });
  for (const match of masked.matchAll(/!?\[\[[^\]\n]+\]\]/g)) {
    if (changes.some((change) => match.index! >= change.start && match.index! < change.end)) continue;
    const content = markdown.slice(match.index!, match.index! + match[0].length);
    if (content.includes("|")) changes.push({ start: match.index!, end: match.index! + match[0].length, value: content.replace(/\|/g, "&#124;") });
  }
  for (const match of masked.matchAll(/^(\s*[-*+]\s+)\[([/<>?!*"lb iSpcfkwud])\]/gm)) {
    const labels: Record<string, string> = { "/": "◐", ">": "→", "<": "←", "?": "?", "!": "!", "*": "★", '"': "❞", l: "⌖", b: "▣", i: "ℹ", S: "$", p: "＋", c: "−", f: "♨", k: "⚿", w: "⚑", u: "↑", d: "↓" };
    const label = labels[match[2]!];
    if (label) changes.push({ start: match.index!, end: match.index! + match[0].length, value: `${match[1]}${label}` });
  }
  let result = markdown;
  for (const change of changes.sort((left, right) => right.start - left.start)) result = result.slice(0, change.start) + change.value + result.slice(change.end);
  let footnote = 0;
  const notes: string[] = [];
  const inlineNotes = [...maskLiterals(result).matchAll(SIDE_NOTE)].reverse();
  for (const match of inlineNotes) {
    const label = `inline-showcase-${++footnote}`;
    notes.push(`[^${label}]: ${result.slice(match.index! + 2, match.index! + match[0].length - 1)}`);
    result = result.slice(0, match.index!) + `[^${label}]` + result.slice(match.index! + match[0].length);
  }
  return `${result}\n\n${notes.join("\n")}`;
}

type Editable = { type: string; value?: string; children?: Editable[]; data?: { hName?: string; hProperties?: Record<string, unknown> }; depth?: number };

/** Pairs the `==` marks among the children of one node, so a highlight can hold code, math and bold text. */
function wrapHighlights(parent: Editable) {
  const children = parent.children!.flatMap((child) => child.type === "text" ? child.value!.split(/((?<!=)==(?!=))/).filter(Boolean).map((value) => ({ ...child, value })) : [child]);
  const isMark = (node?: Editable) => node?.type === "text" && node.value === "==";
  const touches = (node: Editable | undefined, side: RegExp) => !!node && !isMark(node) && (node.type !== "text" || side.test(node.value!));
  const result: Editable[] = [];
  let open = -1; // place of the opening mark in `result`
  children.forEach((child, index) => {
    if (isMark(child) && open >= 0 && touches(children[index - 1], /\S$/)) {
      const inside = result.splice(open).slice(1);
      result.push({ type: "mark", children: inside, data: { hName: "mark" } });
      open = -1;
      return;
    }
    if (isMark(child) && open < 0 && touches(children[index + 1], /^\S/)) open = result.length;
    result.push(child);
  });
  parent.children = result;
}

function extendedSyntax(options?: { resolveLink?: (target: string) => string; resolveImage?: (target: string) => string | undefined; english?: boolean }) {
  return (tree: Root) => {
    // prepareShowcase turns `^[teks]` into footnotes so that Markdown parses its text; here the text returns to its term.
    const inlineNotes = new Map<string, Editable[]>();
    visit(tree, "footnoteDefinition", (node, index, parent) => {
      const paragraph = node.children[0];
      if (!node.identifier.startsWith("inline-showcase-") || paragraph?.type !== "paragraph" || index === undefined) return;
      inlineNotes.set(node.identifier, paragraph.children as Editable[]);
      parent!.children.splice(index, 1);
      return index;
    });
    let sideNote = 0;
    visit(tree, "footnoteReference", (node) => {
      const children = inlineNotes.get(node.identifier);
      if (children) Object.assign(node, { type: "sideNote", children, data: { hName: "span", hProperties: { id: `side-note-${++sideNote}`, className: ["side-note"] } } });
    });
    for (let index = 0; index < tree.children.length; index += 1) {
      const node = tree.children[index];
      if (node?.type !== "heading") continue;
      const text = node.children.map((child) => "value" in child ? child.value : "").join("").trim().toLowerCase();
      if (text !== "contoh dan maknanya") continue;
      let end = index + 1;
      while (end < tree.children.length) {
        const sibling = tree.children[end];
        if (sibling?.type === "heading" && sibling.depth <= node.depth) break;
        end += 1;
      }
      const content = tree.children.slice(index + 1, end);
      tree.children.splice(index, end - index, {
        type: "blockquote",
        children: [
          { type: "paragraph", children: [{ type: "text", value: "[!example] Example" }] },
          ...content,
        ],
      } as RootContent);
    }
    const headingIds = new Set<string>();
    visit(tree, "heading", (node) => {
      const text = node.children.map((child) => "value" in child ? child.value : "").join("");
      const last = node.children.at(-1);
      const explicit = last?.type === "text" ? /\s*\{#([a-z0-9]+(?:-[a-z0-9]+)*)\}\s*$/.exec(last.value) : null;
      if (explicit && last?.type === "text") last.value = last.value.slice(0, explicit.index);
      const base = explicit?.[1] ?? slug(text);
      let id = base;
      let suffix = 2;
      while (headingIds.has(id)) id = `${base}-${suffix++}`;
      headingIds.add(id);
      node.data = { ...node.data, hProperties: { id } };
    });
    visit(tree, "blockquote", (node) => {
      const paragraph = node.children[0];
      if (paragraph?.type !== "paragraph" || paragraph.children[0]?.type !== "text") return;
      const text = paragraph.children[0];
      const match = /^\[!([\w-]+)\]([+-])?(?:[ \t]+([^\n]*))?(\n|$)/.exec(text.value);
      if (!match) return;
      const title = (match[3] ? [{ type: "text", value: match[3] }] : []) as typeof paragraph.children;
      text.value = text.value.slice(match[0].length);
      if (!text.value) paragraph.children.shift();
      // The title is the whole first line, so it can go on in code, math or bold text.
      for (let next = match[4] ? undefined : paragraph.children[0]; next; next = paragraph.children[0]) {
        if (next.type === "text" && next.value.includes("\n")) {
          const lineEnd = next.value.indexOf("\n");
          if (lineEnd) title.push({ type: "text", value: next.value.slice(0, lineEnd) });
          next.value = next.value.slice(lineEnd + 1);
          if (!next.value) paragraph.children.shift();
          break;
        }
        paragraph.children.shift();
        title.push(next);
      }
      if (!title.length) title.push({ type: "text", value: match[1]! });
      if (!paragraph.children.length) node.children.shift();
      const header = { type: "paragraph", data: { hName: match[2] ? "summary" : "strong", hProperties: { className: ["callout-title"] } }, children: title } as RootContent;
      node.children.unshift(header as never);
      node.data = { ...node.data, hName: match[2] ? "details" : "aside", hProperties: { className: ["obsidian-callout", `callout-${match[1]!.toLowerCase()}`], ...(match[2] === "+" ? { open: true } : {}) } };
    });
    visit(tree, (node) => { if ("children" in node && node.type !== "link" && node.type !== "linkReference" && node.children.some((child) => child.type === "text" && child.value.includes("=="))) wrapHighlights(node as Editable); });
    visit(tree, "text", (node: Text, index, parent) => {
      if (index === undefined || !parent || parent.type === "link" || parent.type === "linkReference") return;
      const pattern = /(!?)\[\[([^\]]+)\]\]|~([^~\s]+)~|\^([^\^\s]+)\^|(^|\s)(#(?=[\p{N}_/-]*\p{L})[\p{L}\p{N}_/-]+)/gu; // a tag needs a letter: #123 is a number
      const replacements: Editable[] = [];
      let last = 0;
      for (const match of node.value.matchAll(pattern)) {
        if (match.index! > last) replacements.push({ type: "text", value: node.value.slice(last, match.index) });
        if (match[2]) {
          const [target = "", alias] = match[2].split("|");
          const label = alias || target;
          if (match[1]) {
            if (target === "folder-projects.png") replacements.push({ type: "image", url: folderImage, alt: "Ilustrasi folder proyek", data: { hProperties: { width: 240 } } } as Editable);
            else if (target === "Dashboard#Permanent Link") replacements.push({ type: "text", value: "Dashboard — Permanent Link: contoh catatan lokal yang dapat disematkan.", data: { hName: "span", hProperties: { className: ["embedded-note"] } } });
            else if (target === "#^syntax-block") replacements.push({ type: "text", value: "Paragraf ini memiliki block ID untuk pengujian referensi blok.", data: { hName: "span", hProperties: { className: ["embedded-note"] } } });
            else if (options?.resolveImage?.(target)) replacements.push({ type: "image", url: target, alt: alias && !/^\d/.test(alias) ? alias : target, data: { hProperties: { width: /^\d+/.exec(alias ?? "")?.[0] } } } as Editable);
            else replacements.push({ type: "text", value: `${options?.english ? "Embed unavailable" : "Embed tidak tersedia"}: ${target}` });
          } else {
            const destination = target.startsWith("#^") ? `#${slug(target.slice(2))}` : target.startsWith("#") ? `#${slug(target.slice(1))}` : options?.resolveLink ? options.resolveLink(target) : target === "Dashboard" || target === "Dashboard#Permanent Link" ? "#dashboard-permanent-link" : "#unavailable-note";
            replacements.push({ type: "link", url: destination, children: [{ type: "text", value: label }] } as Editable);
          }
        } else if (match[3] || match[4]) {
          replacements.push({ type: "text", value: match[3] || match[4], data: { hName: match[3] ? "sub" : "sup" } });
        } else {
          if (match[5]) replacements.push({ type: "text", value: match[5] });
          replacements.push({ type: "text", value: match[6], data: { hName: "span", hProperties: { className: ["vault-tag"] } } });
        }
        last = match.index! + match[0].length;
      }
      if (replacements.length) {
        if (last < node.value.length) replacements.push({ type: "text", value: node.value.slice(last) });
        parent.children.splice(index, 1, ...replacements as typeof parent.children);
        return index + replacements.length;
      }
    });
    visit(tree, "paragraph", (node) => {
      const last = node.children.at(-1);
      if (last?.type !== "text") return;
      const match = /\s+\^([\w-]+)\s*$/.exec(last.value);
      if (match) { last.value = last.value.slice(0, match.index); node.data = { ...node.data, hProperties: { id: slug(match[1]!) } }; }
    });
  };
}

const schema = { ...defaultSchema, tagNames: [...(defaultSchema.tagNames ?? []), "aside", "details", "summary", "kbd", "mark", "ins", "sub", "sup"], attributes: { ...defaultSchema.attributes, "*": [...(defaultSchema.attributes?.["*"] ?? []), "id", "className"], details: ["open"], img: [...(defaultSchema.attributes?.img ?? []), "width"] } };

function resolveSanitizedFragments() {
  return (tree: HtmlRoot) => {
    const ids = new Set<string>();
    visit(tree, "element", (node) => {
      if (typeof node.properties.id !== "string") return;
      node.properties.id = node.properties.id.replace(/^(?:user-content-){2,}/, "user-content-");
      ids.add(node.properties.id);
    });
    visit(tree, "element", (node) => {
      const href = node.properties.href;
      if (typeof href !== "string" || !href.startsWith("#")) return;
      let target = href.slice(1).replace(/^(?:user-content-){2,}/, "user-content-");
      while (!ids.has(target) && target.startsWith("user-content-") && ids.has(target.slice("user-content-".length))) target = target.slice("user-content-".length);
      if (!ids.has(target) && ids.has(`user-content-${target}`)) target = `user-content-${target}`;
      node.properties.href = `#${target}`;
    });
    visit(tree, "element", (node) => {
      if (node.tagName !== "a" || typeof node.properties.href !== "string" || node.properties.id) return;
      const match = /^#user-content-fn-(.+)$/.exec(node.properties.href);
      if (!match) return;
      const referenceId = `user-content-fnref-${match[1]}`;
      if (!ids.has(referenceId)) { node.properties.id = referenceId; ids.add(referenceId); }
    });
  };
}

function MermaidDiagram({ source, english = false, trusted = false }: { source: string; english?: boolean; trusted?: boolean }) {
  const [result, setResult] = useState<{ svg?: string; error?: string }>({});
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  useEffect(() => {
    let active = true;
    if (!trusted && !trustedDiagrams.has(source.trim())) { setResult({ error: english ? "Only trusted bundled diagrams can render. Diagram source is shown below." : "Diagram tidak termasuk fixture tepercaya." }); return; }
    void import("mermaid").then(async ({ default: mermaid }) => {
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral", htmlLabels: false });
      const rendered = await mermaid.render(`showcase${id}`, source);
      const svg = DOMPurify.sanitize(rendered.svg, { USE_PROFILES: { svg: true, svgFilters: true }, FORBID_TAGS: ["foreignObject", "script", "a"], FORBID_ATTR: ["href", "xlink:href"] });
      if (active) setResult({ svg });
    }).catch(() => { if (active) setResult({ error: english ? "This diagram could not render. Diagram source is shown below." : "Diagram tidak dapat dirender; sumber ditampilkan." }); });
    return () => { active = false; };
  }, [id, source, english, trusted]);
  if (result.error) return <div role="note">{result.error}<pre><code>{source}</code></pre></div>;
  if (!result.svg) return <p aria-live="polite">{english ? "Loading diagram…" : "Memuat diagram…"}</p>;
  return <figure className="mermaid-diagram"><img alt={english ? "Mermaid diagram from Markdown" : "Diagram Mermaid dari contoh Markdown"} src={`data:image/svg+xml,${encodeURIComponent(result.svg)}`} />{!english && <figcaption>Diagram Mermaid dari fixture lokal</figcaption>}</figure>;
}

export function renderShowcase(markdown: string, options?: { resolveLink?: (target: string) => string; resolveImage?: (target: string) => string | undefined; english?: boolean; trustDiagrams?: boolean }) {
  return ReactMarkdown({ remarkPlugins: [[remarkGfm, { singleTilde: false }], remarkMath, [extendedSyntax, options]], rehypePlugins: [rehypeRaw, [rehypeSanitize, schema], rehypeKatex, readerHeadingIds, resolveSanitizedFragments], components: {
    a: ({ href, children, node: _node, ...props }: ComponentProps<"a"> & { node?: unknown }) => {
      const resolved = href && options?.resolveLink && /\.(?:md|html|js)(?:#|$)/i.test(href) && !/^[a-z]+:/i.test(href) ? options.resolveLink(href) : href;
      const external = !!resolved && /^https:/i.test(resolved);
      return <a {...props} href={resolved} target={external ? "_blank" : props.target} rel={external ? "noopener noreferrer" : props.rel}>{children}</a>;
    },
    span: ({ node: _node, ...props }: ComponentProps<"span"> & { node?: unknown }) => props.className === "side-note" ? <SideNote id={props.id}>{props.children}</SideNote> : <span {...props} />,
    input: ({ checked, type }) => type === "checkbox" ? <input type="checkbox" checked={checked} disabled aria-label={options?.english ? checked ? "Completed" : "Not completed" : checked ? "Selesai" : "Belum dikerjakan"} /> : null,
    img: ({ src, alt, width }) => { const safeSrc = src === folderImage ? src : src && (options?.resolveImage?.(src) ?? options?.resolveImage?.(decodeFragment(src))); return safeSrc ? <img src={safeSrc} alt={alt ?? ""} width={width} /> : <span role="note">{options?.english ? "Image unavailable. Local attachments are not imported." : "Gambar tidak tersedia atau tidak diizinkan."}</span>; },
    pre: ({ children, node }) => {
      const child = node?.children[0];
      if (child?.type === "element" && child.tagName === "code" && Array.isArray(child.properties.className) && child.properties.className.includes("language-mermaid")) {
        const source = child.children.map((item) => item.type === "text" ? item.value : "").join("");
        return <MermaidDiagram source={source} english={options?.english} trusted={options?.trustDiagrams} />;
      }
      return <pre>{children}</pre>;
    },
    table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>
  }, children: prepareShowcase(markdown) });
}

export function ShowcaseRenderer({ markdown }: { markdown: string }) { return renderShowcase(markdown); }
