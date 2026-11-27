export const meta = { title: "Log dan recovery" };

const PRESETS = {
  uas2020: { label: "UAS 2020/2021 no. 2 (crash sebelum C4)", schedule: "R1(A); R2(A); R3(E); R1(B); R4(B); W3(C); R4(A); W3(E); C3; W2(C); R2(D); CK; W2(D); C2; R1(C); C1; W4(B)" },
  uas2017: { label: "UAS 2017/2018 no. 2 (crash setelah R2(Y))", schedule: "R1(X); R1(Y); W1(X); W3(Y); C3; R2(Y)" },
  latihan: { label: "Latihan abort dan restart", schedule: "R1(A); R2(B); R3(C); R1(B); R2(D); R3(A); W2(D); A2; CK; W3(C); C3; W1(A); C1; R2(B); R2(D); W2(D); W2(A)" },
  slide: { label: "Contoh slide 11 halaman 27 (T0, T1, T2 menjadi T1, T2, T3)", schedule: "W1(B); R2(C); CK; W2(C); C2; W3(A); A1" },
};

const MAX_OPS = 40;

function parseSchedule(raw) {
  const tokens = raw.split(/[\s;,]+/).filter(Boolean);
  if (tokens.length < 1 || tokens.length > MAX_OPS) throw new Error(`Schedule harus berisi 1–${MAX_OPS} operasi.`);
  return tokens.map((token, index) => {
    const upper = token.toUpperCase();
    if (upper === "CK") return { kind: "K" };
    const match = /^([RWCA])([1-9])(?:\(([A-Z])\))?$/.exec(upper);
    if (!match) throw new Error(`Operasi ke-${index + 1} (${token}) tidak dikenali. Pakai R1(A), W2(B), C1, A1, atau CK.`);
    const [, kind, tx, item] = match;
    if ((kind === "C" || kind === "A") ? item : !item) throw new Error(`Operasi ke-${index + 1} (${token}): R dan W perlu item, C dan A tanpa item.`);
    return { kind, tx: Number(tx), item: item || "" };
  });
}

const rec = {
  start: (t) => `<T${t} start>`,
  upd: (r) => `<T${r.tx}, ${r.item}, ${r.item}${r.old}, ${r.item}${r.neu}>`,
  comp: (r) => `<T${r.tx}, ${r.item}, ${r.item}${r.old}>`,
  commit: (t) => `<T${t} commit>`,
  abort: (t) => `<T${t} abort>`,
  ck: (list) => `<checkpoint {${list.map((t) => `T${t}`).join(", ")}}>`,
};
const show = (r) => (r.type === "upd" ? rec.upd(r) : r.type === "comp" ? rec.comp(r) : r.type === "ck" ? rec.ck(r.list) : rec[r.type](r.tx));
const values = (db) => Object.keys(db).sort().map((x) => `${x} = ${x}${db[x]}`).join(", ") || "belum ada item yang ditulis";

