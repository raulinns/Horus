import { matchRanges, wordsOf } from "./fuzzy";

const HIGHLIGHT = "search-hit";
const FALLBACK = "data-search-hit";
const HEADINGS = "h1, h2, h3, h4, h5, h6";
const BLOCKS = `${HEADINGS}, p, li, tr, summary, .callout-title, .side-note-body`;

/** Must match mathText in build/searchtext.go: a short formula stays readable, every other formula becomes "…". */
export function mathText(tex: string): string {
  const plain = tex.replace(/[_^{}]/g, "\u0001").replace(/\\(alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|rho|sigma|tau|phi|chi|omega)\b/g, "$1");
  return plain.includes("\\") ? "…" : plain.replaceAll("\u0001", "");
}

interface BlockText { text: string; pieces: { node: Text; start: number }[] }

/** The text of one block as the search index holds it, with the text nodes it came from. Nested blocks are left out. */
export function blockText(block: Element): BlockText {
  const result: BlockText = { text: "", pieces: [] };
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      result.pieces.push({ node: node as Text, start: result.text.length });
      result.text += (node as Text).data;
    } else if (node instanceof Element) {
      if (node.matches("pre, .katex-display, [data-footnote-ref], .side-note-marker, .side-note-number, .side-note-body") || (node.matches(BLOCKS) && !block.matches("tr"))) return;
      if (node.matches(".katex")) { result.text += mathText(node.querySelector("annotation")?.textContent ?? ""); return; }
      if (node.matches("br, td, th")) result.text += " ";
      node.childNodes.forEach(visit);
    }
  };
  block.childNodes.forEach(visit);
  return result;
}

const wordList = (text: string) => wordsOf(text).map(({ word }) => word);

/** Share of words that two texts have in common, from 0 to 1. */
function similarity(a: string[], b: string[]): number {
  const left = new Map<string, number>();
  for (const word of a) left.set(word, (left.get(word) ?? 0) + 1);
  let common = 0;
  for (const word of b) { const count = left.get(word); if (count) { common++; left.set(word, count - 1); } }
  return a.length + b.length ? 2 * common / (a.length + b.length) : 0;
}

/** Finds the block with this text between the element `start` and the next heading. */
export function findBlock(root: ParentNode, start: Element, text: string): Element | undefined {
  const wanted = wordList(text);
  const key = wanted.join(" ");
  let closest: Element | undefined;
  let closeness = 0.8; // Rendering may differ a little from the index; anything further apart is another block.
  for (const block of root.querySelectorAll(BLOCKS)) {
    if (block !== start && !(start.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    if (block !== start && block.matches(HEADINGS)) break;
    const words = wordList(blockText(block).text);
    if (words.join(" ") === key) return block;
    const near = similarity(wanted, words);
    if (near > closeness) { closest = block; closeness = near; }
  }
  return closest;
}

function wordRanges({ text, pieces }: BlockText, query: string): Range[] {
  const at = (offset: number) => pieces.find(({ node, start }) => offset >= start && offset <= start + node.length);
  return matchRanges(text, query).flatMap(([start, end]) => {
    const from = pieces.find((piece) => start >= piece.start && start < piece.start + piece.node.length);
    const to = at(end);
    if (!from || !to) return []; // the word sits in a formula
    const range = document.createRange();
    range.setStart(from.node, start - from.start);
    range.setEnd(to.node, end - to.start);
    return [range];
  });
}

export function clearSearchHit() {
  if (typeof CSS !== "undefined") CSS.highlights?.delete(HIGHLIGHT);
  document.querySelectorAll(`[${FALLBACK}]`).forEach((block) => block.removeAttribute(FALLBACK));
}

/** Opens the folds around the block, scrolls to it, and marks the query words. Without a match the reader stays at the heading. */
export function landOnBlock(root: ParentNode, fragment: string, text: string, query: string): boolean {
  clearSearchHit();
  const start = document.getElementById(fragment);
  const block = start && findBlock(root, start, text);
  if (!block) return false;
  for (let parent: Element | null = block; parent; parent = parent.parentElement) if (parent instanceof HTMLDetailsElement) parent.open = true;
  // A closed side note has no place on the page yet: open it with its button and scroll to its term.
  const closed = block.closest("[hidden]");
  closed?.parentElement?.querySelector<HTMLElement>("button[aria-expanded=false]")?.click();
  (closed?.parentElement ?? block).scrollIntoView({ block: "center", behavior: "instant" });
  const ranges = wordRanges(blockText(block), query);
  if (ranges.length && CSS.highlights) CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges));
  else block.setAttribute(FALLBACK, "");
  // In a block taller than the screen, the word itself goes to the middle.
  if (ranges[0] && block.getBoundingClientRect().height > window.innerHeight / 2) window.scrollBy({ top: ranges[0].getBoundingClientRect().top - window.innerHeight / 2, behavior: "instant" });
  return true;
}
