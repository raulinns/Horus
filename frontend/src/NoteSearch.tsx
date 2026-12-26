import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "./design-system";
import { loadSearchIndex } from "./content-client";
import { matchRanges, snippet } from "./fuzzy";
import { createNoteIndex, findBlocks, slugFragment, type NoteIndex, type SearchBlock } from "./note-search";
import { clearSearchHit, landOnBlock } from "./search-landing";
import "./note-search.css";

const LIST_ID = "library-search-results";
const optionId = (position: number) => `${LIST_ID}-${position}`;

interface NoteSearchOptions {
  query: string;
  open: boolean;
  /** Address on screen (search and hash). */
  current: string;
  /** Id of the note whose text is on the page, if any. */
  readyNoteId?: string;
  noteHref: (noteId: string) => string;
  /** Where the note lives; many notes share a title such as "Peta Soal". */
  placeOf: (noteId: string) => string;
  navigate: (url: string) => void;
}
interface Landing { route: string; block: SearchBlock; query: string }

export function useNoteSearch({ query, open, current, readyNoteId, noteHref, placeOf, navigate }: NoteSearchOptions) {
  const [index, setIndex] = useState<NoteIndex | "loading" | "error">();
  const [chosen, setChosen] = useState({ query: "", position: 0 });
  const [landing, setLanding] = useState<Landing>();
  const ready = typeof index === "object" ? index : undefined;
  const visible = open && !!query.trim();
  const results = useMemo(() => ready && visible ? findBlocks(ready, query) : [], [ready, visible, query]);
  const position = chosen.query === query ? chosen.position : 0;

  // The search index downloads the first time the search opens.
  const load = () => {
    setIndex("loading");
    loadSearchIndex().then((entries) => setIndex(createNoteIndex(entries))).catch(() => setIndex("error"));
  };
  useEffect(() => { if (open && !index) load(); }, [open]);
  useEffect(() => { if (visible) document.getElementById(optionId(position))?.scrollIntoView({ block: "nearest" }); }, [visible, position, results]);

  // The marks stay until the reader goes to another address.
  useEffect(() => {
    if (landing?.route !== current) { clearSearchHit(); return; }
    if (landing.block.noteId !== readyNoteId) return;
    // The reader moves to the heading first; StrictMode repeats that move after this effect, hence the timer.
    const timer = setTimeout(() => landOnBlock(document.getElementById("library-main")!, slugFragment(landing.block.slug), landing.block.text, landing.query));
    return () => clearTimeout(timer);
  }, [landing, current, readyNoteId]);

  const hrefOf = (block: SearchBlock) => `${noteHref(block.noteId)}#${slugFragment(block.slug)}`;
  const land = (block: SearchBlock) => { const url = new URL(hrefOf(block), location.href); setLanding({ route: `${url.search}${url.hash}`, block, query }); };

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length || event.nativeEvent.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) { event.preventDefault(); setChosen({ query, position: (position + step + results.length) % results.length }); }
    if (event.key === "Enter") { event.preventDefault(); event.currentTarget.blur(); land(results[position]!); navigate(hrefOf(results[position]!)); }
  }

  const status = !ready ? undefined : results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : `Nothing matches “${query}”. Try fewer words.`;
  const panel: ReactNode = visible && <div className="search-results note-search">
    {ready ? <p role="status">{status}</p> : index === "error" ? <p role="alert">Search could not load. <Button onClick={load}>Try again</Button></p> : <p role="status">Loading search…</p>}
    {/* Keeps the focus in the search box, so that a click cannot close the list before it opens the result. */}
    {!!results.length && <div role="listbox" id={LIST_ID} aria-label="Search results" onMouseDown={(event) => event.preventDefault()}>
      {results.map((block, at) => <a key={at} id={optionId(at)} role="option" aria-selected={at === position} tabIndex={-1} href={hrefOf(block)} onClick={() => land(block)}>
        <strong>{block.noteTitle}</strong>
        <small>{[placeOf(block.noteId), block.heading].filter(Boolean).join(" · ")}</small>
        {block.text !== block.noteTitle && <span>{snippet(block.text, matchRanges(block.text, query)).map((part, key) => part.hit ? <mark key={key}>{part.text}</mark> : part.text)}</span>}
      </a>)}
    </div>}
  </div>;
  const inputProps = {
    role: "combobox", "aria-autocomplete": "list", "aria-expanded": results.length > 0, "aria-controls": results.length ? LIST_ID : undefined,
    "aria-activedescendant": results.length ? optionId(position) : undefined, onKeyDown,
  } as const;
  return { inputProps, panel };
}
