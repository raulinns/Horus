export const meta = { title: "kNN satu dimensi" };

const POINTS = [
  { id: "A", x: 1, label: "Merah" },
  { id: "B", x: 2, label: "Merah" },
  { id: "C", x: 3, label: "Biru" },
  { id: "D", x: -1, label: "Biru" },
  { id: "E", x: 5, label: "Biru" },
];

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "kNN satu dimensi",
    summary: "Amati bagaimana jarak dan jumlah tetangga memengaruhi prediksi kelas.",
    purpose: "Memahami bagaimana nilai k dan jarak memengaruhi suara tetangga dan prediksi kelas pada kNN.",
    algorithm: [
      "Hitung jarak absolut dari query q ke setiap titik data.",
      "Urutkan titik menurut jarak; jika jarak sama, ID alfabetis didahulukan.",
      "Ambil k titik pertama sebagai tetangga dan hitung suara tiap kelas.",
      "Prediksi kelas mayoritas; jika suara imbang, tidak ada prediksi.",
    ],
    controls: [
      ["q", "posisi query pada garis bilangan, −10 sampai 10."],
      ["k", "jumlah tetangga, bilangan bulat 1 sampai 5."],
    ],
    assumptions: [
      "Data buatan: A=1 merah, B=2 merah, C=3 biru, D=−1 biru, E=5 biru.",
      "Jarak adalah selisih absolut pada satu dimensi.",
      "Aturan tie jarak memakai ID alfabetis; suara imbang tidak menghasilkan prediksi.",
    ],
  });

  const query = h("input", { type: "text", inputmode: "decimal", value: "0", required: true });
  const k = h("input", { type: "text", inputmode: "numeric", value: "3", required: true });
  const status = ctx.status();
  const error = ctx.errorBox();
  const results = h("div");
  const clear = (text) => { results.replaceChildren(); error.hide(); status.set(text); };

  const form = h("form", { novalidate: true },
    h("div", { class: "demo-controls" }, ctx.field("Query q (−10 sampai 10)", query), ctx.field("Jumlah tetangga k (1–5)", k)),
    ctx.actions("Hitung tetangga", () => { form.reset(); clear("Belum dihitung."); }),
  );
  form.addEventListener("input", () => clear("Input berubah. Hitung kembali."));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ctx.guard(error, () => {
      const q = Number(query.value.replace(",", "."));
      const kk = Number(k.value);
      if (query.value.trim() === "" || !Number.isFinite(q) || q < -10 || q > 10) throw new Error("Masukkan q antara −10 dan 10.");
      if (k.value.trim() === "" || !Number.isInteger(kk) || kk < 1 || kk > 5) throw new Error("Masukkan k bilangan bulat 1–5.");
      const sorted = POINTS.map((point) => ({ ...point, distance: Math.abs(point.x - q) })).sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
      const red = sorted.slice(0, kk).filter((point) => point.label === "Merah").length;
      const blue = kk - red;
      status.set(`Merah ${red}, Biru ${blue}. ${red === blue ? "Suara imbang: tidak ada prediksi." : `Prediksi: ${red > blue ? "Merah" : "Biru"}.`}`);
      results.replaceChildren(ctx.table(["ID", "Titik", "Kelas", "Jarak", "Dipilih"], sorted.map((point, index) => [point.id, point.x, point.label, Number(point.distance.toFixed(4)), index < kk ? "Ya" : "Tidak"])));
    });
  });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, results));
}
