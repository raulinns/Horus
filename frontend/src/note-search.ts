import type { SearchEntry } from "./content-types";
import { createIndex, search, type FuzzyIndex } from "./fuzzy";

export interface SearchBlock {
  text: string;
  weight?: number;
  noteId: string;
  noteTitle: string;
  /** Heading above the block; empty for a note title, its tags, a heading itself, and text above every heading. */
  heading: string;
  /** Slug of the heading to open; empty means the top of the note. */
  slug: string;
}
export type NoteIndex = FuzzyIndex<SearchBlock>;

const RESULTS_PER_NOTE = 3;
const RESULTS = 30;

export function createNoteIndex(entries: SearchEntry[]): NoteIndex {
  return createIndex(entries.flatMap(({ id, title, tags, sections }) => {
    const note = { noteId: id, noteTitle: title };
    const top = { ...note, heading: "", slug: sections[0]?.slug ?? "" };
    return [
      { ...top, text: title, weight: 1.5 },
      ...(tags.length ? [{ ...top, text: tags.map((tag) => `#${tag}`).join(" ") }] : []),
      ...sections.flatMap((section) => [
        ...(section.title && section.title !== title ? [{ ...note, heading: "", slug: section.slug, text: section.title, weight: 1.25 }] : []),
        ...section.blocks.map((text) => ({ ...note, heading: section.title, slug: section.slug, text })),
      ]),
    ];
  }));
}

export function findBlocks(index: NoteIndex, query: string): SearchBlock[] {
  const perNote = new Map<string, number>();
  const results: SearchBlock[] = [];
  for (const { block } of search(index, query)) {
    const count = perNote.get(block.noteId) ?? 0;
    if (count === RESULTS_PER_NOTE) continue;
    perNote.set(block.noteId, count + 1);
    if (results.push(block) === RESULTS) break;
  }
  return results;
}

/** URL fragment of a slug; the reader gives text above every heading its own section. */
export const slugFragment = (slug: string) => slug ? `user-content-${slug}` : "reader-intro";
