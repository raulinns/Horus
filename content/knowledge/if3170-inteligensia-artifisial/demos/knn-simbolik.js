export const meta = { title: "kNN pada feature simbolik" };

const NAMES = ["Outlook", "Temperature", "Humidity", "Windy"];
const DOMAIN = [["Sunny", "Overcast", "Rain"], ["Hot", "Mild", "Cool"], ["High", "Normal"], ["True", "False"]];
// Windy True = Strong, False = Weak pada data Play Tennis.
const ROWS = [
  ["Sunny", "Hot", "High", "False", "No"], ["Sunny", "Hot", "High", "True", "No"], ["Overcast", "Hot", "High", "False", "Yes"],
  ["Rain", "Mild", "High", "False", "Yes"], ["Rain", "Cool", "Normal", "False", "Yes"], ["Rain", "Cool", "Normal", "True", "No"],
  ["Overcast", "Cool", "Normal", "True", "Yes"], ["Sunny", "Mild", "High", "False", "No"], ["Sunny", "Cool", "Normal", "False", "Yes"],
  ["Rain", "Mild", "Normal", "False", "Yes"], ["Sunny", "Mild", "Normal", "True", "Yes"], ["Overcast", "Mild", "High", "True", "Yes"],
  ["Overcast", "Hot", "Normal", "False", "Yes"], ["Rain", "Mild", "High", "True", "No"],
];
const PRESETS = {
  slide: { label: "Query slide: Sunny, Cool, High, True", q: [0, 2, 0, 0], k: "3" },
  exact: { label: "Query sama dengan D5", q: [2, 2, 1, 1], k: "1" },
  far: { label: "Query jauh dari semua data", q: [1, 0, 1, 0], k: "5" },
};

