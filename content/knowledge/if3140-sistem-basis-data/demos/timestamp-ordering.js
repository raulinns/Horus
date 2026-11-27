export const meta = { title: "Timestamp ordering" };

const PRESETS = {
  slide: { label: "Exercise 1 slide 10c", schedule: "R1(A); R2(A); R3(B); R2(C); R2(B); W1(A); W1(C); C1; C3; W2(B); C2", ts: "1,2,3", mode: "tso" },
  latihan: { label: "Latihan empat transaksi", schedule: "R1(A); R2(B); W1(C); R3(D); R4(E); W3(B); W2(C); W4(A); W1(D); C1; C2; C3; C4", ts: "1,2,3,4", mode: "tso" },
  tiga: { label: "Schedule S dengan Thomas", schedule: "R1(X); W2(X); W2(Y); W3(Y); W1(Y); C1; C2; C3", ts: "1,2,3", mode: "thomas" },
  uas2017: { label: "UAS 2017/2018 no. 1b", schedule: "R1(X); R1(Y); W1(X); W3(Y); R2(Y); W1(Z); R2(X)", ts: "10,20,30", mode: "tso" },
  uas2020: { label: "UAS 2020/2021 no. 1a (w,x,y,z = 1,2,3,4)", schedule: "R1(A); R2(A); R3(E); R1(B); R4(B); W3(C); W2(C); R1(C); R4(A); R2(D); W3(E); W2(D); W4(B)", ts: "1,2,3,4", mode: "thomas" },
};

const MAX_OPS = 40;
const MAX_STEPS = 120;

