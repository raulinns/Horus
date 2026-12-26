// Contract of the static files written by the Go content build (issue #32).
export type FolderKind = "semester" | "extracurricular" | "course" | "assessment" | "topic";
export interface SourceEntry { name: string; size: number; url: string }
export interface FolderNode {
  id: string;
  name: string;
  kind: FolderKind;
  /** Notes in this folder and below. */
  noteCount: number;
  children: FolderNode[];
  /** Files in `Materi/`, listed by the manifest and opened on request. */
  sources?: SourceEntry[];
  /** Shortcut: the folder lives in another Semester (retake Course). */
  shortcutOf?: string;
}
export interface NoteEntry { id: string; folderId: string; path: string; title: string; tags: string[]; type: string; updated: string; file: string }
export interface Manifest { folders: FolderNode[]; notes: NoteEntry[] }
export interface NoteLink { target: string; id?: string; demo?: string; missing: boolean }
export interface NoteDemo { id: string; title: string; url: string }
export interface NoteData {
  id: string;
  title: string;
  frontmatter: Record<string, unknown>;
  body: string;
  links: NoteLink[];
  assets: Record<string, string>;
  demos: NoteDemo[];
  warnings: string[];
}
/** One heading with the text blocks below it (paragraph, list item, table row, or callout title). Text above every heading has an empty slug. */
export interface SearchSection { slug: string; title: string; blocks: string[] }
export interface SearchEntry { id: string; title: string; tags: string[]; sections: SearchSection[] }
export const fixedTopFolders = ["Extracurricular", "Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6", "Semester 7", "Semester 8"] as const;
