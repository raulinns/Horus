export const meta = { title: "Logistic regression: stochastic gradient ascent" };

const PRESETS = {
  slide: { label: "Contoh slide (dua data)", data: "52,41,0; 62,58,1", eta: "0,1", epochs: "1", order: "reverse" },
  small: { label: "Enam data terpisah", data: "1,1,0; 2,1,0; 1,2,0; 4,4,1; 5,4,1; 4,5,1", eta: "0,5", epochs: "5", order: "same" },
  large: { label: "Learning rate terlalu besar", data: "52,41,0; 62,58,1", eta: "1", epochs: "3", order: "reverse" },
};
const fmt = (x) => (Math.round(x * 10000) / 10000).toFixed(4).replace(".", ",");
const num = (x) => String(Math.round(x * 1e6) / 1e6).replace(".", ",");
const toNumber = (t) => Number(String(t).trim().replace(",", "."));
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

function parse(raw) {
  const items = raw.split(";").map((t) => t.trim()).filter(Boolean);
  if (items.length < 2 || items.length > 12) throw new Error("Masukkan 2–12 contoh x1,x2,y dipisahkan titik koma.");
  const rows = items.map((token, i) => {
    const parts = token.split(",").map((t) => t.trim());
    const x1 = toNumber(parts[0]), x2 = toNumber(parts[1]);
    if (parts.length !== 3 || parts.slice(0, 2).some((t) => t === "") || !Number.isFinite(x1) || !Number.isFinite(x2) || Math.abs(x1) > 1000 || Math.abs(x2) > 1000 || !["0", "1"].includes(parts[2]))
      throw new Error(`Contoh ke-${i + 1} (${token}) harus berbentuk x1,x2,y dengan x1 dan x2 antara -1000 dan 1000 dan y bernilai 0 atau 1.`);
    return { id: i + 1, x: [1, x1, x2], y: Number(parts[2]) };
  });
  if (new Set(rows.map((r) => r.y)).size < 2) throw new Error("Perlu contoh dari kedua kelas (y = 0 dan y = 1).");
  return rows;
}
function train(rows, eta, epochs, reverse) {
  const order = reverse ? [...rows].reverse() : rows;
  let b = [0, 0, 0];
  const frames = [{ step: 0, b: [...b], text: "Awal: b = [0, 0, 0]." }];
  for (let t = 1; t <= epochs; t += 1) {
    for (const r of order) {
      const z = b[0] * r.x[0] + b[1] * r.x[1] + b[2] * r.x[2];
      const p = sigmoid(z);
      const next = b.map((v, j) => v + eta * (r.y - p) * r.x[j]);
      frames.push({ step: frames.length, epoch: t, row: r, z, p, before: [...b], b: next });
      b = next;
    }
  }
  return frames;
}
const accuracy = (rows, b) => rows.filter((r) => (sigmoid(b[0] * r.x[0] + b[1] * r.x[1] + b[2] * r.x[2]) >= 0.5 ? 1 : 0) === r.y).length;

