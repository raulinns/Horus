export const meta = { title: "Strategi missing value" };

const NAMES = ["Outlook", "Temperature", "Humidity", "Wind"];
const ROWS = [
  ["Sunny", "Hot", "High", "Weak", "No"], ["Sunny", "Hot", "High", "Strong", "No"], ["Overcast", "Hot", "High", "Weak", "Yes"],
  ["Rain", "Mild", "High", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Weak", "Yes"], ["Rain", "Cool", "Normal", "Strong", "No"],
  ["Overcast", "Cool", "Normal", "Strong", "Yes"], ["Sunny", "Mild", "High", "Weak", "No"], ["Sunny", "Cool", "Normal", "Weak", "Yes"],
  ["Rain", "Mild", "Normal", "Weak", "Yes"], ["Sunny", "Mild", "Normal", "Strong", "Yes"], ["Overcast", "Mild", "High", "Strong", "Yes"],
  ["Overcast", "Hot", "Normal", "Weak", "Yes"], ["Rain", "Mild", "High", "Strong", "No"],
];
const STRATEGIES = {
  common: "Strategi 1: nilai paling umum di antara contoh lain",
  sameclass: "Strategi 2: nilai paling umum di antara contoh sekelas",
  fraction: "Strategi 3: bobot probabilitas tiap nilai (C4.5)",
};
const PRESETS = {
  a: { label: "D14, Humidity, strategi 3", row: "14", attr: "2", strategy: "fraction" },
  b: { label: "D9, Humidity, strategi 2", row: "9", attr: "2", strategy: "sameclass" },
  c: { label: "D1, Outlook, strategi 1", row: "1", attr: "0", strategy: "common" },
};
const fmt = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(".", ",");

// Entropi dari jumlah kelas berbobot.
function entropyW(counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  if (n <= 1e-12) return 0;
  return -counts.reduce((sum, c) => (c > 1e-12 ? sum + (c / n) * Math.log2(c / n) : sum), 0);
}
const CLASSES = ["No", "Yes"];
function gainWeighted(entries, attr) {
  // entries: {value, label, w}; kembalikan gain berbobot dan tabel cabang.
  const known = entries.filter((e) => e.value !== null);
  const values = [...new Set(ROWS.map((r) => r[attr]))].sort();
  const classCounts = (list) => CLASSES.map((c) => list.filter((e) => e.label === c).reduce((sum, e) => sum + e.w, 0));
  const totalAll = entries.reduce((sum, e) => sum + e.w, 0);
  const totalKnown = known.reduce((sum, e) => sum + e.w, 0);
  const base = entropyW(classCounts(known));
  let remainder = 0;
  const branches = values.map((v) => {
    const inBranch = known.filter((e) => e.value === v);
    const counts = classCounts(inBranch);
    const w = counts.reduce((a, b) => a + b, 0);
    remainder += (w / totalKnown) * entropyW(counts);
    return { value: v, counts, w };
  });
  return { base, gain: (totalKnown / totalAll) * (base - remainder), branches, fraction: totalKnown / totalAll };
}

function run(rowIndex, attr, strategy) {
  const target = ROWS[rowIndex];
  const others = ROWS.filter((_, i) => i !== rowIndex);
  const values = [...new Set(ROWS.map((r) => r[attr]))].sort();
  const mostCommon = (list) => {
    const c = {};
    for (const r of list) c[r[attr]] = (c[r[attr]] || 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  };
  const reference = gainWeighted(ROWS.map((r) => ({ value: r[attr], label: r[4], w: 1 })), attr);
  const entries = ROWS.map((r, i) => ({ value: r[attr], label: r[4], w: 1, hidden: i === rowIndex }));
  let note;
  if (strategy === "common" || strategy === "sameclass") {
    const pool = strategy === "common" ? others : others.filter((r) => r[4] === target[4]);
    const fill = mostCommon(pool);
    entries[rowIndex].value = fill;
    note = `Nilai ${NAMES[attr]} untuk D${rowIndex + 1} diisi ${fill} (${strategy === "common" ? `paling umum di ${others.length} contoh lain` : `paling umum di ${pool.length} contoh lain berkelas ${target[4]}`}).`;
    const result = gainWeighted(entries, attr);
    return { reference, result, note, rows: result.branches.map((b) => [b.value, ...b.counts.map((c) => fmt(c)), fmt(b.w)]), filled: fill };
  }
  const counts = values.map((v) => others.filter((r) => r[attr] === v).length);
  const probs = counts.map((c) => c / others.length);
  const knownEntries = entries.filter((_, i) => i !== rowIndex);
  const result = gainWeighted([...knownEntries, { value: null, label: target[4], w: 1 }], attr);
  // Contoh hilang disebar ke setiap cabang dengan bobot p_i.
  const rows = values.map((v, i) => {
    const b = result.branches.find((x) => x.value === v);
    const extra = CLASSES.map((c) => (c === target[4] ? probs[i] : 0));
    const total = b.counts.map((c, j) => c + extra[j]);
    return [v, ...total.map(fmt), fmt(total.reduce((a, c) => a + c, 0)), `p = ${counts[i]}/${others.length} = ${fmt(probs[i])}`];
  });
  note = `D${rowIndex + 1} (kelas ${target[4]}) disebar ke setiap cabang ${NAMES[attr]} dengan bobot ${values.map((v, i) => `${v}: ${counts[i]}/${others.length}`).join(", ")}. Gain dihitung dari ${others.length} contoh yang nilainya diketahui, lalu dikalikan ${others.length}/${ROWS.length}.`;
  return { reference, result, note, rows, fractional: true };
}

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Strategi missing value",
    summary: "Sembunyikan satu nilai attribute pada data Play Tennis dan bandingkan tiga strategi pengisiannya.",
    purpose: "Memahami bahwa strategi penanganan missing value mengubah jumlah contoh per cabang dan karenanya mengubah information gain.",
    algorithm: [
      "Pilih satu contoh dan satu attribute; nilai attribute itu dianggap hilang.",
      "Strategi 1 mengisi nilai paling umum di antara 13 contoh lain; strategi 2 memakai nilai paling umum di antara contoh lain yang sekelas.",
      "Strategi 3 menyebar contoh ke setiap cabang dengan bobot p_i, yaitu proporsi tiap nilai di antara 13 contoh yang diketahui.",
      "Hitung Gain dari contoh yang nilainya diketahui, dikalikan proporsi contoh yang diketahui (strategi 3), lalu bandingkan dengan gain data lengkap.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi semua kontrol dan langsung menghitung."],
      ["Contoh yang disembunyikan", "bilangan bulat 1–14 (D1–D14)."],
      ["Attribute", "Outlook, Temperature, Humidity, atau Wind."],
      ["Strategi", "salah satu dari tiga strategi pada slide."],
    ],
    assumptions: [
      "Gain dihitung pada root, dengan seluruh 14 contoh.",
      "Tie pada 'nilai paling umum' dipecahkan dengan urutan alfabet.",
      "Pada strategi 3, entropi dan cabang dihitung dari contoh yang diketahui, lalu gain dikalikan proporsi contoh yang diketahui, seperti rumus pada slide.",
      "Strategi 2 memakai kelas contoh yang hilang, sehingga tidak dapat dipakai untuk instance baru yang kelasnya belum diketahui.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const rowInput = h("input", { type: "text", inputmode: "numeric", value: "14" });
  const attr = h("select", null, ...NAMES.map((name, i) => h("option", { value: String(i), text: name, selected: i === 2 })));
  const strategy = h("select", null, ...Object.entries(STRATEGIES).map(([value, label]) => h("option", { value, text: label, selected: value === "fraction" })));
  const error = ctx.errorBox();
  const status = ctx.status();
  const results = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

  const draw = (info) => {
    const items = [["Data lengkap", info.reference.gain], ["Setelah strategi", info.result.gain]];
    const width = 460, left = 130, top = Math.max(info.reference.gain, info.result.gain, 1e-9);
    const parts = [];
    items.forEach(([name, value], i) => {
      const y = 16 + i * 30, len = (value / top) * (width - left - 70);
      parts.push(s("text", { x: left - 6, y: y + 13, "text-anchor": "end", "font-size": 12, fill: "currentColor", text: name }));
      parts.push(s("rect", { x: left, y: y + 1, width: Math.max(1, len), height: 16, fill: "none", stroke: "currentColor", "stroke-width": 1.5 }));
      parts.push(s("text", { x: left + len + 6, y: y + 13, "font-size": 12, fill: "currentColor", text: fmt(value) }));
    });
    return [s("svg", { viewBox: `0 0 ${width} 84`, width, height: 84, role: "img", "aria-label": "Perbandingan gain data lengkap dan gain setelah strategi missing value. Rincian ada pada teks di bawah gambar." }, ...parts),
      `Gain data lengkap ${fmt(info.reference.gain)}; gain setelah strategi ${fmt(info.result.gain)}.`];
  };
  const clear = (text) => { error.hide(); status.set(text); results.replaceChildren(); diagram.set(empty(), ""); };
  const compute = () => ctx.guard(error, () => {
    const n = Number(rowInput.value);
    if (rowInput.value.trim() === "" || !Number.isInteger(n) || n < 1 || n > 14) throw new Error("Masukkan nomor contoh bilangan bulat 1–14.");
    const a = Number(attr.value);
    const info = run(n - 1, a, strategy.value);
    status.set(`${info.note} Gain(S, ${NAMES[a]}) = ${fmt(info.result.gain)} (data lengkap: ${fmt(info.reference.gain)}).`);
    const head = info.fractional ? ["Nilai", "Bobot No", "Bobot Yes", "Total bobot", "Proporsi penyebaran"] : ["Nilai", "No", "Yes", "Total"];
    results.replaceChildren(ctx.table(head, info.rows));
    const [svg, text] = draw(info);
    diagram.set(svg, text);
  });
  preset.addEventListener("change", () => {
    const p = PRESETS[preset.value];
    rowInput.value = p.row; attr.value = p.attr; strategy.value = p.strategy;
    compute();
  });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Contoh yang disembunyikan (1–14)", rowInput), ctx.field("Attribute", attr), ctx.field("Strategi", strategy)),
    ctx.actions("Hitung gain", () => { form.reset(); preset.value = "a"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); compute(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, results, diagram.el));
}
