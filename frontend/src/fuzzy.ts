// Fuzzy search over text blocks (one paragraph, list item, table row, or heading each).
// A query matches a block when every query word matches some word of that block: exact, prefix, inside, or with a small typo.

export interface Word { word: string; start: number; end: number }
export type Range = [start: number, end: number];
export interface FuzzyBlock { text: string; weight?: number }
export interface FuzzyIndex<B extends FuzzyBlock> { blocks: B[]; words: string[]; letters: number[]; sequences: Uint32Array[] }
export interface FuzzyHit<B extends FuzzyBlock> { block: B; order: number; score: number }

const WORD = /[\p{L}\p{N}]+/gu;
export const fold = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const wordsOf = (text: string): Word[] => [...text.matchAll(WORD)].map((match) => ({ word: fold(match[0]), start: match.index, end: match.index + match[0].length }));
const allowedTypos = (length: number) => length < 4 ? 0 : length < 8 ? 1 : 2;

/** Optimal string alignment distance (a swap of two neighbours counts as one), cut off above `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      let cost = Math.min(previous[j]! + 1, row[j - 1]! + 1, previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cost = Math.min(cost, before[j - 2]! + 1);
      row.push(cost);
      best = Math.min(best, cost);
    }
    if (best > max) return max + 1;
    before = previous;
    previous = row;
  }
  return previous[b.length]!;
}

export function wordScore(query: string, word: string): number {
  if (word === query) return 10;
  if (word.startsWith(query)) return 8;
  if (query.length >= 3 && word.includes(query)) return 5;
  const max = allowedTypos(query.length);
  if (!max || (word[0] !== query[0] && query.length < 6)) return 0;
  const typos = Math.min(distance(query, word, max), word.length > query.length ? distance(query, word.slice(0, query.length), max) + 0.5 : Infinity);
  return typos <= max ? 4 - typos : 0;
}

// One bit per letter. Every query letter that a word lacks costs one edit, so most words are rejected without a distance.
const letters = (word: string) => { let bits = 0; for (let i = 0; i < word.length; i++) bits |= 1 << (word.charCodeAt(i) & 31); return bits; };
const bitCount = (bits: number) => { let count = 0; for (; bits; bits &= bits - 1) count++; return count; };

/** Matching runs once per distinct word, not once per block. */
export function createIndex<B extends FuzzyBlock>(blocks: B[]): FuzzyIndex<B> {
  const ids = new Map<string, number>(); // spelling as written, and folded word, to word number
  const words: string[] = [];
  const idOf = (written: string) => {
    let id = ids.get(written);
    if (id !== undefined) return id;
    const word = fold(written);
    id = ids.get(word) ?? words.push(word) - 1;
    ids.set(word, id).set(written, id);
    return id;
  };
  const sequences = blocks.map((block) => Uint32Array.from(block.text.match(WORD) ?? [], idOf));
  return { blocks, words, letters: words.map(letters), sequences };
}

function scoreWords({ words, letters: masks }: FuzzyIndex<FuzzyBlock>, term: string): Float32Array {
  const mask = letters(term);
  const max = allowedTypos(term.length);
  return Float32Array.from(words, (word, i) => bitCount(mask & ~masks[i]!) > max ? 0 : wordScore(term, word));
}

/** Every matching block, best first. `matchRanges` finds the matched words of a hit. */
export function search<B extends FuzzyBlock>(index: FuzzyIndex<B>, query: string): FuzzyHit<B>[] {
  const phrase = wordsOf(query).map((word) => word.word);
  const terms = [...new Set(phrase)];
  if (!terms.length) return [];
  const scores = terms.map((term) => scoreWords(index, term));
  const phraseTerms = phrase.map((word) => terms.indexOf(word));
  const results: FuzzyHit<B>[] = [];
  index.sequences.forEach((sequence, order) => {
    let score = 0;
    const bests: number[] = [];
    for (const wordScores of scores) {
      let best = 0;
      for (const id of sequence) if (wordScores[id]! > best) best = wordScores[id]!;
      if (!best) return;
      score += best;
      bests.push(best);
    }
    // Words that stand next to each other, in the order of the query, rank first.
    if (phrase.length > 1 && sequence.some((_, at) => phraseTerms.every((term, k) => scores[term]![sequence[at + k]!] === bests[term]))) score += 6;
    const block = index.blocks[order]!;
    results.push({ block, order, score: score * (block.weight ?? 1) - Math.min(sequence.length, 60) / 60 });
  });
  return results.sort((a, b) => b.score - a.score || a.order - b.order);
}

/** Where the best match of every query word sits in the text. */
export function matchRanges(text: string, query: string): Range[] {
  const words = wordsOf(text);
  const found = new Set<Word>();
  for (const { word: term } of wordsOf(query)) {
    const scores = words.map(({ word }) => wordScore(term, word));
    const best = Math.max(...scores);
    if (best > 0) words.forEach((word, i) => { if (scores[i] === best) found.add(word); });
  }
  return words.filter((word) => found.has(word)).map(({ start, end }) => [start, end]);
}

/** About `size` characters around the first match, cut at word borders. */
export function snippet(text: string, ranges: Range[], size = 130): { text: string; hit: boolean }[] {
  const [first, firstEnd] = ranges[0] ?? [0, 0];
  let from = Math.max(0, first - Math.floor(size / 3));
  let to = Math.min(text.length, from + size);
  if (from > 0) from = text.indexOf(" ", from) + 1 || from;
  if (from > first) from = first;
  if (to < text.length) to = Math.max(text.lastIndexOf(" ", to), firstEnd);
  const parts = [{ text: from > 0 ? "… " : "", hit: false }];
  let at = from;
  for (const [start, end] of ranges) {
    if (start < at || end > to) continue;
    parts.push({ text: text.slice(at, start), hit: false }, { text: text.slice(start, end), hit: true });
    at = end;
  }
  parts.push({ text: text.slice(at, to) + (to < text.length ? " …" : ""), hit: false });
  return parts.filter((part) => part.text);
}