function parseSchedule(raw, txCount) {
  const tokens = raw.split(/[\s;,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > MAX_OPS) throw new Error(`Schedule harus berisi 1–${MAX_OPS} operasi.`);
  return tokens.map((token, index) => {
    const match = /^([RWC])([1-9])(?:\(([A-Z])\))?$/.exec(token.toUpperCase());
    if (!match) throw new Error(`Operasi ke-${index + 1} (${token}) tidak dikenali. Pakai R1(A), W2(B), atau C1.`);
    const [, kind, tx, item] = match;
    if (kind === "C" ? item : !item) throw new Error(`Operasi ke-${index + 1} (${token}): R dan W perlu item, C tanpa item.`);
    if (Number(tx) > txCount) throw new Error(`Operasi ke-${index + 1} (${token}) memakai T${tx}, tetapi timestamp hanya diberikan untuk ${txCount} transaksi.`);
    return { kind, tx: Number(tx), item: item || "" };
  });
}

function label(op) { return op.kind === "C" ? `C${op.tx}` : `${op.kind}${op.tx}(${op.item})`; }

function simulate(ops, initialTs, thomas) {
  const ts = {}; initialTs.forEach((value, index) => { ts[index + 1] = value; });
  const rts = {}, wts = {}, done = {}, schedule = [];
  const queue = ops.slice();
  const frames = [{ text: "Awal: semua R-timestamp dan W-timestamp bernilai 0.", rts: {}, wts: {}, ts: { ...ts }, schedule: [] }];
  while (queue.length) {
    if (frames.length > MAX_STEPS) throw new Error(`Trace melebihi ${MAX_STEPS} langkah; sederhanakan schedule.`);
    const op = queue.shift();
    const t = ts[op.tx];
    let text;
    if (op.kind === "C") { schedule.push(label(op)); text = `${label(op)}: T${op.tx} commit.`; }
    else {
      const r = rts[op.item] || 0, w = wts[op.item] || 0;
      let ok = true, ignored = false, reason = "";
      if (op.kind === "R") {
        if (t < w) { ok = false; reason = `TS(T${op.tx}) = ${t} < W-TS(${op.item}) = ${w}`; }
        else { rts[op.item] = Math.max(r, t); text = `${label(op)}: ${t} ≥ W-TS(${op.item}) = ${w}, read berhasil; R-TS(${op.item}) = ${rts[op.item]}.`; }
      } else if (t < r) { ok = false; reason = `TS(T${op.tx}) = ${t} < R-TS(${op.item}) = ${r}`; }
      else if (t < w) {
        if (thomas) { ignored = true; text = `${label(op)}: ${t} ≥ R-TS = ${r} tetapi ${t} < W-TS = ${w}; write usang diabaikan (Thomas' Write Rule).`; }
        else { ok = false; reason = `TS(T${op.tx}) = ${t} < W-TS(${op.item}) = ${w}`; }
      } else { wts[op.item] = t; text = `${label(op)}: ${t} ≥ R-TS = ${r} dan ${t} ≥ W-TS = ${w}; write berhasil, W-TS(${op.item}) = ${t}.`; }
      if (ok) {
        schedule.push(ignored ? `${label(op)} diabaikan` : label(op));
        (done[op.tx] = done[op.tx] || []).push(op);
      } else {
        const fresh = Math.max(...Object.values(ts)) + 1;
        ts[op.tx] = fresh;
        schedule.push(`A${op.tx}`);
        text = `${label(op)} ditolak karena ${reason}. T${op.tx} di-rollback, mendapat timestamp ${fresh}, lalu instruksinya sampai titik ini dieksekusi ulang lebih dahulu.`;
        queue.unshift(...(done[op.tx] || []), op);
        done[op.tx] = [];
      }
    }
    frames.push({ text, rts: { ...rts }, wts: { ...wts }, ts: { ...ts }, schedule: schedule.slice() });
  }
  return frames;
}

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Timestamp ordering",
    summary: "Telusuri timestamp-ordering protocol, dengan atau tanpa Thomas' Write Rule, operasi demi operasi.",
    purpose: "Memahami kapan read atau write ditolak, bagaimana R-timestamp dan W-timestamp berubah, dan schedule akhir setelah rollback.",
    algorithm: [
      "Baca operasi sesuai urutan kedatangan.",
      "Read oleh Ti ditolak jika TS(Ti) < W-TS(Q); jika berhasil, R-TS(Q) = max(R-TS(Q), TS(Ti)).",
      "Write oleh Ti ditolak jika TS(Ti) < R-TS(Q) atau TS(Ti) < W-TS(Q); jika berhasil, W-TS(Q) = TS(Ti).",
      "Dengan Thomas' Write Rule, write dengan TS(Ti) < W-TS(Q) tetapi TS(Ti) ≥ R-TS(Q) diabaikan, bukan ditolak.",
      "Transaksi yang ditolak di-rollback, mendapat timestamp baru, lalu instruksinya sampai titik penolakan dieksekusi ulang lebih dahulu.",
    ],
    controls: [
      ["Contoh", "preset soal yang mengisi semua input dan langsung menghitung."],
      ["Protokol", "timestamp ordering biasa atau dengan Thomas' Write Rule."],
      ["Schedule", `urutan kedatangan operasi seperti R1(A); W2(B); C1. Transaksi 1–9, item satu huruf A–Z, paling banyak ${MAX_OPS} operasi.`],
      ["Timestamp", "timestamp awal T1, T2, dan seterusnya, dipisahkan koma; bilangan bulat 1–999, unik, 1–9 transaksi."],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "Timestamp baru setelah rollback adalah timestamp terbesar saat itu ditambah 1.",
      "Instruksi transaksi yang di-rollback dieksekusi ulang dengan prioritas, sebelum operasi lain yang belum datang.",
      "Commit selalu berhasil; demo tidak memeriksa recoverability.",
      `Trace dibatasi ${MAX_STEPS} langkah.`,
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const mode = h("select", null, h("option", { value: "tso", text: "Timestamp ordering" }), h("option", { value: "thomas", text: "Dengan Thomas' Write Rule" }));
  const schedule = h("input", { type: "text", value: PRESETS.slide.schedule });
  const ts = h("input", { type: "text", value: PRESETS.slide.ts });
  const status = ctx.status();
  const error = ctx.errorBox();
  const output = h("div");

  const render = (frame) => {
    status.set(frame.text);
    const items = [...new Set([...Object.keys(frame.rts), ...Object.keys(frame.wts)])].sort();
    output.replaceChildren(
      h("p", { class: "demo-small", text: `Timestamp transaksi: ${Object.entries(frame.ts).map(([t, v]) => `T${t} = ${v}`).join(", ")}.` }),
      items.length ? ctx.table(["Item", "R-TS", "W-TS"], items.map((item) => [item, String(frame.rts[item] || 0), String(frame.wts[item] || 0)])) : h("p", { class: "demo-small", text: "Belum ada item yang diakses." }),
      h("p", { text: `Schedule sejauh ini: ${frame.schedule.join("; ") || "kosong"}.` }),
    );
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); status.set(text); };
  const run = () => ctx.guard(error, () => {
    const stamps = ctx.integers(ts.value, 1, 999, [1, 9]);
    if (new Set(stamps).size !== stamps.length) throw new Error("Timestamp harus unik untuk setiap transaksi.");
    stepper.load(simulate(parseSchedule(schedule.value, stamps.length), stamps, mode.value === "thomas"));
  });
  const fill = (key) => { const p = PRESETS[key]; schedule.value = p.schedule; ts.value = p.ts; mode.value = p.mode; };

  preset.addEventListener("change", () => { fill(preset.value); run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Protokol", mode), ctx.field("Schedule", schedule), ctx.field("Timestamp T1, T2, ...", ts)),
    ctx.actions("Telusuri", () => { form.reset(); preset.value = "slide"; fill("slide"); clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("change", (event) => { if (event.target === mode) clear("Input berubah. Telusuri kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, output));
}
