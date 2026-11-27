export const meta = { title: "ID3: entropy dan information gain" };

const ATTRS_TENNIS = ["Outlook", "Temperature", "Humidity", "Wind"];
const TENNIS = [
  ["Sunny", "Hot", "High", "Weak", "No"], ["Sunny", "Hot", "High", "Strong", "No"], ["Overcast", "Hot", "High", "Weak", "Yes"],
  ["Rain", "Mild", "High", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"],
  ["Overcast", "Cool", "Normal", "Strong", "Yes"], ["Sunny", "Mild", "High", "Weak", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"],
  ["Rain", "Mild", "Normal", "Weak", "Yes"], ["Sunny", "Mild", "Normal", "Strong", "Yes"], ["Overcast", "Mild", "High", "Strong", "Yes"],
  ["Overcast", "Hot", "Normal", "Weak", "Yes"], ["Rain", "Mild", "High", "Strong", "No"],
];
const ATTRS_DINE = ["Food quality", "Service speed", "Price range"];
const DINE = [
  ["Good", "Strong", "Proper", "Yes"], ["Good", "Moderate", "Proper", "Yes"], ["Good", "Moderate", "Unsuitable", "Yes"], ["Good", "Weak", "Unsuitable", "No"],
  ["Average", "Strong", "Proper", "Yes"], ["Average", "Moderate", "Proper", "Yes"], ["Average", "Moderate", "Unsuitable", "Yes"], ["Average", "Weak", "Unsuitable", "No"],
  ["Poor", "Strong", "Proper", "Yes"], ["Poor", "Moderate", "Unsuitable", "No"], ["Poor", "Weak", "Proper", "Yes"],
];
const DATASETS = {
  tennis: { label: "Play Tennis (14 contoh)", attrs: ATTRS_TENNIS, rows: TENNIS, prefix: "D" },
  dine: { label: "Dining out (11 contoh)", attrs: ATTRS_DINE, rows: DINE, prefix: "P" },
};
const fmt = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(".", ",");

function entropy(labels) {
  const n = labels.length;
  if (n === 0) return 0;
  const counts = {};
  for (const l of labels) counts[l] = (counts[l] || 0) + 1;
  return -Object.values(counts).reduce((sum, c) => sum + (c / n) * Math.log2(c / n), 0);
}
function majority(labels) {
  const counts = {};
  for (const l of labels) counts[l] = (counts[l] || 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
}
function countText(labels) {
  const c = {};
  for (const l of labels) c[l] = (c[l] || 0) + 1;
  return Object.entries(c).sort().map(([k, v]) => `${v} ${k}`).join(", ") || "kosong";
}

function build(data, criterion, maxDepth) {
  const nAttr = data.attrs.length;
  const domains = data.attrs.map((_, a) => [...new Set(data.rows.map((r) => r[a]))]);
  const labelOf = (i) => data.rows[i][nAttr];
  const nodes = [];
  const grow = (idx, free, parentMajority, via, depth) => {
    const node = { idx, via, depth, children: [], order: -1 };
    nodes.push(node);
    const labels = idx.map(labelOf);
    node.counts = countText(labels);
    node.h = entropy(labels);
    if (idx.length === 0) { node.leaf = parentMajority; node.reason = "tidak ada contoh: kelas mayoritas node induk"; return node; }
    if (new Set(labels).size === 1) { node.leaf = labels[0]; node.reason = "semua contoh berkelas sama"; return node; }
    if (free.length === 0) { node.leaf = majority(labels); node.reason = "attribute habis: kelas mayoritas"; return node; }
    if (depth >= maxDepth) { node.leaf = majority(labels); node.reason = `batas kedalaman ${maxDepth} tercapai: kelas mayoritas`; return node; }
    node.scores = free.map((a) => {
      let remainder = 0, split = 0;
      for (const v of domains[a]) {
        const sub = idx.filter((i) => data.rows[i][a] === v);
        const p = sub.length / idx.length;
        remainder += p * entropy(sub.map(labelOf));
        if (p > 0) split -= p * Math.log2(p);
      }
      const gain = node.h - remainder;
      const ratio = split > 1e-12 ? gain / split : 0;
      return { a, gain, split, ratio, score: criterion === "ratio" ? ratio : gain };
    });
    let best = node.scores[0];
    for (const s of node.scores) if (s.score > best.score + 1e-12) best = s;
    node.best = best.a;
    const rest = free.filter((a) => a !== best.a);
    const mj = majority(labels);
    for (const v of domains[best.a]) {
      const child = grow(idx.filter((i) => data.rows[i][best.a] === v), rest, mj, v, depth + 1);
      node.children.push(child);
    }
    return node;
  };
  const root = grow(data.rows.map((_, i) => i), data.attrs.map((_, a) => a), "", "", 0);
  nodes.forEach((n, i) => { n.order = i; });
  return { root, nodes };
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "ID3: entropy dan information gain",
    summary: "Telusuri bagaimana ID3 memilih attribute pada setiap node dan membangun pohon langkah demi langkah.",
    purpose: "Memahami bahwa gain dihitung ulang pada setiap node dari contoh yang tiba di node itu, dan bahwa kriteria pemilihan (gain atau gain ratio) memengaruhi bentuk pohon.",
    algorithm: [
      "Pada node, hitung entropy H(S) = -jumlah p log2 p dari kelas contoh yang tiba di node.",
      "Jika contoh kosong, berkelas sama, atau attribute habis, buat leaf (aturan ID3 pada materi).",
      "Selain itu, hitung Gain(S,A) = H(S) - jumlah (|Sv|/|S|) H(Sv) untuk setiap attribute yang belum dipakai pada jalur ini.",
      "Pilih attribute dengan skor terbesar, buat satu cabang untuk setiap nilainya, lalu ulangi pada setiap cabang (urutan pra-order).",
    ],
    controls: [
      ["Data", "Play Tennis (14 contoh) atau Dining out (11 contoh); data tetap, tidak dapat diubah."],
      ["Kriteria", "Information gain (ID3) atau gain ratio = Gain / SplitInfo (C4.5)."],
      ["Kedalaman maksimum", "bilangan bulat 1–5; node pada kedalaman ini menjadi leaf kelas mayoritas (pre-pruning). Root berkedalaman 0; nilai 5 berarti tanpa batas pada data ini."],
      ["Posisi langkah", "Satu langkah = satu node diproses; tombol Sebelumnya/Berikutnya atau panah kiri/kanan."],
    ],
    assumptions: [
      "Atribut hanya bernilai discrete; nilai yang tidak muncul pada subset tetap dibuatkan cabang dari domain data penuh.",
      "Tie antar-attribute dipecahkan dengan urutan attribute pada tabel; tie kelas mayoritas dipecahkan dengan urutan alfabet (slide memilih acak).",
      "Pada gain ratio, attribute dengan SplitInfo nol diberi rasio 0.",
      "Batas kedalaman diperiksa setelah tiga aturan leaf ID3; leaf yang terbentuk karenanya dapat masih bercampur.",
      "Nilai dibulatkan ke tiga desimal hanya pada tampilan.",
    ],
  });

  const dataset = h("select", { "data-role": "preset" }, ...Object.entries(DATASETS).map(([value, d]) => h("option", { value, text: d.label })));
  const criterion = h("select", null, h("option", { value: "gain", text: "Information gain (ID3)" }), h("option", { value: "ratio", text: "Gain ratio (C4.5)" }));
  const depthInput = h("input", { type: "text", inputmode: "numeric", value: "5" });
  const error = ctx.errorBox();
  const status = ctx.status();
  const detail = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

  const layout = (tree) => {
    let leaf = 0;
    const place = (n) => {
      if (n.children.length === 0) { n.x = leaf++; } else { n.children.forEach(place); n.x = (n.children[0].x + n.children[n.children.length - 1].x) / 2; }
    };
    place(tree.root);
    return leaf;
  };
  const drawTree = (tree, leaves, current) => {
    const unit = 112, boxW = 104, boxH = 34, gapY = 70;
    const maxDepth = Math.max(...tree.nodes.map((n) => n.depth));
    const width = Math.max(320, leaves * unit + 16), height = (maxDepth + 1) * gapY + 20;
    const label = (n) => (n.order > current ? "?" : n.leaf !== undefined ? n.leaf : data().attrs[n.best]);
    const parts = [];
    for (const n of tree.nodes) for (const c of n.children) {
      const x1 = n.x * unit + 8 + unit / 2, y1 = n.depth * gapY + 10 + boxH, x2 = c.x * unit + 8 + unit / 2, y2 = c.depth * gapY + 10;
      const shown = c.order <= current || n.order <= current;
      if (n.order > current) continue;
      parts.push(s("line", { x1, y1, x2, y2, stroke: "currentColor", "stroke-width": 1.2, "stroke-dasharray": shown && c.order <= current ? null : "4 3" }));
      parts.push(s("text", { x: (x1 + x2) / 2 + 4, y: (y1 + y2) / 2, "font-size": 12, fill: "currentColor", text: c.via }));
    }
    for (const n of tree.nodes) {
      if (n.order > current && !(tree.nodes.some((p) => p.children.includes(n) && p.order <= current))) continue;
      const cx = n.x * unit + 8 + unit / 2, y = n.depth * gapY + 10;
      parts.push(s("rect", { x: cx - boxW / 2, y, width: boxW, height: boxH, rx: n.leaf !== undefined && n.order <= current ? 17 : 5, fill: "none", stroke: "currentColor", "stroke-width": n.order === current ? 3 : 1.2, "stroke-dasharray": n.order > current ? "4 3" : null }));
      parts.push(s("text", { x: cx, y: y + 22, "text-anchor": "middle", "font-size": 13, fill: "currentColor", text: label(n) }));
    }
    return s("svg", { viewBox: `0 0 ${width} ${height}`, width, height, role: "img", "aria-label": "Pohon keputusan yang sedang dibangun. Rincian setiap node ada pada teks di bawah gambar." }, ...parts);
  };
  const data = () => DATASETS[dataset.value];
  let current = null;
  const names = (n) => n.idx.map((i) => `${data().prefix}${i + 1}`).join(", ") || "tidak ada";
  const path = (tree, target) => {
    const find = (n, trail) => {
      if (n === target) return trail;
      for (const c of n.children) { const r = find(c, [...trail, `${data().attrs[n.best]} = ${c.via}`]); if (r) return r; }
      return null;
    };
    return (find(tree.root, []) || []).join(" dan ") || "root";
  };
  const stepper = ctx.stepper((frame) => {
    const n = frame;
    const tree = current;
    const lines = [`Node ${n.order + 1} (${path(tree, n)}): ${n.idx.length} contoh (${n.counts}); H = ${fmt(n.h)}.`];
    if (n.leaf !== undefined) lines.push(`Leaf ${n.leaf}: ${n.reason}.`);
    else lines.push(`Dipilih ${data().attrs[n.best]} dengan ${criterion.value === "ratio" ? "gain ratio" : "gain"} terbesar.`);
    status.set(lines.join(" "));
    const rows = n.scores ? n.scores.map((sc) => [data().attrs[sc.a], fmt(sc.gain), fmt(sc.split), fmt(sc.ratio), sc.a === n.best ? "Dipilih" : ""]) : [];
    detail.replaceChildren(
      h("p", { class: "demo-small", text: `Contoh di node: ${names(n)}.` }),
      rows.length ? ctx.table(["Attribute", "Gain", "SplitInfo", "Gain ratio", "Keputusan"], rows) : h("p", { class: "demo-small", text: "Node ini leaf, tidak ada attribute yang dihitung." }),
    );
    diagram.set(drawTree(tree, tree.leaves, n.order), `Pohon setelah node ${n.order + 1} diproses. ${tree.nodes.filter((x) => x.order <= n.order).map((x) => `Node ${x.order + 1}: ${x.leaf !== undefined ? "leaf " + x.leaf : data().attrs[x.best]}`).join("; ")}.`);
  });

  const clear = (text) => { stepper.clear(); error.hide(); status.set(text); detail.replaceChildren(); diagram.set(empty(), ""); current = null; };
  const run = () => ctx.guard(error, () => {
    const maxDepth = Number(depthInput.value);
    if (depthInput.value.trim() === "" || !Number.isInteger(maxDepth) || maxDepth < 1 || maxDepth > 5) throw new Error("Masukkan kedalaman maksimum bilangan bulat 1–5.");
    const tree = build(data(), criterion.value, maxDepth);
    tree.leaves = layout(tree);
    current = tree;
    stepper.load(tree.nodes, 0);
  });
  dataset.addEventListener("change", () => run());
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Data", dataset), ctx.field("Kriteria pemilihan attribute", criterion), ctx.field("Kedalaman maksimum (1–5)", depthInput)),
    ctx.actions("Bangun pohon", () => { form.reset(); dataset.value = "tennis"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== dataset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, detail, diagram.el));
}
