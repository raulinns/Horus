import { Children, isValidElement, type ReactNode } from "react";
import { textFromReact, type ReaderDocument } from "./reader-document";

// Model of a question map (`format: soal`). It cuts the document that the note reader already rendered, so heading
// ids, footnotes and links stay the same as in the plain reader.
export interface Question {
  id: string;
  title: string;
  /** Rendered heading text, with its math. */
  heading: ReactNode;
  material: string;
  /** Materials named by `Materi lain`, as written. */
  others: string[];
  form: string;
  /** Empty when the `Ujian:` line is missing or invalid; that line then stays in the body. */
  exam: string;
  year: string;
  body: ReactNode[];
}
/** Content that is not a question. Without `material` it belongs to the exam itself and is listed first. */
export interface Section { id: string; title: string; heading: ReactNode; material?: string; body: ReactNode[] }
export interface QuestionMapModel {
  questions: Question[];
  sections: Section[];
  materials: string[];
  /** Every element id of the document → id of the question or section that shows it. */
  targets: Map<string, string>;
}
export interface Filter { exam: string; material: string; year: string; form: string }

export const EMPTY_FILTER: Filter = { exam: "", material: "", year: "", form: "" };
export const UNKNOWN_EXAM = "Tanpa keterangan";
const EXAMS = ["Kuis", "UTS", "UAS", "Praktikum", "Latihan", UNKNOWN_EXAM];
const EXAM_LINE = /^Ujian: (Kuis|UTS|UAS|Praktikum|Latihan)(?: (\d{4}\/\d{4}))?(?:; Materi lain: (.+))?$/;

type NodeProps = { children?: ReactNode; id?: string };
const propsOf = (node: ReactNode) => isValidElement<NodeProps>(node) ? node.props : undefined;
const isTag = (node: ReactNode, tag: string) => isValidElement(node) && node.type === tag;
const isBlank = (node: ReactNode) => typeof node === "string" && !node.trim();

export function parseExamLine(line: string): Pick<Question, "exam" | "year" | "others"> | undefined {
  const match = EXAM_LINE.exec(line.trim());
  return match ? { exam: match[1]!, year: match[2] ?? "", others: (match[3] ?? "").split(",").map((name) => name.trim()).filter(Boolean) } : undefined;
}

export function buildQuestionMap(document: ReaderDocument): QuestionMapModel {
  const questions: Question[] = [];
  const sections: Section[] = [];
  const materials: string[] = [];
  const targets = new Map<string, string>();
  let waiting: string[] = []; // ids of headings that lead to the next item
  let open: Question | Section | undefined;

  const indexIds = (node: ReactNode, owner: string) => {
    const props = propsOf(node);
    if (props?.id) targets.set(props.id, owner);
    Children.forEach(props?.children, (child) => indexIds(child, owner));
  };
  const start = <T extends Question | Section>(list: T[], item: T) => {
    list.push(item);
    for (const id of [...waiting, item.id]) targets.set(id, item.id);
    waiting = [];
    open = item;
  };

  for (const page of document.pages) {
    const material = /^Latihan\s+(.+)$/.exec(page.title)?.[1]?.trim();
    if (material && !materials.includes(material)) materials.push(material);
    // Heading whose content, up to the next question, becomes a section when there is any.
    const title = material || page.id === "reader-intro" ? "Pengantar" : page.id === "reader-footnotes" ? "Catatan kaki" : page.title;
    let owner = { id: page.id, title, heading: title as ReactNode };
    let form = "";
    let guide = false;
    open = undefined;
    for (const node of page.nodes) {
      const props = propsOf(node);
      if (isTag(node, "h1") && page.id === "reader-intro") { if (props?.id) waiting.push(props.id); continue; }
      if (isTag(node, "h2") && props?.id === page.id) { waiting.push(page.id); continue; }
      if (material && props?.id && isTag(node, "h3")) {
        const title = textFromReact(props.children).trim();
        guide = title === "Langkah pengerjaan";
        form = guide ? "" : title;
        owner = { id: props.id, title, heading: props.children };
        waiting.push(props.id);
        open = undefined;
        continue;
      }
      if (material && !guide && props?.id && isTag(node, "h4")) {
        start(questions, { id: props.id, title: textFromReact(props.children).trim(), heading: props.children, material, others: [], form, exam: "", year: "", body: [] });
        continue;
      }
      if (!open) {
        if (isBlank(node)) continue;
        start(sections, { ...owner, ...(material ? { material } : {}), body: [] });
      }
      open!.body.push(node);
      indexIds(node, open!.id);
    }
  }
  const last = [...targets.values()].at(-1);
  if (last) for (const id of waiting) targets.set(id, last);

  for (const question of questions) {
    const first = question.body.findIndex((node) => !isBlank(node));
    const line = isTag(question.body[first], "p") ? parseExamLine(textFromReact(propsOf(question.body[first])!.children)) : undefined;
    if (line) { Object.assign(question, line); question.body.splice(first, 1); }
  }
  return { questions, sections, materials, targets };
}

export const examOf = (question: Question) => question.exam || UNKNOWN_EXAM;
export const materialsOf = (question: Question) => [question.material, ...question.others];

export function matches(question: Question, filter: Filter): boolean {
  return (!filter.exam || examOf(question) === filter.exam)
    && (!filter.material || materialsOf(question).includes(filter.material))
    && (!filter.year || question.year === filter.year)
    && (!filter.form || question.form === filter.form);
}

const byExam = (left: Question, right: Question) => EXAMS.indexOf(examOf(left)) - EXAMS.indexOf(examOf(right)) || right.year.localeCompare(left.year);

/** Questions per material for the list. A question with `Materi lain` is listed under each of its materials. */
export function groupQuestions(map: QuestionMapModel, filter: Filter) {
  return map.materials.filter((material) => !filter.material || material === filter.material)
    .map((material) => ({ material, questions: map.questions.filter((question) => materialsOf(question).includes(material) && matches(question, filter)).sort(byExam) }));
}

/** Reading order: each matching question once, at its own material unless one material is chosen. */
export function orderQuestions(map: QuestionMapModel, filter: Filter): Question[] {
  if (filter.material) return groupQuestions(map, filter).flatMap((group) => group.questions);
  return map.materials.flatMap((material) => map.questions.filter((question) => question.material === material && matches(question, filter)).sort(byExam));
}

export function filterOptions(map: QuestionMapModel) {
  const distinct = (values: string[]) => [...new Set(values)].filter(Boolean);
  return {
    exams: EXAMS.filter((exam) => map.questions.some((question) => examOf(question) === exam)),
    materials: map.materials.filter((material) => map.questions.some((question) => materialsOf(question).includes(material))),
    years: distinct(map.questions.map((question) => question.year)).sort().reverse(),
    forms: distinct(map.questions.map((question) => question.form)),
  };
}
