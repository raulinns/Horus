// Device-only Markdown upload. Loaded on demand; its data never joins the manifest or the search index.
import { parseDocument } from "yaml";
import { putLocalNote, type LocalNote } from "./device-state";

export const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function parseLocalNote(markdown: string, filename: string): Omit<LocalNote, "id" | "addedAt"> {
  if (!/\.md$/i.test(filename)) throw new Error("Choose a Markdown (.md) file.");
  if (!markdown.trim()) throw new Error("This file is empty. Choose a note with content.");
  if (markdown.includes("\0")) throw new Error("This file contains binary data, not Markdown text.");
  const parts = /^﻿?---\r?\n(?:([\s\S]*?)\r?\n)??---(?:\r?\n|$)([\s\S]*)$/.exec(markdown);
  let metadata: Record<string, unknown> = {};
  if (parts) {
    const document = parseDocument(parts[1] ?? "", { uniqueKeys: true });
    if (document.errors.length) throw new Error("Invalid YAML frontmatter. Fix the metadata and try again.");
    const parsed: unknown = document.toJS({ maxAliasCount: 20 });
    if (parsed !== null && (typeof parsed !== "object" || Array.isArray(parsed))) throw new Error("Frontmatter must contain named fields.");
    metadata = (parsed as Record<string, unknown> | null) ?? {};
  } else if (/^﻿?---\r?\n/.test(markdown)) throw new Error("Frontmatter is missing its closing --- line.");
  const body = parts?.[2] ?? markdown;
  const title = typeof metadata.title === "string" && metadata.title.trim() ? metadata.title.trim() : /^#\s+(.+)$/m.exec(body)?.[1]?.trim() || filename.replace(/\.md$/i, "");
  return { title, filename, body };
}

export async function saveLocalFile(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) throw new Error("This file is larger than 2 MB. Choose a smaller note.");
  const note = { ...parseLocalNote(await file.text(), file.name), id: crypto.randomUUID(), addedAt: Date.now() };
  await putLocalNote(note);
  return note.id;
}