function classify(query, k) {
  const ranked = ROWS.map((r, i) => ({ id: `D${i + 1}`, order: i, label: r[4], distance: query.reduce((n, v, a) => n + (v === r[a] ? 0 : 1), 0) }))
    .sort((a, b) => a.distance - b.distance || a.order - b.order);
  const chosen = ranked.slice(0, k);
  const border = chosen[chosen.length - 1].distance;
  const withTies = ranked.filter((r) => r.distance <= border);
  const vote = (list) => ({ Yes: list.filter((r) => r.label === "Yes").length, No: list.filter((r) => r.label === "No").length });
  return { ranked, chosen, border, withTies, vote: vote(chosen), voteAll: vote(withTies), tiedAtBorder: ranked.filter((r) => r.distance === border).length };
}
const verdict = (v) => (v.Yes === v.No ? "imbang (tidak ada prediksi)" : v.Yes > v.No ? "Yes" : "No");

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "kNN pada feature simbolik",
    summary: "Klasifikasikan satu query pada data Play Tennis memakai jarak jumlah feature yang berbeda.",
    purpose: "Memahami langkah kNN (hitung distance, pilih k tetangga, majority vote) dan melihat bahwa tie distance pada batas tetangga dapat mengubah himpunan tetangga.",
    algorithm: [
      "Untuk setiap training example, distance = jumlah feature yang nilainya berbeda dari query (0 bila sama, 1 bila beda per feature).",
      "Urutkan menurut distance; bila sama, urutan data D1 sampai D14 didahulukan.",
      "Ambil k contoh pertama sebagai tetangga dan hitung suara Yes dan No.",
      "Prediksi kelas mayoritas; bila suara imbang, tidak ada prediksi. Sebagai pembanding, hitung juga suara bila semua data berjarak sama dengan tetangga terakhir diikutkan.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi query dan k lalu langsung menghitung."],
      ["Outlook, Temperature, Humidity, Windy", "nilai query untuk tiap feature, dipilih dari daftar."],
      ["k", "jumlah tetangga, bilangan bulat 1–14."],
    ],
    assumptions: [
      "Data Play Tennis 14 contoh yang sama dengan materi Decision Tree; Windy True berarti Strong dan False berarti Weak.",
      "Semua feature berbobot sama dan simbolik, sehingga distance adalah jumlah ketidakcocokan (Hamming).",
      "Tie distance dipecahkan dengan urutan data; slide memilih tetangga dengan cara serupa pada k = 2 dan k = 3.",
      "Suara imbang tidak menghasilkan prediksi; tidak ada pembobotan jarak.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const selects = NAMES.map((name, a) => h("select", null, ...DOMAIN[a].map((v, i) => h("option", { value: v, text: v, selected: i === PRESETS.slide.q[a] }))));
  const kInput = h("input", { type: "text", inputmode: "numeric", value: "3" });
  const error = ctx.errorBox();
  const status = ctx.status();
  const results = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");

  const draw = (info) => {
    const counts = {};
    for (const r of info.ranked) counts[r.distance] = (counts[r.distance] || []).concat(r);
    const levels = Object.keys(counts).map(Number).sort((a, b) => a - b);
    const width = 560, rowH = 26, parts = [];
    levels.forEach((d, i) => {
      const y = 12 + i * rowH;
      parts.push(s("text", { x: 4, y: y + 14, "font-size": 12, fill: "currentColor", text: `distance ${d}` }));
      counts[d].forEach((r, j) => {
        const picked = info.chosen.includes(r);
        parts.push(s("rect", { x: 80 + j * 56, y, width: 50, height: 20, rx: 4, fill: "none", stroke: "currentColor", "stroke-width": picked ? 3 : 1, "stroke-dasharray": picked ? null : "3 3" }));
        parts.push(s("text", { x: 80 + j * 56 + 25, y: y + 14, "text-anchor": "middle", "font-size": 12, fill: "currentColor", text: `${r.id} ${r.label[0]}` }));
      });
    });
    const text = `Tetangga terpilih (garis tebal): ${info.chosen.map((r) => `${r.id} ${r.label}`).join(", ")}. Data lain dikelompokkan menurut distance; huruf Y berarti Yes dan N berarti No.`;
    return [s("svg", { viewBox: `0 0 ${width} ${levels.length * rowH + 20}`, width, height: levels.length * rowH + 20, role: "img", "aria-label": "Data dikelompokkan menurut distance; tetangga terpilih bergaris tebal. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };
  const clear = (text) => { error.hide(); status.set(text); results.replaceChildren(); diagram.set(empty(), ""); };
  const run = () => ctx.guard(error, () => {
    const k = Number(kInput.value);
    if (kInput.value.trim() === "" || !Number.isInteger(k) || k < 1 || k > 14) throw new Error("Masukkan k bilangan bulat 1–14.");
    const q = selects.map((el) => el.value);
    const info = classify(q, k);
    status.set(`Query <${q.join(", ")}>, k = ${k}. Suara: Yes ${info.vote.Yes}, No ${info.vote.No}. Prediksi: ${verdict(info.vote)}. ${info.tiedAtBorder > 1 ? `Peringatan: ${info.tiedAtBorder} data berjarak ${info.border}; bila semuanya diikutkan, suara Yes ${info.voteAll.Yes}, No ${info.voteAll.No} (${verdict(info.voteAll)}).` : "Tidak ada tie pada batas tetangga."}`);
    results.replaceChildren(ctx.table(["Data", "Kelas", "Distance", "Tetangga"], info.ranked.map((r) => [r.id, r.label, r.distance, info.chosen.includes(r) ? "Ya" : "Tidak"])));
    const [svg, text] = draw(info);
    diagram.set(svg, text);
  });
  preset.addEventListener("change", () => {
    const p = PRESETS[preset.value];
    selects.forEach((el, a) => { el.value = DOMAIN[a][p.q[a]]; });
    kInput.value = p.k;
    run();
  });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ...selects.map((el, a) => ctx.field(NAMES[a], el)), ctx.field("Jumlah tetangga k (1–14)", kInput)),
    ctx.actions("Klasifikasikan", () => { form.reset(); preset.value = "slide"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, results, diagram.el));
}
