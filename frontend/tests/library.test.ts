import { describe, expect, it } from "vitest";
import { addNotes, addSbd, initialLibrary, noteFolderSection, parseNote, safeSource, searchNotes } from "../src/library";
import { bundledFolders, bundledNotes, folderDemoRegistry } from "../src/bundled-content";

describe("local library contracts", () => {
  it("preserves original bytes and reads metadata without executing content", () => {
    const markdown = '---\r\ntitle: A note\r\ntags: [study, "#math", study]\r\nsource_url: https://example.org/notes\r\n---\r\n# Content\r\n<script>alert(1)</script>';
    const note = parseNote(markdown, "notes.md", "examples");
    expect(note.markdown).toBe(markdown);
    expect(note.body).toBe('# Content\r\n<script>alert(1)</script>');
    expect(note.tags).toEqual(["study", "math"]);
    expect(note.sourceUrl).toBe("https://example.org/notes");
    expect(note.folder).toBe("examples");
  });
  it("rejects invalid file types, binary, empty, broken and duplicate-key frontmatter", () => {
    for (const [text, filename] of [["text", "notes.exe"], [" ", "empty.md"], ["a\0b", "binary.md"], ["---\ntitle: A", "broken.md"], ["---\ntitle: a\ntitle: b\n---\ntext", "duplicate.md"], ["---\n- list\n---\ntext", "list.md"]]) expect(() => parseNote(text!, filename!)).toThrow();
  });
  it("allows only explicit safe source schemes", () => {
    expect(safeSource("javascript:alert(1)")).toBeUndefined();
    expect(safeSource("data:text/html,test")).toBeUndefined();
    expect(safeSource("file:///etc/passwd")).toBeUndefined();
    expect(safeSource("obsidian://open?vault=study&file=note")).toContain("obsidian:");
  });
  it("searches title, body, folder, frontmatter and tag without a search route", () => {
    const library = { ...initialLibrary(), folders: [...initialLibrary().folders, { id: "examples", name: "Examples" }] };
    const note = parseNote("---\ntitle: Linear models\ntags: [regression]\ncourse: IF3170\n---\n# Least squares\nResidual analysis", "linear.md", "examples");
    const state = addNotes(library, [note]);
    for (const query of ["linear", "residual", "examples regression", "if3170", "linear.md"]) expect(searchNotes(state, query).some((item) => item.id === note.id)).toBe(true);
    expect(searchNotes(state, "not-in-library")).toEqual([]);
    expect(searchNotes(state, " ")).toEqual([]);
  });
  it("rejects duplicate content and missing folder destinations atomically", () => {
    const library = initialLibrary();
    const originalLength = library.notes.length;
    expect(() => addNotes(library, [parseNote(library.notes[0]!.markdown, "copy.md")])).toThrow(/already/);
    expect(() => addNotes(library, [parseNote("new", "new.md", "missing")])).toThrow(/no longer/);
    const note = parseNote("unique", "new.md");
    expect(() => addNotes(library, [note, { ...note, id: "other" }])).toThrow(/already/);
    expect(library.notes).toHaveLength(originalLength);
  });
  it("drops every non-bundled folder with its notes and tags once, and keeps unfiled notes", () => {
    const stray = parseNote("---\ntags: [garden]\n---\n# Stray", "stray.md", "examples", "stray");
    const kept = parseNote("# Unfiled", "unfiled.md", "", "unfiled");
    const cleaned = addSbd({ folders: [{ id: "examples", name: "Examples" }, { id: "example-garden-folder", name: "Garden" }], notes: [stray, kept] });
    expect(cleaned.folders.map((folder) => folder.id).sort()).toEqual(bundledFolders.map((folder) => folder.id).sort());
    expect(cleaned.notes.some((note) => note.folder === "examples" || note.id === "stray")).toBe(false);
    expect(cleaned.notes.flatMap((note) => note.tags)).not.toContain("garden");
    expect(cleaned.notes.find((note) => note.id === "unfiled")).toEqual(kept);
    expect(cleaned.bundledOnly).toBe(true);
    const later = addSbd({ ...cleaned, folders: [...cleaned.folders, { id: "examples", name: "Examples" }] });
    expect(later.folders.some((folder) => folder.id === "examples")).toBe(true);
  });
  it("migrates every SBD role once, refreshes seeded content and preserves user notes", () => {
    const original = parseNote("# Saved", "saved.md", undefined, "saved");
    const upgraded = addSbd({ folders: [], notes: [original] });
    expect(upgraded.notes[0]).toEqual(original);
    expect(upgraded.folders).toContainEqual({ id: "if3140-sistem-basis-data", name: "IF3140 Sistem Basis Data" });
    const sbd = upgraded.notes.filter((note) => note.folder === "if3140-sistem-basis-data");
    expect(sbd).toHaveLength(16);
    expect(sbd.map(noteFolderSection)).toEqual(["guide", "material", "material", "material", "material", "material", "material", "material", "material", "material", "material", "material", "laboratory", "question-map", "gallery", "sources"]);
    expect(sbd.every((note) => note.markdown.endsWith(note.body))).toBe(true);
    expect(upgraded.sbdVersion).toBe(18);
    expect(upgraded.contentVersions).toMatchObject({ "if3140-sistem-basis-data": 18 });
    expect(addSbd(upgraded)).toBe(upgraded);

    const legacyGuide = sbd.find((note) => note.id === "sbd-guide")!;
    const legacy = {
      ...upgraded,
      notes: upgraded.notes.map((note) => note.id === legacyGuide.id ? {
        ...note,
        markdown: "# Outdated guide",
        body: "# Outdated guide",
        folderSection: "material" as const,
        importedAt: 123,
        openedAt: 456,
      } : note),
      sbdVersion: 2,
      contentVersions: undefined,
    };
    const migrated = addSbd(legacy);
    const migratedGuide = migrated.notes.find((note) => note.id === legacyGuide.id);
    expect(migratedGuide?.folderSection).toBe("guide");
    expect(migratedGuide?.markdown).toBe(legacyGuide.markdown);
    expect(migratedGuide?.importedAt).toBe(123);
    expect(migratedGuide?.openedAt).toBe(456);
    expect(migrated.notes.filter((note) => note.folder === "if3140-sistem-basis-data")).toHaveLength(16);
  });
  it("does not overwrite a newer folder while updating a different one", () => {
    const original = parseNote("# Locally preserved", "saved.md", "if3140-sistem-basis-data", "sbd-guide");
    const upgraded = addSbd({ folders: [{ id: "if3140-sistem-basis-data", name: "Saved" }], notes: [original], contentVersions: { "if3140-sistem-basis-data": 18, "if3170-inteligensia-artifisial": 1 } });
    expect(upgraded.contentVersions?.["if3140-sistem-basis-data"]).toBe(18);
    expect(upgraded.notes.find((note) => note.id === "sbd-guide")).toEqual(original);
    expect(upgraded.contentVersions?.["if3170-inteligensia-artifisial"]).toBe(10);
  });
  it("discovers bundled folders, materials, and demos in the order declared by folder.json", () => {
    expect(bundledFolders).toContainEqual({ id: "if3140-sistem-basis-data", name: "IF3140 Sistem Basis Data", version: 18 });
    expect(bundledNotes.filter((note) => note.folderId === "if3140-sistem-basis-data").map((note) => note.filename)).toEqual([
      "guide.md",
      "pengantar.md",
      "storage-indeks.md",
      "performance-tuning.md",
      "query-sql.md",
      "transaksi.md",
      "concurrency.md",
      "timestamp-validation.md",
      "multiversion-snapshot.md",
      "recovery-system.md",
      "database-security.md",
      "sql-cheat-sheet.md",
      "laboratory.md",
      "question-map.md",
      "gallery.md",
      "sources.md",
    ]);
    expect(folderDemoRegistry["if3140-sistem-basis-data"]?.map((demo) => demo.filename)).toEqual(["bplus-tree.js", "static-hashing.js", "timestamp-ordering.js", "validation-protocol.js", "multiversion-timestamp.js", "snapshot-isolation.js", "log-recovery.js"]);
  });
});

