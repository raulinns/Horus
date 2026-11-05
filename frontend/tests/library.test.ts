import { describe, expect, it } from "vitest";
import { addExamples, addNotes, addSbd, initialLibrary, noteFolderSection, parseNote, safeSource, searchNotes } from "../src/library";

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
    const library = initialLibrary();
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
  it("adds examples once to existing libraries without changing saved notes", () => {
    const original = parseNote("# My saved note", "mine.md", "examples", "saved");
    const legacy = { folders: [{ id: "examples", name: "Examples" }], notes: [original] };
    const upgraded = addExamples(legacy);
    expect(upgraded.notes[0]).toEqual(original);
    expect(upgraded.notes.find((note) => note.id === "example-reading")?.folder).toBe("examples");
    expect(upgraded.notes.find((note) => note.id === "example-garden")?.folder).toBe("example-garden-folder");
    expect(addExamples(upgraded)).toBe(upgraded);
  });
  it("migrates every SBD role once, refreshes seeded content and preserves user notes", () => {
    const original = parseNote("# Saved", "saved.md", undefined, "saved");
    const upgraded = addSbd({ folders: [], notes: [original] });
    expect(upgraded.notes[0]).toEqual(original);
    expect(upgraded.folders).toContainEqual({ id: "sbd-if3140", name: "Sistem Basis Data" });
    const sbd = upgraded.notes.filter((note) => note.folder === "sbd-if3140");
    expect(sbd).toHaveLength(11);
    expect(sbd.map(noteFolderSection)).toEqual(["material", "material", "material", "material", "material", "material", "guide", "laboratory", "question-map", "gallery", "sources"]);
    expect(sbd.every((note) => note.markdown === note.body)).toBe(true);
    expect(upgraded.sbdVersion).toBe(6);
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
    };
    const migrated = addSbd(legacy);
    const migratedGuide = migrated.notes.find((note) => note.id === legacyGuide.id);
    expect(migratedGuide?.folderSection).toBe("guide");
    expect(migratedGuide?.markdown).toBe(legacyGuide.markdown);
    expect(migratedGuide?.importedAt).toBe(123);
    expect(migratedGuide?.openedAt).toBe(456);
    expect(migrated.notes.filter((note) => note.folder === "sbd-if3140")).toHaveLength(11);
  });
});