function buildLog(ops) {
  const log = [], cur = {}, active = new Set(), done = new Set();
  const frames = [];
  let ckValues = null;
  for (const op of ops) {
    if (op.kind === "K") {
      const list = [...active].sort((a, b) => a - b);
      log.push({ type: "ck", list });
      ckValues = { ...cur };
      frames.push({ phase: "Log", text: `Checkpoint: transaksi aktif ${list.length ? list.map((t) => `T${t}`).join(", ") : "tidak ada"}; semua log dan blok data ditulis ke stable storage.`, log: log.slice() });
      continue;
    }
    const t = op.tx;
    if (done.has(t) && op.kind !== "R" && op.kind !== "W") throw new Error(`T${t} sudah selesai; operasi ${op.kind}${t} tidak valid.`);
    if (!active.has(t)) { active.add(t); done.delete(t); log.push({ type: "start", tx: t }); }
    if (op.kind === "R") { frames.push({ phase: "Log", text: `R${t}(${op.item}): read tidak menulis log${log[log.length - 1].type === "start" && log[log.length - 1].tx === t ? `, tetapi ${rec.start(t)} ditulis karena ini instruksi pertama T${t}` : ""}.`, log: log.slice() }); continue; }
    if (op.kind === "W") {
      const old = cur[op.item] || 0;
      cur[op.item] = old + 1;
      const r = { type: "upd", tx: t, item: op.item, old, neu: old + 1 };
      log.push(r);
      frames.push({ phase: "Log", text: `W${t}(${op.item}): log ${rec.upd(r)} ditulis sebelum item diubah.`, log: log.slice() });
    } else if (op.kind === "C") {
      log.push({ type: "commit", tx: t }); active.delete(t); done.add(t);
      frames.push({ phase: "Log", text: `C${t}: ${rec.commit(t)} ditulis; T${t} commit.`, log: log.slice() });
    } else {
      const mine = [];
      for (let i = log.length - 1; i >= 0; i--) {
        const r = log[i];
        if (r.tx === t && r.type === "start") break;
        if (r.tx === t && r.type === "upd") mine.push(r);
      }
      for (const r of mine) { cur[r.item] = r.old; log.push({ type: "comp", tx: t, item: r.item, old: r.old }); }
      log.push({ type: "abort", tx: t }); active.delete(t); done.add(t);
      frames.push({ phase: "Log", text: `A${t}: rollback saat operasi normal; ${mine.length ? `compensation log ${mine.map((r) => rec.comp(r)).join(", ")} lalu` : ""} ${rec.abort(t)}.`, log: log.slice() });
    }
  }
  return { log, frames, ckValues };
}

