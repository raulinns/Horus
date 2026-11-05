# Audit kompatibilitas learning-workflow → Horus

Tanggal: 4 November 2026, Asia/Jakarta. Status: **audit selesai; kompatibilitas umum belum diterima**. Ini audit langsung oleh agen pelaksana, bukan review independen tambahan.

## Ringkasan keputusan

Output inti skill sudah menggunakan bentuk yang tepat: `index.md` untuk konten, `graph.json` untuk pengetahuan dan outline, serta manifest dan provenance untuk pengikatan. **Jangan menggantinya dengan HTML khusus Horus atau tiga berkas terpisah yang dapat saling menyimpang.** Template asli dan k-NN terkoreksi berhasil melewati importer website tanpa mengubah bytes sumber dan tanpa diagnostik.

Namun, “dua fixture berhasil diimpor” tidak sama dengan “semua keluaran skill langsung dapat masuk website”. Hambatan ada pada kedua sisi: skill belum memiliki profil kedalaman heading khusus Horus; website belum memiliki pendaftaran paket umum, visual graph berelasi lengkap, dan validasi lengkap untuk kontrak yang sudah ada. Revisi skill saja tidak menyelesaikan hambatan website tersebut.

## Lingkup, versi, dan batas kewenangan

- Sumber authoring (`AUTHORING`): `/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik`.
- Ditinjau langsung: `outputs/learning-workflow/SKILL.md`; kontrak `content-package.md`, workflow, kualitas; aturan Planner, Author, Orchestrator, Package Reviewer; template paket; state/log authoring; laporan forward pertama dan recheck v2; paket aktual keduanya. Fokus audit adalah skill pembuat paket ini, bukan semua skill terpasang atau skill LaTeX/HTML yang tidak menghasilkan kontrak ini.
- Consumer: kode aktual `app/scripts/import-package.ts`, `build-fixtures.ts`, `app/src/model.ts`, `App.tsx`, `reader-document.tsx`, dan pengujian importer/renderer/browser. Kontrak yang dicocokkan: enam schema `/v1` yang sudah ada, bukan revisi schema baru.
- Tidak mengubah skill, template authoring, paket sumber, ataupun PRD. Tidak mengambil ulang PRD daring; laporan ini bukan audit kepatuhan PRD terbaru. Tidak memverifikasi kembali seluruh fakta k-NN terhadap PDF atau menguji efektivitas belajar.
- Inventaris SHA-256 seluruh 33 berkas skill, paket forward pertama, paket terkoreksi, dan kode consumer ada di `app/evidence/skill-compatibility-audit-2026-11-04.json`. Hash sebelum/sesudah input terlindungi identik. Salinan fixture website juga identik secara file/hash dengan template dan k-NN terkoreksi asli.
- SHA-256 entrypoint skill: `c4540408aeec018c3455fe77076f1133c2370469743314bc3a7ea2b1d70c8e24`.
- SHA-256 kontrak paket: `cac7f53adf6ed93339f2463dc2ca8c1ea401775814d9195097317f9f5d0293e5`.
- SHA-256 importer: `7487b2fd7f25d42d0470c50c45ced858699569c1e129eb515495d1dbce46b1da`.

## Pemetaan tiga keluaran

**Knowledge Graph.** Tetap memakai `learning-graph/v1`: `groups`, `concepts`, `propositions`, `chains`, `entry_concept_id`, dan `outline`. Parent, prerequisite, dan implikasi bukan relasi yang sama. Premis bersama tetap satu argumen `(P1 ∧ P2 ∧ …) ⇒ C`, bukan beberapa panah yang masing-masing dianggap cukup. Directive penyajiannya adalah `:::knowledge-graph{src="graph.json"}` dengan penutup `:::`.

**Outline Materi.** Tetap `graph.outline`, bukan `outline.json` yang ditulis manual. Daftar ID konsep lengkap dan unik ini diturunkan melalui traversal topologis stabil; label dan tujuan tautan berasal dari konsep yang sama. Directive: `:::learning-outline{src="graph.json"}`. Outline konsep berbeda dari **Daftar Isi**: Daftar Isi membaca Header/Header 2 dari Markdown, sedangkan outline mencakup konsep, bukan semua heading pendukung seperti latihan atau sumber.

