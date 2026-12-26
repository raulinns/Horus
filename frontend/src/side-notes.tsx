import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";

// Side notes (`^[teks]`) stay next to their term in the document, so a screen reader meets them in reading order.
// With enough room beside the paper they are shown in the margin; otherwise a button opens them in place.
const NARROW = 1100; // same breakpoint as shell.css: below it the panels cover the page
const GAP = 24;
const MIN_WIDTH = 220;
const MAX_WIDTH = 280;

/** Room for the margin notes, and how far the centred paper moves left to make that room. */
export function sideNoteMargin(column: number, paper: number): { shift: number; width: number } | undefined {
  const free = column - paper;
  if (free < MIN_WIDTH + 3 * GAP) return undefined;
  const shift = Math.max(0, MIN_WIDTH + 2 * GAP - free / 2);
  return { shift, width: Math.min(MAX_WIDTH, free / 2 + shift - 2 * GAP) };
}

/** Each note starts at its term, or below the previous note when the two would overlap. */
export function stackSideNotes(notes: { top: number; height: number }[], gap = 12): number[] {
  let end = -Infinity;
  return notes.map(({ top, height }) => { const placed = Math.max(top, end + gap); end = placed + height; return placed; });
}

const InMargin = createContext(false);

export function SideNote({ id, children }: { id?: string; children?: ReactNode }) {
  const inMargin = useContext(InMargin);
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const number = /\d+$/.exec(id ?? "")?.[0] ?? "";
  const label = `Catatan samping ${number}`;
  return <span className="side-note" id={id}>
    {inMargin ? <sup className="side-note-marker">{number}</sup> : <button type="button" className="side-note-marker" aria-label={label} aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>{number}</button>}
    <span className="side-note-body" id={bodyId} role="note" aria-label={label} hidden={!inMargin && !open}>{inMargin && <span className="side-note-number" aria-hidden>{number}</span>}{children}</span>
  </span>;
}

/** The paper of a note. It decides where the side notes inside it are shown. */
export function SideNoteArticle(props: ComponentProps<"article">) {
  const ref = useRef<HTMLElement>(null);
  const [inMargin, setInMargin] = useState(false);
  const place = useRef(() => {});
  place.current = () => {
    const article = ref.current!;
    const notes = [...article.querySelectorAll<HTMLElement>(".side-note")];
    const viewer = article.closest(".viewer");
    const app = viewer?.parentElement;
    const panels = app ? [...app.querySelectorAll<HTMLElement>(":scope > .package-rail, :scope > .demo-dock")] : [];
    const margin = notes.length && app && window.innerWidth > NARROW ? sideNoteMargin(app.clientWidth - panels.reduce((sum, panel) => sum + panel.offsetWidth, 0), article.offsetWidth) : undefined;
    setInMargin(!!margin);
    article.style.setProperty("--side-note-shift", `${margin?.shift ?? 0}px`);
    article.style.setProperty("--side-note-width", `${margin?.width ?? 0}px`);
    if (!margin || !inMargin) return;
    const visible = notes.filter((note) => note.getClientRects().length); // a closed fold hides its notes
    const bodies = visible.map((note) => note.querySelector<HTMLElement>(".side-note-body")!);
    const origin = article.getBoundingClientRect().top;
    const tops = stackSideNotes(visible.map((note, index) => ({ top: note.getBoundingClientRect().top - origin, height: bodies[index]!.offsetHeight })));
    bodies.forEach((body, index) => { body.style.top = `${tops[index]}px`; });
  };
  useLayoutEffect(() => place.current()); // panels and page changes re-render this component
  useLayoutEffect(() => {
    const update = () => place.current();
    const observer = new ResizeObserver(update); // folds, images and the reading width change its size
    observer.observe(ref.current!);
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, []);
  return <InMargin value={inMargin}><article {...props} ref={ref} data-side-notes={inMargin ? "margin" : "inline"} /></InMargin>;
}
