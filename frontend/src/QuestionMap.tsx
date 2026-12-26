import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type Ref } from "react";
import { X } from "@phosphor-icons/react";
import { Button } from "./design-system";
import { ViewerPager } from "./ViewerChrome";
import { setLayerFolds, type ReaderDocument } from "./reader-document";
import { buildQuestionMap, EMPTY_FILTER, examOf, filterOptions, groupQuestions, matches, orderQuestions, UNKNOWN_EXAM, type Filter, type Question, type QuestionMapModel, type Section } from "./question-map-model";
import "./question-map.css";

const TWO_COLUMNS = 640; // width of this view, not of the window: the contents rail and the demo panel take space too
const isFiltered = (filter: Filter) => Object.values(filter).some(Boolean);
const examLabel = (question: Question) => question.exam ? [question.exam, question.year].filter(Boolean).join(" ") : UNKNOWN_EXAM;

function isVisible(map: QuestionMapModel, id: string, filter: Filter) {
  const question = map.questions.find((item) => item.id === id);
  if (question) return matches(question, filter);
  const material = map.sections.find((item) => item.id === id)?.material;
  return !material || !isFiltered(filter) || groupQuestions(map, filter).some((group) => group.material === material && group.questions.length > 0);
}

/** Left and right scroll a wide table or formula when the focus is inside one, so they must not change the question. */
function scrollsSideways(element: Element | null) {
  for (let node = element; node; node = node.parentElement) if (node.scrollWidth > node.clientWidth && /auto|scroll/.test(getComputedStyle(node).overflowX)) return true;
  return false;
}

function Popup({ title, ref, children, footer }: { title: string; ref: Ref<HTMLDialogElement>; children: ReactNode; footer?: ReactNode }) {
  // Keys stay inside the popup: the page has its own Escape, "/" and arrow shortcuts.
  return <dialog ref={ref} className="question-popup" aria-label={title} onKeyDown={(event) => event.stopPropagation()} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
    <header><h2>{title}</h2><button type="button" aria-label="Tutup" onClick={(event) => event.currentTarget.closest("dialog")!.close()}><X aria-hidden /></button></header>
    {children}
    {footer && <footer>{footer}</footer>}
  </dialog>;
}

interface QuestionMapProps {
  title: string;
  documentModel: ReaderDocument;
  fragment: string;
  base: string;
  fullMode: boolean;
  onOpen: (id: string, replace?: boolean) => void;
  onContentClick: (event: MouseEvent<HTMLDivElement>) => void;
}

