export const meta = { title: "Static Hashing" };

export function mount(root, ctx) {
  const { h } = ctx;
  const body = ctx.shell(root, {
    title: "Hashing: Collision Bukan Match",
    summary: "Petakan key ke bucket dan amati collision serta overflow.",
    purpose: "Memahami bahwa dua key dapat menempati bucket yang sama (collision) tanpa berarti key tersebut sama, dan bagaimana overflow terjadi.",
    algorithm: [
      "Hitung bucket setiap key dengan h(x) = x mod jumlah bucket.",
      "Isi bucket menurut urutan key; entri sampai kapasitas masuk bagian utama.",
      "Entri berikutnya pada bucket penuh dicatat sebagai overflow (chain konseptual).",
    ],
    controls: [
      ["Key", "1–60 bilangan bulat 0–999; coba tambahkan 27 untuk melihat overflow."],
      ["Jumlah bucket", "bilangan bulat 2 sampai 16."],
      ["Kapasitas per bucket", "bilangan bulat 1 sampai 8."],
    ],
    assumptions: [
      "Model ini static hashing dengan overflow chain konseptual; tidak ada dynamic resizing.",
      "h(x) = x mod jumlah bucket; key duplikat tetap dihitung sebagai entri terpisah.",
    ],
  });

  const keys = h("textarea", { "aria-label": "Key" }, "17,3,2,11,19,7,29,23,31,5");
  const buckets = h("input", { type: "text", inputmode: "numeric", value: "8" });
  const capacity = h("input", { type: "text", inputmode: "numeric", value: "3" });
  const error = ctx.errorBox();
  const status = ctx.status();
  const result = h("div");
  const trace = h("p", { class: "demo-small" });
  const clear = (text) => { result.replaceChildren(); trace.textContent = ""; error.hide(); status.set(text); };

  const form = h("form", { novalidate: true },
    ctx.field("Key (tambahkan 27 untuk melihat overflow)", keys),
    h("div", { class: "demo-controls" }, ctx.field("Jumlah bucket (2–16)", buckets), ctx.field("Kapasitas per bucket (1–8)", capacity)),
    ctx.actions("Petakan Key", () => { form.reset(); clear("Belum dihitung."); }),
  );
  form.addEventListener("input", () => clear("Input berubah. Hitung kembali."));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ctx.guard(error, () => {
      const list = ctx.integers(keys.value, 0, 999, [1, 60]);
      const n = Number(buckets.value), cap = Number(capacity.value);
      if (!Number.isInteger(n) || n < 2 || n > 16) throw new Error("Jumlah bucket harus bilangan bulat 2–16.");
      if (!Number.isInteger(cap) || cap < 1 || cap > 8) throw new Error("Kapasitas harus bilangan bulat 1–8.");
      const bs = Array.from({ length: n }, () => []);
      list.forEach((x) => bs[x % n].push(x));
      const overflow = bs.reduce((total, b) => total + Math.max(0, b.length - cap), 0);
      status.set(`${list.length} key dipetakan ke ${n} bucket; ${overflow} entri overflow.`);
      result.replaceChildren(ctx.table(["Bucket", "Isi Utama", "Overflow"], bs.map((b, i) => [i, b.slice(0, cap).join(", ") || "kosong", b.slice(cap).join(", ") || "—"])));
      trace.textContent = list.map((x) => `${x} mod ${n} = ${x % n}`).join("; ");
    });
  });
  body.append(form, error.el, h("section", { "aria-label": "Hasil" }, h("h3", { text: "Hasil" }), status.el, result, trace));
}