**Konten.** Tetap Markdown canonical dengan frontmatter `learning-note/v1` dan anchor eksplisit. Untuk profil Horus yang diusulkan: satu paket = satu Materi; judul dokumen boleh H1; H2 = Header/halaman; H3 = Header 2 dalam halaman induk. Bukan satu file Markdown per Header. Pemisahan halaman adalah derived view di website, tidak memecah sumber. Formula, referensi, dan callout tetap framework-neutral.

## Temuan terurut

### HC-01 — P1, website: visual Knowledge Graph belum merepresentasikan semua relasi

**Bukti:** `app/src/App.tsx:35` menampilkan kartu konsep dan teks `After …`; tidak menggambar hubungan parent/prerequisite antar node maupun grouping. Rantai premis bersama ditampilkan sebagai ekspresi dengan penghubung ∧, tetapi itu bukan visualisasi seluruh graph konsep. Kontrak skill justru sudah benar: `SKILL.md:52` membedakan graph dari kartu diagram, serta bagian 9 kualitas membedakan tipe relasi. Probe `graph-presentation` mengonfirmasi keluaran berupa concept cards; batas lengkapnya diperiksa dari kode renderer.

**Dampak:** mempercantik output skill tidak membuat graph website lengkap. **Koreksi minimum, owner website:** render node/edge dari graph yang sama, tampilkan arti relasi dan AND junction yang jelas; sediakan representasi tekstual aksesibel. Uji arah, parent/prerequisite, kelompok, tautan heading, dan premis bersama terhadap graph acuan. Jangan mengubah schema menjadi format library graph tertentu.

### HC-02 — P1, integrasi: website hanya mendaftarkan fixture tetap

**Bukti:** `app/scripts/build-fixtures.ts:6` hanya membaca dua direktori tetap dan menyusun state negatif; `app/src/App.tsx:15` memakai JSON hasil build. Belum ada folder picker/upload atau registrasi paket arbitrer.

**Dampak:** paket baru yang valid tidak otomatis muncul sebagai Materi. Ini keterbatasan consumer yang disengaja pada prototype, bukan cacat output skill. **Koreksi minimum:** satu alur registrasi paket lokal di build boundary yang sudah ada, ID unik dan diagnostik jelas; jangan langsung membangun layanan ingestion/cloud. Acceptance: paket ketiga yang berbeda identitas dapat didaftarkan tanpa mengedit narasi/graph atau menyalin komponen UI.

### HC-03 — P1, profil authoring + website: kedalaman heading belum selaras

**Bukti:** kontrak authoring bagian 8 mensyaratkan anchor stabil tetapi tidak membatasi heading ke H2/H3. `roles/author.md:48` juga tidak menyebut profil halaman. Importer `app/scripts/import-package.ts:203` menerima anchor H1–H6; `app/src/reader-document.tsx:56` hanya membentuk halaman H2 dan daftar heading H2/H3. Probe `h4-concept-valid-v1-not-horus-navigation`: graph masih diterima, heading H4 memiliki ID setelah dirender, tetapi target tidak masuk indeks routing halaman dan tidak muncul di Daftar Isi.

**Dampak:** paket valid `/v1` bisa tidak sesuai IA Horus; tautan lintas halaman ke konsep H4 berisiko gagal memilih halaman yang benar. Ini bukan alasan menganggap semua H4 invalid dalam `/v1`. **Koreksi minimum:** profil consumer terpisah yang dipilih eksplisit untuk keluaran baru, dengan H2/H3 seperti pemetaan di atas; consumer perlu diagnostik/target indexing yang tidak menyembunyikan keterbatasan. Uji direct fragment dan Back/Forward pada konsep H2/H3; karakterisasi atau fallback eksplisit untuk paket lama yang lebih dalam. Jangan otomatis menulis ulang heading sumber.

### HC-04 — P1, website: directive belum divalidasi semantik

**Bukti:** `app/scripts/import-package.ts:207` mengecek bentuk baris saja. Probe `wrong-graph-directive-src` mengganti `graph.json` menjadi `missing.json`: tidak ada diagnostik; `app/src/App.tsx:110` tetap menampilkan graph/outline yang dimuat manifest, mengabaikan nilai `src`. Probe `undeclared-directive` juga tidak menghasilkan diagnostik importer; renderer baru menampilkan fallback diagram.

