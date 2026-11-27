export const meta = { title: "Validation-based protocol" };

const PRESETS = {
  latihan: { label: "Schedule S latihan", schedule: "R1(X); W2(X); W2(Y); W3(Y); W1(Y); C1; C2; C3" },
  slide: { label: "Contoh slide 10c halaman 18", schedule: "R1(B); R2(B); R2(A); R1(A); C1; W2(B); W2(A); C2" },
  gagal: { label: "Contoh validasi gagal", schedule: "R1(A); R2(A); W1(A); C1; W2(B); C2" },
};

const MAX_OPS = 40;

function parseSchedule(raw) {
  const tokens = raw.split(/[\s;,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > MAX_OPS) throw new Error(`Schedule harus berisi 1–${MAX_OPS} operasi.`);
  const ops = tokens.map((token, index) => {
    const match = /^([RWC])([1-9])(?:\(([A-Z])\))?$/.exec(token.toUpperCase());
    if (!match) throw new Error(`Operasi ke-${index + 1} (${token}) tidak dikenali. Pakai R1(A), W2(B), atau C1.`);
    const [, kind, tx, item] = match;
    if (kind === "C" ? item : !item) throw new Error(`Operasi ke-${index + 1} (${token}): R dan W perlu item, C tanpa item.`);
    return { kind, tx: Number(tx), item: item || "", pos: index + 1 };
  });
  const committed = new Set();
  for (const op of ops) {
    if (committed.has(op.tx)) throw new Error(`T${op.tx} masih memiliki operasi setelah commit.`);
    if (op.kind === "C") committed.add(op.tx);
  }
  for (const op of ops) if (!committed.has(op.tx)) throw new Error(`T${op.tx} tidak memiliki commit; setiap transaksi harus diakhiri C.`);
  return ops;
}

const fmt = (set) => (set.size ? `{${[...set].sort().join(", ")}}` : "∅");

function simulate(ops) {
  const info = {};
  for (const op of ops) {
    const t = info[op.tx] = info[op.tx] || { start: op.pos, rs: new Set(), ws: new Set() };
    if (op.kind === "R") t.rs.add(op.item);
    if (op.kind === "W") t.ws.add(op.item);
    if (op.kind === "C") { t.val = op.pos; t.fin = op.pos; }
  }
  const order = Object.keys(info).map(Number).sort((a, b) => info[a].val - info[b].val);
  const accepted = [];
  const rows = order.map((j) => [`T${j}`, String(info[j].start), String(info[j].val), fmt(info[j].rs), fmt(info[j].ws)]);
  const frames = [{ text: "Waktu dihitung dari posisi operasi. Validasi dan write phase dianggap terjadi atomik pada posisi commit.", checks: [], rows, accepted: [] }];
  const checks = [];
  for (const j of order) {
    const tj = info[j];
    const notes = [];
    let ok = true;
    for (const i of accepted) {
      const ti = info[i];
      const c1 = ti.fin < tj.start;
      const overlap = [...ti.ws].filter((x) => tj.rs.has(x));
      const c2 = tj.start < ti.fin && ti.fin < tj.val && overlap.length === 0;
      if (c1) notes.push(`vs T${i}: FinishTS ${ti.fin} < StartTS ${tj.start}, kondisi 1 terpenuhi.`);
      else if (c2) notes.push(`vs T${i}: ${tj.start} < ${ti.fin} < ${tj.val} dan WS(T${i}) ∩ RS(T${j}) = ∅, kondisi 2 terpenuhi.`);
      else { ok = false; notes.push(`vs T${i}: kondisi 1 gagal; kondisi 2 gagal karena ${overlap.length ? `WS(T${i}) ∩ RS(T${j}) = {${overlap.join(", ")}}` : "urutan waktu tidak sesuai"}.`); }
    }
    if (!accepted.length) notes.push("Tidak ada transaksi yang tervalidasi lebih dahulu.");
    if (ok) accepted.push(j);
    checks.push([`T${j}`, notes.join(" "), ok ? "lolos, commit" : "gagal, abort"]);
    frames.push({ text: `Validasi T${j} pada waktu ${tj.val}: ${ok ? "lolos, write diterapkan" : "gagal, T" + j + " di-abort"}.`, checks: checks.slice(), rows, accepted: accepted.slice() });
  }
  const last = frames[frames.length - 1];
  last.text += ` Urutan serial ekuivalen: ${accepted.map((t) => `T${t}`).join(", ") || "tidak ada"}.`;
  return frames;
}

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Validation-based protocol",
    summary: "Hitung StartTS, ValidationTS, read set, dan write set, lalu jalankan validation test untuk setiap transaksi.",
    purpose: "Memahami kedua kondisi validation test dan urutan serial yang dihasilkan oleh waktu validasi.",
    algorithm: [
      "Untuk setiap transaksi, catat StartTS (posisi operasi pertama), ValidationTS dan FinishTS (posisi commit), read set, dan write set.",
      "Validasi transaksi menurut urutan ValidationTS.",
      "Tj lolos jika untuk setiap Ti yang lolos lebih dahulu berlaku FinishTS(Ti) < StartTS(Tj), atau StartTS(Tj) < FinishTS(Ti) < ValidationTS(Tj) dan WS(Ti) ∩ RS(Tj) kosong.",
      "Transaksi yang gagal di-abort; transaksi yang lolos menerapkan write-nya.",
    ],
    controls: [
      ["Contoh", "preset yang mengisi schedule dan langsung menghitung."],
      ["Schedule", `operasi seperti R1(A); W2(B); C1. Transaksi 1–9, item satu huruf A–Z, setiap transaksi diakhiri C, paling banyak ${MAX_OPS} operasi.`],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "W pada schedule adalah write ke variabel lokal; write ke basis data terjadi pada write phase saat commit.",
      "Validation phase dan write phase terjadi atomik pada posisi commit, sehingga ValidationTS = FinishTS.",
      "Transaksi yang gagal validasi tidak di-restart dan tidak dipakai sebagai pembanding.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const schedule = h("input", { type: "text", value: PRESETS.latihan.schedule });
  const status = ctx.status();
  const error = ctx.errorBox();
  const output = h("div");

  const render = (frame) => {
    status.set(frame.text);
    output.replaceChildren(
      ctx.table(["Transaksi", "StartTS", "ValidationTS", "Read set", "Write set"], frame.rows),
      frame.checks.length ? ctx.table(["Transaksi", "Pemeriksaan", "Hasil"], frame.checks) : h("p", { class: "demo-small", text: "Belum ada validasi." }),
    );
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); status.set(text); };
  const run = () => ctx.guard(error, () => stepper.load(simulate(parseSchedule(schedule.value))));

  preset.addEventListener("change", () => { schedule.value = PRESETS[preset.value].schedule; run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Schedule", schedule)),
    ctx.actions("Validasi", () => { form.reset(); preset.value = "latihan"; schedule.value = PRESETS.latihan.schedule; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Validasi kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, output));
}