function recover(log, ckValues) {
  const frames = [];
  const work = log.slice();
  let ck = -1;
  for (let i = work.length - 1; i >= 0; i--) if (work[i].type === "ck") { ck = i; break; }
  const db = { ...(ckValues || {}) };
  const undo = new Set(ck >= 0 ? work[ck].list : []);
  const list = () => (undo.size ? [...undo].sort((a, b) => a - b).map((t) => `T${t}`).join(", ") : "kosong");
  frames.push({ phase: "Redo", text: `Crash. Redo phase mulai dari ${ck >= 0 ? "checkpoint terakhir" : "awal log (tidak ada checkpoint)"}; undo-list = ${list()}. Nilai di disk saat itu: ${values(db)}.`, log: work.slice() });
  for (let i = ck + 1; i < work.length; i++) {
    const r = work[i];
    let text;
    if (r.type === "upd") { db[r.item] = r.neu; text = `${show(r)}: redo, ${r.item} = ${r.item}${r.neu}.`; }
    else if (r.type === "comp") { db[r.item] = r.old; text = `${show(r)}: redo compensation, ${r.item} = ${r.item}${r.old}.`; }
    else if (r.type === "start") { undo.add(r.tx); text = `${show(r)}: tambahkan T${r.tx} ke undo-list.`; }
    else if (r.type === "commit" || r.type === "abort") { undo.delete(r.tx); text = `${show(r)}: hapus T${r.tx} dari undo-list.`; }
    else continue;
    frames.push({ phase: "Redo", text: `${text} Undo-list: ${list()}.`, log: work.slice() });
  }
  frames.push({ phase: "Undo", text: `Redo phase selesai. Undo phase memindai mundur dengan undo-list ${list()}.`, log: work.slice() });
  const end = work.length;
  for (let i = end - 1; i >= 0 && undo.size; i--) {
    const r = work[i];
    if (r.type === "upd" && undo.has(r.tx)) {
      db[r.item] = r.old;
      work.push({ type: "comp", tx: r.tx, item: r.item, old: r.old });
      frames.push({ phase: "Undo", text: `${show(r)}: undo, ${r.item} = ${r.item}${r.old}; tulis ${rec.comp(r)}.`, log: work.slice() });
    } else if (r.type === "start" && undo.has(r.tx)) {
      undo.delete(r.tx);
      work.push({ type: "abort", tx: r.tx });
      frames.push({ phase: "Undo", text: `${show(r)}: tulis ${rec.abort(r.tx)}; undo-list: ${list()}.`, log: work.slice() });
    }
  }
  frames.push({ phase: "Selesai", text: `Recovery selesai. Nilai akhir item yang pernah ditulis: ${values(db)}. Item lain tetap bernilai awal.`, log: work.slice() });
  return frames;
}

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Log dan recovery",
    summary: "Bangun isi log immediate database modification dari schedule, lalu jalankan redo phase dan undo phase setelah crash di akhir schedule.",
    purpose: "Memahami isi log, peran checkpoint, perubahan undo-list, dan log final setelah recovery.",
    algorithm: [
      "Tulis <Ti start> pada instruksi pertama Ti, <Ti, X, Xk, Xk+1> untuk setiap write, dan <Ti commit> saat commit.",
      "Abort saat operasi normal menulis compensation log <Ti, X, Xk> mundur lalu <Ti abort>; instruksi Ti setelahnya dianggap restart dengan <Ti start> baru.",
      "CK menulis <checkpoint L> dengan L transaksi yang aktif.",
      "Redo phase: mulai dari checkpoint terakhir dengan undo-list = L; redo semua update, tambah Ti saat start, hapus Ti saat commit atau abort.",
      "Undo phase: pindai mundur; undo update milik transaksi di undo-list sambil menulis compensation log; saat <Ti start> ditemukan, tulis <Ti abort>.",
    ],
    controls: [
      ["Contoh", "preset soal yang mengisi schedule dan langsung menghitung."],
      ["Schedule", `operasi R1(A), W2(B), C1 (commit), A1 (abort), dan CK (checkpoint). Crash terjadi setelah operasi terakhir. Transaksi 1–9, item A–Z, paling banyak ${MAX_OPS} operasi.`],
      ["Posisi langkah", "tombol Sebelumnya/Berikutnya, slider, atau panah kiri/kanan."],
    ],
    assumptions: [
      "Nilai ditulis simbolik: write mengubah Xk menjadi Xk+1, dan nilai awal setiap item adalah X0.",
      "Checkpoint menulis semua blok data ke disk, sehingga nilai di disk saat checkpoint menjadi titik awal redo.",
      "Strict two-phase locking dianggap berlaku, sehingga demo tidak memeriksa konflik antartransaksi.",
    ],
  });

  const preset = h("select", { "data-role": "preset" }, ...Object.entries(PRESETS).map(([value, p]) => h("option", { value, text: p.label })));
  const schedule = h("input", { type: "text", value: PRESETS.uas2020.schedule });
  const status = ctx.status();
  const error = ctx.errorBox();
  const output = h("div");

  const render = (frame) => {
    status.set(`${frame.phase}: ${frame.text}`);
    output.replaceChildren(ctx.table(["No.", "Log record"], frame.log.map((r, i) => [String(i + 1), show(r)])));
  };
  const stepper = ctx.stepper(render);
  const clear = (text) => { stepper.clear(); error.hide(); output.replaceChildren(); status.set(text); };
  const run = () => ctx.guard(error, () => {
    const built = buildLog(parseSchedule(schedule.value));
    stepper.load([...built.frames, ...recover(built.log, built.ckValues)]);
  });

  preset.addEventListener("change", () => { schedule.value = PRESETS[preset.value].schedule; run(); });
  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Contoh", preset), ctx.field("Schedule (crash setelah operasi terakhir)", schedule)),
    ctx.actions("Bangun log", () => { form.reset(); preset.value = "uas2020"; schedule.value = PRESETS.uas2020.schedule; clear("Belum dihitung."); }),
  );
  form.addEventListener("input", (event) => { if (event.target !== preset) clear("Input berubah. Bangun log kembali."); });
  form.addEventListener("submit", (event) => { event.preventDefault(); run(); });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, stepper.el, output));
}
