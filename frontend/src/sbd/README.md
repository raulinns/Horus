# Materi IF3140 Sistem Basis Data

Folder ini adalah representasi Markdown/data dari catatan UTS HTML lokal. Sumber otoritatif untuk batas bab dan heading adalah:

`/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html`

## Fidelity contract

- `01-pengantar.md` sampai `06-concurrency.md` masing-masing memetakan tepat satu section HTML `#M1` sampai `#M6`.
- Urutan heading Markdown mengikuti urutan `h2`–`h5` sumber dengan level diturunkan satu tingkat agar setiap berkas mempunyai satu `h1` bab.
- Blok berulang **“Contoh dan Maknanya” bukan hasil duplikasi ekstraktor**. Setiap kemunculan berasal dari `h4` di dalam concept block HTML. Renderer menampilkannya sebagai callout `Example`, sambil mempertahankan contoh dan penjelasan di bawahnya.
- Frontmatter judul/tag dan catatan ekstraksi lama dihapus karena bukan bagian dari batas/isi chapter pada sumber.
- Teks, tabel, rumus, bukti soal, dan pembahasan yang berguna dipertahankan jika hadir di section sumber. Kontrol UI, textarea, tombol, gambar base64, dan perilaku simulator tidak direpresentasikan sebagai Markdown.
- Ketiadaan gambar atau interaksi tidak boleh diganti dengan screenshot, caption, identitas mata kuliah, soal, atau jawaban rekaan.

## File roles

| Berkas | Peran |
| --- | --- |
| `01-pengantar.md`–`06-concurrency.md` | Enam chapter `M1`–`M6`; isi belajar utama dan bank soal per chapter. |
| [GUIDE.md](GUIDE.md) | Identitas yang didukung sumber, ringkasan singkat, outline, dan knowledge graph Mermaid. |
| [LABS.md](LABS.md) | Indeks dan satu heading H2 untuk setiap demo HTML mandiri. |
| [QUESTION_MAP.md](QUESTION_MAP.md) | Bukti pola soal historis dan gap yang dinyatakan sumber. |
| [GALLERY.md](GALLERY.md) | Indeks diagram slide asli dengan caption stabil dan target PDF/page. |
| [SOURCES.md](SOURCES.md) | Inventaris semua sumber yang digunakan dan batas aksesnya. |
| `demo-bplus-tree.html`, `demo-hashing.html` | Demo mandiri; bukan Markdown dan bukan bukti baru. |

## Integration boundary

`frontend/src/library.ts` mengimpor seluruh sebelas dokumen: Panduan, enam chapter, Laboratorium, Peta Soal, Galeri, dan Sumber. Material Navigation Bar hanya menampilkan dokumen H1 tersebut dalam urutan peran folder. H2 sampai H6 hanya muncul di Contents. Workspace folder menampilkan enam tujuan tingkat folder yang sama; “Sections” mengelompokkan keenam chapter utama.

Dua demo HTML berada sebagai file terpisah di folder ini, didaftarkan sebagai aset tepercaya Laboratorium, lalu dirender melalui `srcdoc` iframe bersandbox. Halaman Laboratorium terdiri atas satu indeks dan satu halaman H2 per demo; hanya iframe milik halaman aktif yang dipasang. Panduan, Peta Soal, Galeri, dan Sumber tampil sebagai dokumen kontinu. Galeri menampilkan seluruh screenshot source-atlas beserta nama file dan halaman sumber. Markdown impor tidak dapat mendaftarkan executable demo sendiri. Ketika `sbdVersion` naik, salinan seed dengan ID SBD yang dikenal diperbarui dari bundle sambil mempertahankan waktu impor dan buka; note pengguna lain tidak ditulis ulang.