export function QuestionMap({ title, documentModel, fragment, base, fullMode, onOpen, onContentClick }: QuestionMapProps) {
  const map = useMemo(() => buildQuestionMap(documentModel), [documentModel]);
  const options = useMemo(() => filterOptions(map), [map]);
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const [wide, setWide] = useState(true);
  const [listOpen, setListOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const filterRef = useRef<HTMLDialogElement>(null);
  const summaryRef = useRef<HTMLDialogElement>(null);
  const layersOpened = useRef(false);

  const order = orderQuestions(map, filter);
  const groups = groupQuestions(map, filter);
  const filtered = isFiltered(filter);
  // A fragment that is not part of the note, such as the skip link, keeps the current question.
  const target = map.targets.get(fragment);
  const [lastTarget, setLastTarget] = useState(target);
  if (target && target !== lastTarget) { setLastTarget(target); setListOpen(false); }
  const activeId = target ?? lastTarget ?? order[0]?.id ?? map.sections[0]?.id;
  const question = map.questions.find((item) => item.id === activeId);
  const active: Question | Section | undefined = question ?? map.sections.find((item) => item.id === activeId);
  const position = question ? order.indexOf(question) : -1;
  // From a section, "next" is the first question of its material.
  const start = position >= 0 ? position : Math.max(0, order.findIndex((item) => item.material === active?.material));
  const previous = order[start - 1];
  const next = position >= 0 ? order[position + 1] : order[start];

  useLayoutEffect(() => {
    const root = rootRef.current!;
    const measure = () => setWide(root.clientWidth >= TWO_COLUMNS);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  // A link or a search result may name a question that the filter hides: the filter gives way.
  useEffect(() => {
    const reveal = () => {
      const raw = location.hash.slice(1);
      let name = raw;
      try { name = decodeURIComponent(raw); } catch { /* malformed escape: use the raw text */ }
      const id = map.targets.get(name) ?? map.targets.get(`user-content-${name}`);
      if (id) setFilter((current) => isVisible(map, id, current) ? current : EMPTY_FILTER);
    };
    window.addEventListener("popstate", reveal);
    window.addEventListener("hashchange", reveal);
    return () => { window.removeEventListener("popstate", reveal); window.removeEventListener("hashchange", reveal); };
  }, [map]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (stage && (fullMode || layersOpened.current)) setLayerFolds(stage, fullMode);
    layersOpened.current = fullMode;
  }, [activeId, fullMode]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const heading = headingRef.current;
    if (!target || !stage || !heading) return;
    const named = document.getElementById(fragment);
    if (named && named !== heading && stage.contains(named)) {
      for (let parent: HTMLElement | null = named; parent && parent !== stage; parent = parent.parentElement) if (parent instanceof HTMLDetailsElement) parent.open = true;
      named.tabIndex = -1;
      named.scrollIntoView({ block: "start", behavior: "instant" });
      named.focus({ preventScroll: true });
      return;
    }
    const visibleFrom = parseFloat(getComputedStyle(stage).scrollMarginTop) || 0;
    if (stage.getBoundingClientRect().top < visibleFrom - 1 || heading.getBoundingClientRect().top > window.innerHeight * .6) stage.scrollIntoView({ block: "start", behavior: "instant" });
    heading.focus({ preventScroll: true });
  }, [fragment, target]);

  useLayoutEffect(() => {
    const list = listRef.current;
    const rows = [...list?.querySelectorAll<HTMLElement>("[aria-current]") ?? []];
    if (!list || !wide || !rows.length) return;
    const box = list.getBoundingClientRect();
    const inView = (row: HTMLElement) => { const rect = row.getBoundingClientRect(); return rect.top >= box.top && rect.bottom <= box.bottom; };
    if (rows.some(inView)) return;
    const row = rows.find((item) => item.dataset.own) ?? rows[0]!;
    list.scrollTop += row.getBoundingClientRect().top - box.top - list.clientHeight / 2;
  }, [activeId, filter, wide]);

  useEffect(() => {
    const step = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || document.querySelector("dialog[open]")) return;
      const destination = event.key === "ArrowLeft" ? previous : event.key === "ArrowRight" ? next : undefined;
      const element = event.target instanceof Element ? event.target : null;
      if (!destination || element?.closest("input, textarea, select, [contenteditable], .demo-dock") || scrollsSideways(element)) return;
      event.preventDefault();
      onOpen(destination.id);
    };
    window.addEventListener("keydown", step);
    return () => window.removeEventListener("keydown", step);
  });

  function changeFilter(change: Partial<Filter>) {
    const value = { ...filter, ...change };
    setFilter(value);
    const first = orderQuestions(map, value)[0];
    if (first && isFiltered(value) && !(question && matches(question, value))) onOpen(first.id, true);
  }
  function openFromSummary(exam: string, material: string) {
    const value = { ...filter, exam, material };
    summaryRef.current!.close();
    setFilter(value);
    onOpen(orderQuestions(map, value)[0]!.id);
  }

  const activeFilters = Object.values(filter).filter(Boolean);
  const select = (key: "material" | "year" | "form", label: string, all: string, values: string[]) => <label>{label}<select value={filter[key]} onChange={(event) => changeFilter({ [key]: event.target.value })}><option value="">{all}</option>{values.map((value) => <option key={value}>{value}</option>)}</select></label>;
  const examCount = (exam: string) => orderQuestions(map, { ...filter, exam }).length;
  const row = (item: Question | Section, meta?: string, own = true) => <a key={item.id} href={`${base}#${item.id}`} aria-current={item.id === activeId ? "true" : undefined} data-own={own || undefined}>{item.heading}{meta && <small>{meta}</small>}</a>;
  const guides = (material?: string) => map.sections.filter((section) => section.material === material).map((section) => row(section));

  return <div className="question-map" ref={rootRef} data-wide={wide || undefined}>
    <header className="question-head">
      <div><h1>{title}</h1><p aria-live="polite">{filtered ? activeFilters.join(", ") : "Semua materi dan ujian"}: {order.length} soal</p></div>
      <div className="question-tools">
        <Button aria-haspopup="dialog" aria-pressed={filtered} onClick={() => filterRef.current!.showModal()}>Filter{filtered && <span className="question-count">{activeFilters.length}</span>}</Button>
        <Button aria-haspopup="dialog" onClick={() => summaryRef.current!.showModal()}>Ringkasan</Button>
      </div>
    </header>
    {filtered && !order.length ? <p className="question-empty">Tidak ada soal yang cocok dengan filter ini.</p> : <div className="question-split">
      <details className="question-list" open={wide || listOpen} onToggle={(event) => { if (!wide) setListOpen(event.currentTarget.open); }}>
        <summary>Daftar soal ({order.length})</summary>
        <nav ref={listRef} aria-label="Daftar soal">
          {guides()}
          {groups.map((group) => (group.questions.length > 0 || (!filtered && map.sections.some((section) => section.material === group.material))) && <section key={group.material} aria-label={group.material}>
            <h2>{group.material}</h2>
            {guides(group.material)}
            {group.questions.map((item) => row(item, examLabel(item), item.material === group.material))}
          </section>)}
        </nav>
      </details>
      {active && <article key={active.id} className="horus-reading question-stage" ref={stageRef} onClick={onContentClick}>
        {question ? <p className="question-meta">{[question.material, ...question.others, examLabel(question), question.form.toLowerCase()].filter(Boolean).join(", ")}</p> : active.material && <p className="question-meta">{active.material}</p>}
        <h2 id={active.id} ref={headingRef} tabIndex={-1}>{active.heading}</h2>
        {active.body}
        <ViewerPager label="Navigasi soal" previous={{ disabled: !previous, onClick: () => onOpen(previous!.id), children: "Sebelumnya" }} next={{ disabled: !next, onClick: () => onOpen(next!.id), children: "Berikutnya" }}>{position >= 0 && `Soal ${position + 1} dari ${order.length}`}</ViewerPager>
      </article>}
    </div>}
    <Popup title="Filter soal" ref={filterRef} footer={<><Button disabled={!filtered} onClick={() => setFilter(EMPTY_FILTER)}>Hapus filter</Button><Button className="question-apply" onClick={() => filterRef.current!.close()}>{order.length ? `Tampilkan ${order.length} soal` : "Tutup"}</Button></>}>
      <div className="question-fields">
        <fieldset><legend>Jenis ujian</legend><div>{["", ...options.exams].map((exam) => <Button key={exam} aria-pressed={filter.exam === exam} onClick={() => changeFilter({ exam })}>{exam || "Semua"}<span className="question-count">{examCount(exam)}</span></Button>)}</div></fieldset>
        {select("material", "Materi", "Semua materi", options.materials)}
        {select("year", "Tahun", "Semua tahun", options.years)}
        {select("form", "Bentuk soal", "Semua bentuk", options.forms)}
      </div>
    </Popup>
    <Popup title="Ringkasan jumlah soal" ref={summaryRef}><Summary map={map} filter={filter} exams={options.exams} materials={options.materials} onPick={openFromSummary} /></Popup>
  </div>;
}

