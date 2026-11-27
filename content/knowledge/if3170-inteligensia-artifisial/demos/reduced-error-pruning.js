export const meta = { title: "Reduced-error pruning" };

// Pohon Play Tennis yang overfit karena contoh noisy D15 (Sunny, Hot, Normal, Strong, No).
const TRAIN = [
  ["Sunny", "Hot", "High", "Weak", "No"], ["Sunny", "Hot", "High", "Strong", "No"], ["Overcast", "Hot", "High", "Weak", "Yes"],
  ["Rain", "Mild", "High", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"],
  ["Overcast", "Cool", "Normal", "Strong", "Yes"], ["Sunny", "Mild", "High", "Weak", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"],
  ["Rain", "Mild", "Normal", "Weak", "Yes"], ["Sunny", "Mild", "Normal", "Strong", "Yes"], ["Overcast", "Mild", "High", "Strong", "Yes"],
  ["Overcast", "Hot", "Normal", "Weak", "Yes"], ["Rain", "Mild", "High", "Strong", "No"], ["Sunny", "Hot", "Normal", "Strong", "No"],
];
const ATTRS = ["Outlook", "Temperature", "Humidity", "Wind"];
const TREE = {
  id: "Outlook", attr: 0, kids: [
    ["Sunny", { id: "Humidity", attr: 2, kids: [["High", "No"], ["Normal", { id: "Temperature", attr: 1, kids: [["Hot", "No"], ["Mild", "Yes"], ["Cool", "Yes"]] }]] }],
    ["Overcast", "Yes"],
    ["Rain", { id: "Wind", attr: 3, kids: [["Weak", "Yes"], ["Strong", "No"]] }],
  ],
};
const VALIDATION = {
  a: { label: "Validasi A (cabang Temperature menyesatkan)", rows: [
    ["Sunny", "Hot", "Normal", "Weak", "Yes"], ["Sunny", "Hot", "Normal", "Strong", "Yes"], ["Sunny", "Mild", "High", "Strong", "No"], ["Overcast", "Cool", "High", "Weak", "Yes"],
    ["Rain", "Mild", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"], ["Overcast", "Hot", "Normal", "Strong", "Yes"] ] },
  b: { label: "Validasi B (pohon sudah tepat)", rows: [
    ["Sunny", "Hot", "Normal", "Strong", "No"], ["Sunny", "Hot", "Normal", "Weak", "No"], ["Sunny", "Mild", "High", "Strong", "No"], ["Overcast", "Cool", "High", "Weak", "Yes"],
    ["Rain", "Mild", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"], ["Overcast", "Hot", "Normal", "Strong", "Yes"] ] },
  c: { label: "Validasi C (dua pemangkasan berturut-turut, ada tie)", rows: [
    ["Sunny", "Hot", "Normal", "Weak", "Yes"], ["Sunny", "Hot", "Normal", "Strong", "Yes"], ["Rain", "Mild", "Normal", "Strong", "Yes"], ["Rain", "Cool", "High", "Strong", "Yes"],
    ["Rain", "Mild", "High", "Weak", "Yes"], ["Sunny", "Mild", "High", "Strong", "No"], ["Sunny", "Hot", "High", "Weak", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"] ] },
};

const isLeaf = (node) => typeof node === "string";
const internal = (node, depth = 0, out = []) => {
  if (isLeaf(node)) return out;
  out.push({ node, depth });
  node.kids.forEach(([, child]) => internal(child, depth + 1, out));
  return out;
};
function majority(labels) {
  const c = {};
  for (const l of labels) c[l] = (c[l] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
}
// Kelas mayoritas training di setiap node internal.
function nodeMajority() {
  const map = {};
  const walk = (node, rows) => {
    if (isLeaf(node)) return;
    map[node.id] = majority(rows.map((r) => r[4]));
    for (const [value, child] of node.kids) walk(child, rows.filter((r) => r[node.attr] === value));
  };
  walk(TREE, TRAIN);
  return map;
}
const MAJ = nodeMajority();
function predict(node, row, pruned) {
  if (isLeaf(node)) return node;
  if (pruned.has(node.id)) return MAJ[node.id];
  const kid = node.kids.find(([v]) => v === row[node.attr]);
  return predict(kid[1], row, pruned);
}
const accuracy = (rows, pruned) => rows.filter((r) => predict(TREE, r, pruned) === r[4]).length;
// Node yang masih aktif (tidak berada di bawah node yang sudah dipangkas).
function active(node, pruned, depth = 0, out = []) {
  if (isLeaf(node) || pruned.has(node.id)) return out;
  out.push({ node, depth });
  node.kids.forEach(([, c]) => active(c, pruned, depth + 1, out));
  return out;
}

function simulate(rows, allowEqual, maxRounds) {
  const frames = [];
  let pruned = new Set();
  let acc = accuracy(rows, pruned);
  frames.push({ pruned: new Set(pruned), acc, candidates: [], text: `Awal: pohon penuh benar ${acc} dari ${rows.length} contoh validation.` });
  for (let round = 0; round < maxRounds; round += 1) {
    const cands = active(TREE, pruned).map(({ node, depth }, order) => {
      const next = new Set(pruned); next.add(node.id);
      return { id: node.id, depth, order, acc: accuracy(rows, next) };
    });
    if (cands.length === 0) break;
    const best = [...cands].sort((a, b) => b.acc - a.acc || b.depth - a.depth || a.order - b.order)[0];
    const accept = best.acc > acc || (allowEqual && best.acc === acc);
    if (!accept) {
      frames.push({ pruned: new Set(pruned), acc, candidates: cands, chosen: null, text: `Berhenti: pemangkasan terbaik (${best.id}) memberi ${best.acc} benar, ${best.acc < acc ? "lebih rendah dari" : "tidak lebih baik dari"} ${acc}.` });
      break;
    }
    pruned = new Set(pruned); pruned.add(best.id);
    frames.push({ pruned: new Set(pruned), acc: best.acc, candidates: cands, chosen: best.id, text: `Pangkas ${best.id}: ganti dengan leaf ${MAJ[best.id]}; benar ${acc} menjadi ${best.acc} dari ${rows.length}.` });
    acc = best.acc;
  }
  return frames;
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Reduced-error pruning",
    summary: "Pangkas pohon yang overfit secara greedy dengan memakai validation set.",
    purpose: "Memahami bahwa pemangkasan diterima hanya bila akurasi pada validation set tidak menurun, sehingga pohon yang kompleks karena noise menjadi lebih sederhana.",
    algorithm: [
      "Mulai dari pohon penuh yang ditumbuhkan dari 15 training example (14 contoh Play Tennis ditambah D15 yang noisy).",
      "Untuk setiap decision node yang masih aktif, ganti node itu (beserta subtree-nya) dengan leaf berisi kelas mayoritas training di node tersebut, lalu hitung akurasi pada validation set.",
      "Pilih pemangkasan dengan akurasi validation tertinggi; bila ada tie, pilih node yang paling dalam.",
      "Terima pemangkasan bila akurasi tidak menurun (atau harus naik, sesuai pilihan); ulangi sampai pemangkasan berikutnya merugikan.",
    ],
    controls: [
      ["Validation set", "Tiga set 8 contoh buatan penulis: A, B, atau C."],
      ["Putaran maksimum", "bilangan bulat 1–4; membatasi berapa kali pemangkasan diterima."],
      ["Terima akurasi sama", "Bila dicentang, pemangkasan yang akurasinya sama tetap diterima (pohon lebih sederhana)."],
      ["Posisi langkah", "Satu langkah = satu putaran pemangkasan; tombol Sebelumnya/Berikutnya atau panah kiri/kanan."],
    ],
    assumptions: [
      "Pohon dan training data tetap; hanya validation set dan aturan tie yang dapat diubah.",
      "Validation set dibuat penulis untuk demo, bukan dari slide, sehingga akurasinya hanya ilustrasi.",
      "Kelas mayoritas leaf pengganti dihitung dari training example yang melewati node itu; tidak ada tie pada pohon ini.",
      "Akurasi dihitung sebagai jumlah contoh validation yang diklasifikasikan benar.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(VALIDATION).map(([value, v]) => h("option", { value, text: v.label })));
  const equal = h("input", { type: "checkbox" });
  const rounds = h("input", { type: "text", inputmode: "numeric", value: "4" });
  const error = ctx.errorBox();
  const status = ctx.status();
  const detail = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

    const draw = (pruned, chosen) => {
    const unit = 104, boxW = 96, boxH = 32, gapY = 66;
    let leaf = 0;
    const items = [];
    const place = (node, depth, via) => {
      const shown = isLeaf(node) || pruned.has(node.id);
      const entry = { depth, via, label: isLeaf(node) ? node : pruned.has(node.id) ? MAJ[node.id] : ATTRS[node.attr], leaf: shown, cut: !isLeaf(node) && pruned.has(node.id), kids: [], id: isLeaf(node) ? null : node.id };
      items.push(entry);
      if (shown) entry.x = leaf++;
      else { node.kids.forEach(([v, c]) => entry.kids.push(place(c, depth + 1, v))); entry.x = (entry.kids[0].x + entry.kids[entry.kids.length - 1].x) / 2; }
      return entry;
    };
    place(TREE, 0, "");
    const maxDepth = Math.max(...items.map((i) => i.depth));
    const width = Math.max(320, leaf * unit + 16), height = (maxDepth + 1) * gapY + 20;
    const parts = [];
    for (const e of items) for (const k of e.kids) {
      const x1 = e.x * unit + 8 + unit / 2, y1 = e.depth * gapY + 10 + boxH, x2 = k.x * unit + 8 + unit / 2, y2 = k.depth * gapY + 10;
      parts.push(s("line", { x1, y1, x2, y2, stroke: "currentColor", "stroke-width": 1.2 }));
      parts.push(s("text", { x: (x1 + x2) / 2 + 4, y: (y1 + y2) / 2, "font-size": 12, fill: "currentColor", text: k.via }));
    }
    for (const e of items) {
      const cx = e.x * unit + 8 + unit / 2, y = e.depth * gapY + 10;
      parts.push(s("rect", { x: cx - boxW / 2, y, width: boxW, height: boxH, rx: e.leaf ? 16 : 5, fill: "none", stroke: "currentColor", "stroke-width": e.id === chosen ? 3 : 1.2, "stroke-dasharray": e.cut ? "5 3" : null }));
      parts.push(s("text", { x: cx, y: y + 21, "text-anchor": "middle", "font-size": 13, fill: "currentColor", text: e.cut ? `${e.label} (hasil pangkas)` : e.label }));
    }
    const text = `Pohon: ${items.filter((i) => !i.leaf).map((i) => i.label).join(", ") || "tidak ada decision node"}; leaf: ${items.filter((i) => i.leaf).map((i) => i.label).join(", ")}.`;
    return [s("svg", { viewBox: `0 0 ${width} ${height}`, width, height, role: "img", "aria-label": "Pohon keputusan setelah pemangkasan. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };
  let total = 0;
  const stepper = ctx.stepper((frame, index, count) => {
    status.set(`Langkah ${index} dari ${count - 1}. ${frame.text}`);
    detail.replaceChildren(
      frame.candidates.length
        ? ctx.table(["Node yang dipangkas", "Leaf pengganti", "Benar pada validation", "Keputusan"], frame.candidates.map((c) => [c.id, MAJ[c.id], `${c.acc} dari ${total}`, c.id === frame.chosen ? "Dipangkas" : ""]))
        : h("p", { class: "demo-small", text: `Akurasi awal: ${frame.acc} benar dari ${total}.` }),
    );
    const [svg, text] = draw(frame.pruned, frame.chosen);
    diagram.set(svg, text);
  });
  const clear = (text) => { stepper.clear(); error.hide(); status.set(text); detail.replaceChildren(); diagram.set(empty(), ""); };
  const run = () => ctx.guard(error, () => {
    const rows = VALIDATION[preset.value].rows;
    total = rows.length;
    const maxRounds = Number(rounds.value);
    if (rounds.value.trim() === "" || !Number.isInteger(maxRounds) || maxRounds < 1 || maxRounds > 4) throw new Error("Masukkan putaran maksimum bilangan bulat 1–4.");
    stepper.load(simulate(rows, equal.checked, maxRounds), 0);
  });
  preset.addEventListener("change", () => run());
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Validation set", preset), ctx.field("Putaran maksimum (1–4)", rounds), ctx.field("Terima pemangkasan dengan akurasi sama", equal)),
    ctx.actions("Pangkas pohon", () => { form.reset(); preset.value = "a"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, detail, diagram.el));
}