export function mount(root, ctx) {
  const { h, s } = ctx;
  const body = ctx.shell(root, {
    title: "Logistic regression: stochastic gradient ascent",
    summary: "Latih logistic regression dua feature satu contoh demi satu dan amati koefisien serta garis keputusannya.",
    purpose: "Memahami bahwa setiap contoh menggeser koefisien sebesar eta * (y - p) * x, dan bahwa learning rate dan skala feature menentukan stabilitas pelatihan.",
    algorithm: [
      "Inisialisasi b = [b0, b1, b2] = [0, 0, 0] dan x0 = 1.",
      "Untuk setiap contoh pada satu epoch, hitung p = 1 / (1 + e^(-b.x)).",
      "Perbarui setiap koefisien: bj = bj + eta * (y - p) * xj.",
      "Setelah semua epoch, prediksi kelas 1 bila p >= 0,5, lalu hitung akurasi pada data latih.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi semua kontrol dan langsung menghitung."],
      ["Data", "2–12 contoh x1,x2,y dipisahkan titik koma; x1 dan x2 antara -1000 dan 1000; y bernilai 0 atau 1; kedua kelas harus ada."],
      ["eta", "learning rate, bilangan 0,0001–10."],
      ["Epoch", "bilangan bulat 1–20; satu epoch memproses semua contoh satu kali."],
      ["Urutan", "sesuai urutan input atau terbalik (slide memproses contoh kedua lebih dulu)."],
    ],
    assumptions: [
      "Urutan contoh deterministik, bukan acak, sehingga hasilnya dapat diulang.",
      "Koefisien selalu mulai dari nol dan tidak ada regularisasi.",
      "Feature tidak dinormalisasi; feature berskala besar dengan eta besar membuat koefisien melompat.",
      "Akurasi dihitung pada data latih saja dan tidak membuktikan kinerja pada data baru.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const dataInput = h("input", { type: "text", value: PRESETS.slide.data });
  const eta = h("input", { type: "text", inputmode: "decimal", value: "0,1" });
  const epochs = h("input", { type: "text", inputmode: "numeric", value: "1" });
  const order = h("select", null, h("option", { value: "same", text: "Sesuai urutan input" }), h("option", { value: "reverse", text: "Terbalik", selected: true }));
  const error = ctx.errorBox();
  const status = ctx.status();
  const detail = h("div");
  const empty = () => s("svg", { viewBox: "0 0 320 40" });
  const diagram = ctx.diagram(empty(), "");
  let state = null;

  const draw = (rows, b) => {
    const x1s = rows.map((r) => r.x[1]), x2s = rows.map((r) => r.x[2]);
    const minX = Math.min(...x1s), maxX = Math.max(...x1s), minY = Math.min(...x2s), maxY = Math.max(...x2s);
    const W = 520, H = 320, pad = 36, sx = (maxX - minX) || 1, sy = (maxY - minY) || 1;
    const px = (x) => pad + ((x - minX) / sx) * (W - 2 * pad), py = (y) => H - pad - ((y - minY) / sy) * (H - 2 * pad);
    const parts = [s("rect", { x: 0.5, y: 0.5, width: W - 1, height: H - 1, fill: "none", stroke: "currentColor", "stroke-opacity": 0.3 })];
    let boundary = "Belum ada garis keputusan (b1 dan b2 masih nol).";
    if (Math.abs(b[2]) > 1e-12) {
      const y1 = -(b[0] + b[1] * minX) / b[2], y2 = -(b[0] + b[1] * maxX) / b[2];
      parts.push(s("line", { x1: px(minX), y1: py(y1), x2: px(maxX), y2: py(y2), stroke: "currentColor", "stroke-width": 2.5 }));
      boundary = `Garis keputusan b0 + b1 x1 + b2 x2 = 0 melewati (${num(minX)}, ${num(y1)}) dan (${num(maxX)}, ${num(y2)}).`;
    } else if (Math.abs(b[1]) > 1e-12) {
      const x = -b[0] / b[1];
      parts.push(s("line", { x1: px(x), y1: 0, x2: px(x), y2: H, stroke: "currentColor", "stroke-width": 2.5 }));
      boundary = `Garis keputusan vertikal pada x1 = ${num(x)}.`;
    }
    for (const r of rows) {
      const cx = px(r.x[1]), cy = py(r.x[2]);
      parts.push(r.y === 1 ? s("rect", { x: cx - 6, y: cy - 6, width: 12, height: 12, fill: "currentColor" }) : s("circle", { cx, cy, r: 6, fill: "none", stroke: "currentColor", "stroke-width": 2 }));
    }
    parts.push(s("text", { x: pad, y: 18, "font-size": 12, fill: "currentColor", text: "Lingkaran: kelas 0; persegi: kelas 1" }));
    const text = `${boundary} Titik kelas 1: ${rows.filter((r) => r.y === 1).map((r) => `(${num(r.x[1])}, ${num(r.x[2])})`).join(", ")}; kelas 0: ${rows.filter((r) => r.y === 0).map((r) => `(${num(r.x[1])}, ${num(r.x[2])})`).join(", ")}.`;
    return [s("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Diagram sebar dua kelas dan garis keputusan. Rincian ada pada teks di bawah gambar." }, ...parts), text];
  };

  const stepper = ctx.stepper((frame, index, total) => {
    const b = frame.b;
    const acc = accuracy(state.rows, b);
    if (frame.row) {
      status.set(`Langkah ${index} dari ${total - 1} (epoch ${frame.epoch}, contoh ${frame.row.id}, y = ${frame.row.y}): p = ${fmt(frame.p)}; b menjadi [${b.map(fmt).join("; ")}]. Akurasi latih ${acc} dari ${state.rows.length}.`);
      detail.replaceChildren(ctx.table(["Besaran", "Nilai"], [
        ["Contoh", `x = [${frame.row.x.map(num).join("; ")}], y = ${frame.row.y}`], ["z = b.x", fmt(frame.z)], ["p = P(y=1)", fmt(frame.p)], ["y - p", fmt(frame.row.y - frame.p)],
        ["b sebelum", `[${frame.before.map(fmt).join("; ")}]`], ["b sesudah", `[${b.map(fmt).join("; ")}]`],
      ]));
    } else {
      status.set(`Awal: b = [${b.map(fmt).join("; ")}]. Akurasi latih ${acc} dari ${state.rows.length}.`);
      detail.replaceChildren();
    }
    const [svg, text] = draw(state.rows, b);
    diagram.set(svg, text);
  });
  const clear = (text) => { stepper.clear(); error.hide(); status.set(text); detail.replaceChildren(); diagram.set(empty(), ""); state = null; };
  const run = () => ctx.guard(error, () => {
    const rows = parse(dataInput.value);
    const e = toNumber(eta.value), t = Number(epochs.value);
    if (eta.value.trim() === "" || !Number.isFinite(e) || e < 0.0001 || e > 10) throw new Error("Masukkan eta antara 0,0001 dan 10.");
    if (epochs.value.trim() === "" || !Number.isInteger(t) || t < 1 || t > 20) throw new Error("Masukkan epoch bilangan bulat 1–20.");
    const frames = train(rows, e, t, order.value === "reverse");
    state = { rows };
    stepper.load(frames, frames.length - 1);
  });
  preset.addEventListener("change", () => {
    const p = PRESETS[preset.value];
    dataInput.value = p.data; eta.value = p.eta; epochs.value = p.epochs; order.value = p.order;
    run();
  });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Data x1,x2,y (2–12, pisahkan dengan titik koma)", dataInput), ctx.field("eta (0,0001–10)", eta), ctx.field("Epoch (1–20)", epochs), ctx.field("Urutan contoh", order)),
    ctx.actions("Latih model", () => { form.reset(); preset.value = "slide"; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Hitung kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, detail, diagram.el));
}