function Summary({ map, filter, exams, materials, onPick }: { map: QuestionMapModel; filter: Filter; exams: string[]; materials: string[]; onPick: (exam: string, material: string) => void }) {
  const count = (exam: string, material: string) => orderQuestions(map, { ...filter, exam, material }).length;
  const cell = (exam: string, material: string, label?: string) => {
    const total = count(exam, material);
    return <button type="button" disabled={!total} aria-pressed={filter.exam === exam && filter.material === material} aria-label={`${material || "Semua materi"}, ${exam || "semua ujian"}, ${total} soal`} onClick={() => onPick(exam, material)}>{label ?? total}</button>;
  };
  return <div className="question-matrix"><table>
    <thead><tr><th scope="col">Materi</th>{exams.map((exam) => <th scope="col" key={exam}>{cell(exam, "", exam)}</th>)}<th scope="col">Jumlah</th></tr></thead>
    <tbody>{materials.map((material) => <tr key={material}><th scope="row">{cell("", material, material)}</th>{exams.map((exam) => <td key={exam}>{cell(exam, material)}</td>)}<td>{count("", material)}</td></tr>)}</tbody>
    <tfoot><tr><th scope="row">Jumlah</th>{exams.map((exam) => <td key={exam}>{count(exam, "")}</td>)}<td>{count("", "")}</td></tr></tfoot>
  </table></div>;
}