**Dampak:** paket cacat terlihat berhasil dan pointer salah disubstitusi diam-diam. **Koreksi minimum, owner website:** cocokkan `src` dengan pointer graph yang disepakati, cek ID asset terdaftar, buka/tutup directive, dan konsistensi frontmatter/manifest. Tampilkan diagnostik dan fallback, bukan diam-diam mengganti makna. Probe salah `src` dan ID hilang harus menjadi regresi yang mendeteksi kegagalan kontrak.

### HC-05 — P1, website: model diterima meskipun field wajib hilang

**Bukti:** probe `missing-required-language` menghapus `language` dari template; importer tetap tanpa diagnostik dan menghasilkan string literal `"undefined"`. `app/scripts/import-package.ts:247` menggunakan `String(fm.language)` dan koersi serupa. Bagian 4 dan 15 kontrak skill sudah mensyaratkan field wajib dan tipe/enum yang benar.

**Dampak:** importer bukan oracle lengkap untuk menerima hasil skill. **Koreksi minimum, owner website:** validasi field wajib sebelum pemetaan, tanpa koersi atau default tersembunyi; pisahkan fatal, warning, dan fallback sesuai scope. Recheck missing/null/wrong-type untuk frontmatter dan pointer/ref yang diwajibkan. Audit ini bukan enumerasi semua field yang belum divalidasi.

### HC-06 — P2, profil authoring: data graph tidak menjamin komponen tampil

**Bukti:** `roles/author.md:56` meminta directive, dan template menyediakannya, tetapi belum ada acceptance consumer-specific yang mewajibkan kedua panel untuk profil Horus. Probe `omitted-graph-outline-directives` membuktikan graph tetap ada di model sementara panel outline tidak tampil jika directive dihilangkan.

**Koreksi minimum:** profil Horus mewajibkan titik penyajian graph dan outline secara eksplisit, lalu QA membuktikan keduanya terlihat dan menaut ke konten. Bisa memakai dua Header pendukung atau satu Header struktur; ini keputusan presentasi authoring, bukan graph konsep baru. Jangan menambah konsep palsu hanya agar jumlah outline sama dengan jumlah Header.

### HC-07 — P2, asset compatibility: klaim “langsung masuk” perlu batas

**Bukti:** probe perubahan satu newline pada demo template menghasilkan `UNSAFE_DEMO` karena `app/scripts/import-package.ts:17` mem-pin satu hash. SVG dengan tautan relatif ke heading—diizinkan kontrak bagian 10—ditolak allowlist `app/scripts/import-package.ts:137`; SVG dengan style lokal juga ditolak. Manifest media yang menunjuk file tidak ada diterima tanpa diagnostik, dan normalized model tidak memiliki media (`app/src/model.ts:68`).

**Dampak:** demo baru yang sah, varian SVG tertentu, dan media tidak mempunyai jalur umum yang terbukti. **Koreksi minimum:** dokumentasikan feature support Horus; tampilkan unsupported/missing sebagai diagnostik. Untuk fase awal, profil boleh membatasi asset secara eksplisit dan menjaga fallback. Jangan melemahkan sandbox, menambah semua hash demo otomatis, atau menulis ulang kontrak `/v1` agar cocok dengan allowlist. SVG melalui image context juga belum mewarisi theme token host. Penerimaan demo umum membutuhkan pekerjaan boundary keamanan terpisah, bukan perubahan instruksi authoring saja.

## Usulan revisi skill, belum diterapkan

1. Tambahkan referensi profil Horus opsional tanpa mengganti kontrak framework-neutral. Profil mendefinisikan H1/H2/H3, anchor stabil, penempatan graph/outline, kemampuan asset, fallback, dan versi consumer yang diuji. Simpan bukti kompatibilitas di work/QA, bukan menambah field wajib `/v1` secara diam-diam.
2. Planner mencatat mapping konsep → heading → halaman induk dalam planning evidence, mempertahankan parent/prerequisite/chain sebagai relasi domain, bukan menyamakannya dengan susunan tab UI. Author mengikuti mapping itu dan memelihara konten dalam satu `index.md` per Materi.
3. Orchestrator menjalankan import dan render terhadap bytes paket final; Reviewer memeriksa graph, outline, isi, tautan, provenance, fallback, dan hasil browser nyata. Hash/version consumer wajib menyertai klaim “compatible with Horus”. Penggantian source/asset membatalkan check terkait.
4. Tambahkan acceptance fixture H2+H3, konsep independen/parent/prerequisite, premis bersama, formula/callout, serta paket rusak. Lakukan satu forward test paket baru di luar dua fixture lama sebelum memperluas klaim.

