import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { buildQuestionMap, EMPTY_FILTER, filterOptions, groupQuestions, matches, orderQuestions, parseExamLine, UNKNOWN_EXAM } from "../src/question-map-model";
import { buildReaderDocument, textFromReact } from "../src/reader-document";
import { renderShowcase } from "../src/showcase-renderer";

const parse = (markdown: string) => { const document = buildReaderDocument(renderShowcase(markdown, { english: true }), { english: true }); return { document, map: buildQuestionMap(document) }; };
const fixture = readFileSync("tests/fixtures/question-map/question-map.md", "utf8").replace(/^---[\s\S]*?---\n/, "");
const { document, map } = parse(fixture);
const question = (title: string) => map.questions.find((item) => textFromReact(item.heading).startsWith(title))!;
const html = (nodes: React.ReactNode[]) => renderToStaticMarkup(nodes as unknown as React.ReactElement);

describe("Ujian line", () => {
  it.each([
    ["Ujian: UAS 2024/2025", { exam: "UAS", year: "2024/2025", others: [] }],
    ["Ujian: Latihan", { exam: "Latihan", year: "", others: [] }],
    ["Ujian: UAS", { exam: "UAS", year: "", others: [] }],
    ["Ujian: Praktikum 2025/2026; Materi lain: Clustering, Pencarian", { exam: "Praktikum", year: "2025/2026", others: ["Clustering", "Pencarian"] }],
  ])("reads %s", (line, expected) => expect(parseExamLine(line)).toEqual(expected));
  it.each(["Ujian: UAS 2024", "Ujian: Remedial 2024/2025", "ujian: UAS 2024/2025", "Ujian: UAS 2024/2025, Materi lain: Clustering", "Teks soal."])("rejects %s", (line) => expect(parseExamLine(line)).toBeUndefined());
});

describe("question map", () => {
  it("reads the data of each question and removes the valid Ujian line from the body", () => {
    expect(map.questions).toHaveLength(8);
    expect(question("Jarak Euclidean")).toMatchObject({ material: "Clustering", others: ["k-Nearest Neighbor"], form: "Esai", exam: "UAS", year: "2021/2022" });
    const body = html(question("Jarak Euclidean").body);
    expect(body).not.toContain("Ujian:");
    expect(body).toContain("<table>");
    expect(body).toContain("callout-example");
  });

  it("keeps a question whose Ujian line is invalid or missing, with the line still visible", () => {
    for (const title of ["Soal dengan tahun", "Soal tanpa baris"]) expect(question(title)).toMatchObject({ exam: "", year: "", others: [] });
    expect(html(question("Soal dengan tahun").body)).toContain("Ujian: UAS 2024");
    expect(filterOptions(map).exams).toEqual(["Kuis", "UTS", "UAS", "Praktikum", "Latihan", UNKNOWN_EXAM]);
    expect(orderQuestions(map, { ...EMPTY_FILTER, exam: UNKNOWN_EXAM })).toHaveLength(2);
  });

  it("lists content that is not a question as sections", () => {
    expect(map.sections.map((section) => [textFromReact(section.heading), section.material])).toEqual([
      ["Pengantar", undefined], ["UTS", undefined], ["UAS", undefined], ["Pengantar", "Clustering"], ["Langkah pengerjaan", "Clustering"], ["Catatan kaki", undefined],
    ]);
    expect(html(map.sections[4]!.body)).toContain("Judul ini bukan soal.");
  });

  it("shows every id of the plain reader somewhere, under the same slug", () => {
    for (const id of document.targets.keys()) expect(map.targets.has(id), id).toBe(true);
    expect(map.targets.get("user-content-jarak-euclidean-dan-1-nn")).toBe("user-content-jarak-euclidean-dan-1-nn");
    expect(map.targets.get("user-content-agglomerative")).toBe("user-content-pernyataan-tentang-agglomerative-clustering");
    expect(map.targets.get("user-content-latihan-pencarian")).toBe("user-content-heuristik-yang-admissible");
    expect(map.targets.get("user-content-contoh-langkah")).toBe("user-content-langkah-pengerjaan");
  });

  it("loses no content", () => {
    const words = (nodes: React.ReactNode[]) => html(nodes).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).sort();
    const shown = new Set([...map.sections, ...map.questions].flatMap((item) => words(item.body)));
    const missing = document.pages.flatMap((page) => page.nodes.filter((node) => typeof node !== "string" && !/^h[1-4]$/.test(String((node as React.ReactElement).type)))).flatMap((node) => words([node])).filter((word) => !shown.has(word));
    expect(missing.filter((word) => !/^(Ujian:|Kuis|UTS|UAS|Praktikum|Latihan|\d{4}\/\d{4};?|Materi|lain:|Clustering,?|Pencarian|k-Nearest|Neighbor)$/.test(word))).toEqual([]);
  });
});

describe("filter and order", () => {
  it("counts a question with Materi lain under each material and once in the total", () => {
    expect(groupQuestions(map, EMPTY_FILTER).map((group) => [group.material, group.questions.length])).toEqual([["Pencarian", 3], ["Clustering", 4], ["k-Nearest Neighbor", 4]]);
    expect(orderQuestions(map, EMPTY_FILTER)).toHaveLength(8);
    const filter = { ...EMPTY_FILTER, material: "Pencarian" };
    expect(groupQuestions(map, filter).map((group) => group.questions.length)).toEqual([3]);
    expect(orderQuestions(map, filter)).toHaveLength(3);
    expect(matches(question("Praktikum"), { ...filter, exam: "Praktikum", year: "2025/2026", form: "Esai" })).toBe(true);
    for (const change of [{ exam: "UAS" }, { year: "2021/2022" }, { form: "Pilihan ganda" }]) expect(matches(question("Praktikum"), { ...filter, ...change })).toBe(false);
  });

  it("orders by material, exam, then newest year", () => {
    const { map: small } = parse("## Latihan A\n\n### Esai\n\n#### Lama\n\nUjian: UAS 2020/2021\n\n#### Baru\n\nUjian: UAS 2024/2025\n\n#### Awal\n\nUjian: Kuis 2019/2020");
    expect(orderQuestions(small, EMPTY_FILTER).map((item) => textFromReact(item.heading))).toEqual(["Awal", "Baru", "Lama"]);
  });

  it("handles a map without questions", () => {
    const { map: empty } = parse("## UAS\n\nCakupan.\n\n## Latihan A");
    expect(empty.questions).toEqual([]);
    expect(empty.targets.get("user-content-latihan-a")).toBe("user-content-uas");
    expect(parse("").map.sections).toEqual([]);
  });
});
