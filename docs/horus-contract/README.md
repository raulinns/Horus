# Kontrak seragam metadata dan aset Horus

Tanggal: 2026-11-04. Lingkup: definisi kontrak dan pembaruan sumber skill authoring. Bukan implementasi discovery runtime, migrasi vault, perbaikan UI, atau rilis ZIP.

## Keputusan

- Satu workflow untuk seluruh mata kuliah; tidak ada kebijakan parser/seleksi per mata kuliah atau checkbox enrollment per file.
- Satu paket = satu Materi; `index.md` kanonis berisi H1 judul, H2 halaman Header dan H3 di halaman induknya. Tiap konsep tetap memiliki ID dan anchor stabil di graph.
- Frontmatter diawali/diakhiri `---`, bukan isi narasi. Metadata boleh ditampilkan dalam disclosure sumber terpisah. YAML di code fence bukan metadata discovery.
- Pertahankan seluruh field `learning-note/v1`. Tambahkan satu mapping `horus`, berversi `horus-material/v1`, yang wajib untuk output profil Horus baru tetapi opsional bagi paket generik.
- Marker mengidentifikasi kandidat; kelengkapan referensi/graph/aset tetap divalidasi. Draft/review/publication tidak berubah karena validasi otomatis.
- Course title berada pada `course`; identitas stabil pada `horus.course_id`. Identitas Materi memakai `id` yang sudah ada, sama dengan manifest paket. Tidak menambah ID Materi kedua atau menduplikasi routing di setiap aset.
- Template generik, kNN terkoreksi, contoh heading Horus lama, dan ZIP dijaga tidak berubah. Catatan lama tidak dimigrasikan/dihapus dalam pekerjaan ini.

## Field frontmatter

Field dasar yang dipertahankan:

| Kelompok | Field | Arti |
|---|---|---|
| Identitas | `schema_version`, `id`, `title`, `summary`, `language` | Schema note, ID Materi stabil, judul dan ringkasan pencarian, bahasa. |
| Pengelompokan | `collection`, `course`, `tags`, `aliases` | Label koleksi, nama mata kuliah, tag dan alias. Bukan aturan pemindaian. |
| Hubungan | `prerequisites`, `related_notes` | ID note/Materi lain; bukan ID konsep graph. |
| Isi | `concept_ids`, `graph_ref` | Konsep dan graph kanonis; outline diturunkan dari graph yang sama. |
| Provenance | `source_refs`, `canonical_source.system`, `canonical_source.path` | Referensi sumber dan lokasi kanonis relatif paket. Tidak memakai path privat mesin. |
| Aset | `diagram_refs`, `demo_refs`, `media_refs` | ID aset yang dideklarasikan manifest paket. Array kosong tetap ditulis. |
| Lifecycle | `status`, `review.required`, `review.reviewed_by`, `review.reviewed_at` | Draft/reviewed/published dan informasi peninjau. AI mulai draft, bukan auto-published. |
| Waktu | `created_at`, `updated_at` | Tanggal ISO 8601 yang benar untuk penulisan/perubahan, bukan tanggal sumber yang ditebak. |

Blok tambahan yang sama untuk semua mata kuliah:

```yaml
horus:
  schema_version: horus-material/v1
  course_id: if3170
  semester_id: semester-5
  material_order: 8
  unit_kind: slides
  primary_source_ref: slide-csp
```

Nilai contoh di atas ilustratif, bukan hasil inspeksi slide tertentu. `material_order` integer positif, bukan string/boolean/float. `unit_kind` hanya `slides`, `book-chapter`, `topic`. `primary_source_ref` harus ada di `source_refs` note dan `references.json`. Slug ID huruf kecil/angka/tanda hubung. Urutan sama antar-Materi perlu warning dan tie ordering stabil berdasarkan ID, bukan menimpa satu Materi; perilaku lintas paket ini belum diimplementasikan.