Perubahan ini memerlukan persetujuan revisi skill tersendiri. Tidak perlu schema `/v2` untuk profil authoring yang hanya memilih subset kompatibel; perubahan semantik/field wajib `/v1` tetap memerlukan versioning dan migrasi.

## Bukti reproduksi dan hasil

Jalankan dari `app/`:

```sh
LEARNING_AUTHORING_ROOT=/path/to/authoring npx vitest run tests/skill-compatibility.audit.test.tsx
npm test
npm run build
npx playwright test
```

Audit test bersifat karakterisasi terbatas: **13 observasi**, bukan 13 fitur yang dinyatakan lolos. Test sengaja membuktikan penerimaan input cacat oleh consumer yang sekarang; hasil test hijau tidak menerima cacat tersebut sebagai perilaku produk yang benar. Tidak masuk perintah default `npm test`.

- Input asli: template dan corrected k-NN diimpor langsung tanpa override atau diagnostik; graph/outline tersaji dari objek yang sama. Paket forward pertama tetap mengeluarkan `INVALID_GRAPH` dan masalah provenance/asset; laporan PASS lamanya bukan oracle. Laporan recheck v2 dibaca, tetapi kesimpulan kompatibilitas di sini berdasarkan impor ulang bytes asli.
- Semua mutasi memakai override in-memory atau salinan model; tidak menulis input terlindungi. Inventaris SHA-256 sebelum/sesudah sama.
- Run audit pertama gagal karena harness menunjuk parent folder paket forward lama, bukan `package/knn-classification`. Run kedua mengungkap asumsi harness yang keliru bahwa ID H4 yang dirender pasti ada di indeks routing. Keduanya dipertahankan di `app/evidence/skill-compatibility-audit-first-2026-11-04.log` dan `skill-compatibility-audit-second-2026-11-04.log`; run akhir lulus dengan observasi eksplisit, bukan mengubah source agar lolos.
- Perbaikan UI terpisah: nama aplikasi menjadi **Horus**, teks konteks disejajarkan pada baseline, bukan center alignment pada ukuran font berbeda. Bukti browser final: `app/evidence/horus-verified-suite-2026-11-04.log` (**61 passed, 1 desktop skip**); unit utama **73 passed**. Build TypeScript/production berhasil, peringatan chunk besar tetap ada. Snapshot sebelum perubahan disimpan; baseline desktop/mobile baru diperiksa visual dan diuji ulang tanpa `--update-snapshots`.
- Run browser pertama ternyata masih memakai build lama sehingga empat ekspektasi nama baru gagal; log dan attachment dipertahankan di `horus-first-suite-2026-11-04.log` dan `horus-stale-build-check-2026-11-04/`. Setelah build baru, rebaseline dan run reguler lulus. Detector UI hanya mengeluarkan dua warning font yang memang dipertahankan; tidak ada klaim pixel-identical.

## Urutan implementasi setelah persetujuan

Pertama, sepakati profil keluaran Horus dan perbarui skill/template/checklist terkait tanpa memecah kepemilikan sumber. Kedua, tutup gap consumer graph/outline, heading index, validasi, dan registrasi lokal. Ketiga, jalankan paket baru end-to-end serta mutasi, browser, aksesibilitas, dan review independen. Baru setelah itu nyatakan subset spesifik yang dapat langsung dipakai.

Yang belum terbukti: seluruh `/v1`, paket arbitrer tanpa registrasi manual, demo umum, media, graph visual lengkap, browser selain Chromium emulation, fresh deployment baru, performa vault besar, source fidelity seluruh isi, atau efektivitas belajar. Tidak ada authoring skill/PRD yang diubah untuk menyesuaikan prototype secara diam-diam.