describe("bundled sync after a filename rename", () => {
  it("renames the folder and drops notes whose bundled file no longer exists", () => {
    const stale = parseNote("# Old", "01-pengantar.md", "if3140-sistem-basis-data", "sbd-01");
    const upgraded = addSbd({ folders: [{ id: "if3140-sistem-basis-data", name: "Sistem Basis Data" }], notes: [stale], contentVersions: { "if3140-sistem-basis-data": 9 } });
    expect(upgraded.folders.find((folder) => folder.id === "if3140-sistem-basis-data")?.name).toBe("IF3140 Sistem Basis Data");
    expect(upgraded.notes.some((note) => note.id === "sbd-01")).toBe(false);
    expect(upgraded.notes.some((note) => note.id === "sbd-pengantar")).toBe(true);
  });
  it("derives material IDs from the slug only", () => {
    expect(bundledNotes.filter((note) => note.folderId === "if3140-sistem-basis-data" && note.section === "material").map((note) => note.id)).toEqual(
      ["pengantar", "storage-indeks", "performance-tuning", "query-sql", "transaksi", "concurrency", "timestamp-validation", "multiversion-snapshot", "recovery-system", "database-security", "sql-cheat-sheet"].map((slug) => `sbd-${slug}`));
  });
});

describe("renamed bundled folders", () => {
  it("removes the saved copy of a retired folder ID and installs the new one", () => {
    const old = parseNote("# Old", "01-pengantar.md", "sbd-if3140", "sbd-01");
    const upgraded = addSbd({ folders: [{ id: "sbd-if3140", name: "Sistem Basis Data" }], notes: [old], contentVersions: { "sbd-if3140": 9 } });
    expect(upgraded.folders.some((folder) => folder.id === "sbd-if3140")).toBe(false);
    expect(upgraded.notes.some((note) => note.folder === "sbd-if3140")).toBe(false);
    expect(upgraded.folders.some((folder) => folder.id === "if3140-sistem-basis-data")).toBe(true);
    expect(upgraded.notes.some((note) => note.id === "sbd-pengantar")).toBe(true);
  });
});