Template lengkap tersedia di sumber authoring:
`/home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/outputs/learning-workflow/assets/templates/horus-frontmatter.yaml`.
File tersebut hanya template metadata, bukan paket kuliah lengkap. Referensi utamanya: `references/horus-material.md` di skill yang sama. Taruh YAML di awal Markdown di antara dua delimiter `---`; ganti data contoh dengan metadata sumber yang benar.

## Kesatuan graph, diagram, dan demo

Kesatuan berarti identitas, referensi, ownership dan path konsisten, bukan memaksa semua objek memiliki schema yang sama:

- Markdown tetap `learning-note/v1`, manifest paket `learning-content-package/v1`, sumber `learning-references/v1`.
- Graph tetap `learning-graph/v1`; konsep merujuk anchor H2/H3. Relasi parent, prasyarat dan implikasi dibedakan. `graph.outline` satu-satunya outline konsep; TOC heading terpisah.
- Diagram tetap `learning-diagram/v1`; ID manifest sama dengan record paket/`diagram_refs`, konsep/sumber merujuk graph/references yang sama, dengan caption/alt/provenance/theme/checks. SVG mengikuti sanitasi dan fallback; bukan eksekusi kode.
- Demo tetap `interactive-demo/v1`; ID/ref sama, entry relatif terhadap manifest demo, offline/no-storage, reset seluruh state, keyboard/fokus/reduced-motion, tema `--note-*`, tanpa akses parent atau host messaging. Flags deklaratif tidak membuktikan kode aman.
- Skema aset, base path dan arti field `/v1` tidak diubah; routing mata kuliah diwarisi dari paket, tidak diulang di aset.

## Implementasi dan batas

Sumber skill, referensi workflow/profil, enam role terkait, template metadata dan checker offline telah diselaraskan. `check_horus_material.py` membutuhkan Python + PyYAML (verifikasi memakai PyYAML 6.0.3 pada venv audit yang sudah ada). Checker hanya subset struktur metadata, path dan referensi; tetap jalankan checker heading serta validasi paket penuh. Tidak memasang dependency baru.

**Scanner Go belum menggunakan marker ini untuk menyeleksi catatan atau course navigation.** Saat ini Markdown biasa masih dapat masuk melalui pemindaian folder. Implementasi marker-only discovery adalah langkah berikutnya; jangan menyatakan catatan acak sudah tersaring oleh perubahan skill ini. Tidak ada file Obsidian, UI aplikasi, PRD, atau parser runtime yang diedit di pekerjaan ini.

Go saat ini menonaktifkan SVG dan HTML demo dengan diagnostik/fallback. Kontrak authoring yang lengkap bukan bukti semua fitur aset sudah didukung runtime. Tidak ada browser run aset baru, general sandbox acceptance, independent content approval, atau klaim efektivitas belajar.

## Verifikasi

Jalankan dari root repo:

```sh
rtk proxy /home/raulin/Documents/Codex/2026-10-29/files-pasted-by-the-user-baik/audit-learning-workflow-2026-10-30/.venv/bin/python docs/horus-contract/verify.py
```

Hasil pada snapshot tercatat di `evidence/verification.json`:

- 14 tes metadata/reference/mutation dan 10 regresi profil heading lulus.
- 82 tes consumer/importer/Markdown lulus; satu tes baru membuktikan extension tetap ada di raw Markdown tetapi tidak masuk body/render statis. Ini bukan acceptance browser.
- Validator skill resmi lulus. Checker kontrak: template generik 200 assertions, kNN 184, paket sementara dengan marker+diagram+demo 200, skill tree 118; semuanya tanpa failure.
- Template, kNN, contoh Horus lama dan ZIP byte-identik sebelum/sesudah. Skill tidak berubah selama verifikasi. ZIP tetap stale dan tidak dibangun ulang.
- Warning React terkait list keys pada render statis tetap muncul dan disimpan dalam log; tidak disembunyikan atau diperbaiki sebagai bagian kontrak metadata.

Seluruh hasil adalah self-check terikat hash, bukan review independen. Bukti lama `docs/skill-update/evidence/` tidak ditimpa. Paket uji dibuat di direktori sementara dan dihapus, bukan didaftarkan sebagai materi kuliah.
