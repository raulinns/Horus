import { expect, test } from "vitest";
import { buildModel, closure, layeredPositions, learningPath, reduceEdges, wrapLabel, type KnowledgeMapData } from "../src/knowledge-map-model";

const data: KnowledgeMapData = {
  domains: [{ id: "d", label: "Ranah" }],
  courses: [
    { id: "a", label: "IF1000 Dasar", semester: 1, domain: "d", topics: [{ id: "t1", label: "Satu", phase: "UTS", phaseSource: "notes", concepts: [{ id: "x", label: "X" }, { id: "y", label: "Y" }], notes: [{ id: "n1", title: "Catatan" }] }] },
    { id: "b", label: "IF2000 Lanjut", semester: 2, domain: "d", topics: [{ id: "t2", label: "Dua", phase: "UAS", phaseSource: "notes", concepts: [{ id: "z", label: "Z" }], notes: [] }] },
  ],
  relations: [{ from: "a/t1.x", to: "a/t1.y", text: "x mendahului y" }, { from: "a/t1.y", to: "b/t2.z", text: "y dipakai z" }, { from: "a/t1.x", to: "b/t2.z", text: "x juga" }],
};

test("topic and course edges come from concept relations and keep their reasons", () => {
  const m = buildModel(data);
  expect(m.topicEdges).toHaveLength(1);
  expect(m.topicEdges[0]).toMatchObject({ from: "a/t1", to: "b/t2" });
  expect(m.topicEdges[0]!.reasons.map((r) => r.text)).toEqual(["y dipakai z", "x juga"]);
  expect(m.courseEdges).toEqual([expect.objectContaining({ from: "a", to: "b" })]);
  expect(m.courses.a!.code).toBe("IF1000");
  expect(m.topics["a/t1"]!.notes[0]!.id).toBe("n1");
});

test("closure follows prerequisites and dependents", () => {
  const m = buildModel(data);
  expect([...closure(m, ["b/t2.z"], "in")].sort()).toEqual(["a/t1.x", "a/t1.y"]);
  expect([...closure(m, ["a/t1.x"], "out")].sort()).toEqual(["a/t1.y", "b/t2.z"]);
});

test("a learning path holds every prerequisite of the targets, each after what it needs", () => {
  const m = buildModel({ ...courseGraph(["ab", "bc", "xc", "cd", "yz"]), roles: [] });
  // Link the topics of each course, so that a → b → c → d is one chain of concepts.
  const chain = { ...courseGraph(["ab", "bc", "xc", "cd", "yz"]) };
  chain.relations.push({ from: "b/ab.k", to: "b/bc.k", text: "" }, { from: "c/bc.k", to: "c/cd.k", text: "" }, { from: "c/xc.k", to: "c/cd.k", text: "" });
  const linked = buildModel(chain), path = learningPath(linked, ["d/cd", "unknown/topic"]);
  expect([...path].sort()).toEqual(["a/ab", "b/ab", "b/bc", "c/bc", "c/cd", "c/xc", "d/cd", "x/xc"]);
  for (const e of linked.topicEdges) if (path.includes(e.to)) expect(path.indexOf(e.from)).toBeLessThan(path.indexOf(e.to));
  expect(path.at(-1)).toBe("d/cd");
  expect(learningPath(m, [])).toEqual([]);
});

test("transitive reduction removes only implied edges", () => {
  const edges = [{ from: "a", to: "b" }, { from: "b", to: "c" }, { from: "a", to: "c" }];
  expect(reduceEdges(edges)).toEqual([{ from: "a", to: "b" }, { from: "b", to: "c" }]);
});

/** Courses named by one letter, each with one topic per relation, so any course graph can be built. */
function courseGraph(pairs: string[]): KnowledgeMapData {
  const ids = [...new Set(pairs.join(""))].sort();
  return {
    domains: [{ id: "d", label: "Ranah" }],
    courses: ids.map((id) => ({ id, label: id, semester: 0, domain: "d", topics: pairs.map((p) => ({ id: p, label: p, phase: null, phaseSource: "unknown", concepts: [{ id: "k", label: "K" }], notes: [] })) })),
    relations: pairs.map((p) => ({ from: `${p[0]}/${p}.k`, to: `${p[1]}/${p}.k`, text: p })),
  };
}

test("a cycle of three courses keeps the outside prerequisite and stays acyclic", () => {
  const m = buildModel(courseGraph(["ab", "bc", "ca", "xa", "xb", "xc"]));
  const drawn = reduceEdges(m.courseEdges).map((e) => e.from + e.to).sort();
  expect(m.courseEdges.map((e) => e.from + e.to).sort()).toEqual(["ab", "bc", "xa", "xb", "xc"]);
  expect(drawn).toEqual(["ab", "bc", "xa"]);
  expect(m.courseEdgesAll).toHaveLength(6); // the detail panel still shows both directions
});

test("layered layout puts prerequisites above and keeps slots apart", () => {
  const boxes = ["a", "b", "c", "d"].map((id, order) => ({ id, width: 100, height: 40, labelHeight: 20, order }));
  const pos = layeredPositions(boxes, [{ from: "a", to: "c" }, { from: "b", to: "c" }, { from: "c", to: "d" }], "td");
  expect(pos.get("a")!.y).toBeLessThan(pos.get("c")!.y);
  expect(pos.get("c")!.y).toBeLessThan(pos.get("d")!.y);
  expect(Math.abs(pos.get("a")!.x - pos.get("b")!.x)).toBeGreaterThanOrEqual(100);
});

test("labels wrap into at most two lines", () => {
  expect(wrapLabel("Teori Bahasa Formal dan Otomata", 20)).toEqual(["Teori Bahasa Formal", "dan Otomata"]);
  expect(wrapLabel("Satu dua tiga empat lima enam tujuh delapan", 10)).toHaveLength(2);
});
