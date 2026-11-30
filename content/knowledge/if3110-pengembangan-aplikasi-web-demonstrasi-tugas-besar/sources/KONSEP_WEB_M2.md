# Identifikasi Konsep Pengembangan Aplikasi Web: Tocatdz (Milestone 2)

Dokumen ini mengidentifikasi konsep inti pengembangan aplikasi web yang muncul pada tugas besar IF3110, menjelaskan konsep itu secara ringkas, dan menunjukkan letak serta cara implementasinya di repository `main`. Setiap klaim implementasi memuat bukti `file:baris`. Klaim tanpa bukti tidak ditulis. Jika konsep tidak ditemukan di kode, dokumen menyebut "tidak ditemukan".

Acuan jalur: semua path bertanda `security/…`, `postgres/…`, `worker/…`, dan sejenisnya relatif terhadap `src/internal/`. Path lain ditulis lengkap dari root repository. Nomor baris merujuk commit `f469fe3`. Dokumen ini hanya membahas konsep yang dituntut Milestone 2. Fitur Milestone 1 (autentikasi, sesi, access control, viewer, migration linear) dianggap sudah ada dan tidak diuraikan.

## 1. Ringkasan

Tocatdz adalah *modular monolith* berbahasa Go. Server API dan worker berbagi satu codebase, dan frontend SPA React ditanam ke binary server. Satu PostgreSQL menyimpan metadata platform, sedangkan database target hanya disentuh lewat worker.

Tiga ide mengikat seluruh desain, dan ketiganya layak menjadi jawaban pembuka saat demo:

1. **Negara berada di database.** Status approval, job, checkpoint, dan riwayat disimpan di database, bukan di memori worker. Karena itu proses dapat dilanjutkan setelah restart.
2. **Keberhasilan tidak sama dengan kebenaran.** Migration yang commit belum tentu aman bagi aplikasi lain. Karena itu ada approval, revalidasi, dan riwayat yang tidak boleh ditimpa.
3. **Kegagalan harus dapat dibuktikan.** Job dapat terkirim ulang, worker dapat mati, dan commit dapat tidak jelas hasilnya. Karena itu ada receipt, lease, dan status `uncertain`.

| Ukuran | Nilai |
|---|---|
| Konsep teridentifikasi | 42 (kelompok A–G) |
| Persyaratan spesifikasi dipetakan (M2 dan bonus M2) | 23 |
| Status Implemented (bukti kode saja) | 12 |
| Status Implemented dan diverifikasi dijalankan pada sesi ini | 8 |
| Status Partial atau perlu perhatian | 1 |
| Status Unverified (tidak dijalankan pada sesi ini) | 2 |
| Status Missing | 0 |
| Pengujian Go dijalankan (`go test ./... -count=1`, PostgreSQL 17 nyata) | seluruh paket lulus, MySQL dilewati |

## 2. Cara verifikasi

Kode dibaca langsung dari `main`. Selain itu, aplikasi dijalankan secara lokal (PostgreSQL di Docker, server dengan `EMBEDDED_WORKER=true`) dan diperiksa dengan skrip kecil. Hasil lengkap ada pada bagian 7. Hal yang tidak dijalankan ditandai **Unverified** beserta alasannya, bukan diasumsikan benar.

## 3. Matriks keterlacakan

Status: **I** = Implemented (bukti kode), **V** = Implemented dan diverifikasi dijalankan, **P** = Partial atau perlu perhatian, **U** = Unverified.

### 3.1 Persyaratan wajib

| Persyaratan | Konsep | Bukti | Status |
|---|---|---|---|
| Frontend SPA, semua halaman termasuk login dan admin | SPA | `web/src/App.tsx:29-66`, `spa/spa.go:21-31` | I |
| Frontend responsif | Responsive design | `web/src/components/layout/AppLayout.tsx:9`, `web/e2e/real-responsive.spec.ts` | U |
| Rollback hanya migration aktif terakhir | Linear rollback | `postgres/m2_workflow.go:183` | I |
| SQL up dan down immutable setelah dieksekusi | Immutability | `postgres/schema/0003_m2_workflow.sql:48-87` | I |
| Rollback dan forward adalah eksekusi baru | Event log | `postgres/schema/0003_m2_workflow.sql:110-130` | I |
| Semua attempt, termasuk gagal, tercatat | Audit trail | `postgres/schema/0005_attempt_history.sql:17-77` | I |
| Hide rollback berdasarkan execution ID | Filter riwayat | `api/workflow_history.go`, `GET /history?hide_rollback` | V |
| Approval oleh leader setiap group yang punya akses | Four-eyes approval | `migration/workflow_service.go:222-277`, `postgres/m2_workflow.go:261` | V |
| Setiap eksekusi lewat queue dan worker asinkron | Job queue | `postgres/m2_worker_store.go:141-163`, `worker/worker.go:114-140` | V |
| API mengembalikan job ID tanpa menunggu SQL | 202 Accepted | `api/workflow.go` (`execute`), diukur 189 ms | V |
| Mode batch dengan transaction per batch dan checkpoint | Batch processing | `worker/batch_runner.go:242-361` | I |
| Satu database satu migration, database berbeda paralel | Mutual exclusion | `postgres/targets.go:440-460`, `postgres/m2_worker_store.go:155` | I |
| Job dan checkpoint bertahan setelah restart | Durable state | `postgres/schema/0003_m2_workflow.sql` (tabel `jobs`) | I |
| Retry terbatas, berjeda, tanpa double commit | Retry dan idempotency | `worker/worker.go:101-112`, `worker/runner.go:99-172` | I |
| Hasil commit tidak pasti diperiksa dari bukti | Reconciliation | `worker/worker.go:389-468` | I |
| Pemulihan lock ketika worker gagal | Lease dan fencing | `worker/worker.go:191-216`, `postgres/m2_worker_store.go:105` | I |
| Data uji cukup besar (UPDATE penuh lebih dari 1 detik) | Pengujian skala | README: 500.000 baris, 1.662 ms | U |
| Log JSON terstruktur ke stdout | Structured logging | `observability/logging/logger.go` | V |
| Tracing OpenTelemetry API → queue → worker | Distributed tracing | `observability/tracing/tracing.go:60`, `postgres/m2_store.go:401` | V |
| Penyamaran credential dan data sensitif | Redaction | `observability/logging/sqllog/pgx.go:58` | V |

### 3.2 Bonus

| Persyaratan | Konsep | Bukti | Status |
|---|---|---|---|
| Observability: OTel Collector, Prometheus, Grafana | Metrics dan dashboard | `observability/metrics/metrics.go:46-93`, `deploy/grafana/` | V |
| Stress test k6 | Load testing | `loadtest/k6/stress.js`, `docs/k6/` | P |
| SAST CodeQL | Static analysis | `.github/workflows/codeql.yml`, README bagian CodeQL | I |

## 4. Konsep menurut kelompok

Setiap butir memuat empat hal: definisi singkat, implementasi, alternatif yang tidak dipilih, dan risiko jika salah.

### A. Approval

**A1. Four-eyes approval.** Perubahan berisiko memerlukan persetujuan orang lain. Setiap group yang memiliki akses ke database harus disetujui leader-nya, dan pemohon tidak boleh menyetujui permintaannya sendiri (`postgres/m2_workflow.go:261`, `migration/workflow_service.go:242`). Terverifikasi: editor yang bukan leader mendapat 403, eksekusi sebelum approval mendapat 409, lalu setelah dua leader menyetujui status menjadi `approved`.

### B. Database dan integritas data

**B1. Migration sebagai fitur domain.** Aplikasi mengelola migration milik pengguna: SQL up, SQL down atau penanda irreversible dengan alasan, versi, dan checksum. Definisi yang sudah beku tidak dapat diubah karena dijaga *trigger* `migrations_protect_definition` (`postgres/schema/0003_m2_workflow.sql:48-87`), dan riwayat yang telah dieksekusi dijaga `migrations_protect_history` (`postgres/schema/0001_platform.sql:96-117`). Satu migration pending per database dijamin indeks unik parsial (`postgres/schema/0001_platform.sql:92`).

**B2. Transaksi dan ACID.** Eksekusi migration biasa berjalan dalam satu transaksi target yang memuat SQL dan receipt, lalu commit; kegagalan memicu rollback (`worker/runner.go:119-143`). Pada mode batch, setiap batch memakai transaksi sendiri (`worker/batch_runner.go:242-293`).

**B3. Invariant di level database.** Aturan penting dijaga oleh database, bukan hanya aplikasi: `CHECK`, `UNIQUE`, kunci asing komposit, dan indeks unik parsial `change_requests_one_open_idx` (satu permintaan terbuka per database, `postgres/schema/0003_m2_workflow.sql:134`). Tabel riwayat `attempt_*` bersifat *append-only* melalui trigger dan penolakan `TRUNCATE` (`postgres/schema/0005_attempt_history.sql:55-77`).

**B4. Connection pool.** Pool menghindari biaya membuka koneksi pada setiap request. Aplikasi memakai `pgxpool` (`postgres/db.go:31`), dan statistik pool (aktif, idle, waktu tunggu) diekspos sebagai metrik (`observability/metrics/metrics.go:63-65`). Stress test menunjukkan latensi baca naik linear saat beban naik pada satu mesin.

**B5. SQL injection dan validasi SQL pengguna.** Permintaan internal memakai parameter `$1…`. Untuk SQL milik pengguna, aplikasi mengurai teks dengan parser PostgreSQL asli (`pg_query`) dan menolak konstruk berbahaya seperti perintah transaksi, `CONCURRENTLY`, dan fungsi tertentu (`migration/validator.go:86`, `:273`).

**B6. Prinsip hak akses minimum pada target.** Superuser target tidak dipakai menjalankan migration (README langkah 3). Tabel receipt dan checkpoint berada di skema `tocatdz_internal` yang dimiliki role `NOLOGIN`, sehingga SQL migration tidak dapat memalsukannya (`postgres/receipt.go:157`).

### C. Asinkron dan konkurensi

**C1. Job queue di database.** Permintaan eksekusi menjadi baris pada tabel `jobs` dalam transaksi yang sama dengan perubahan status *change request* dari `approved` ke `queued`, sehingga tidak mungkin ada job tanpa status, atau status tanpa job (`postgres/m2_workflow.go:295`). `UNIQUE(change_request_id)` mencegah job ganda. API mengembalikan 202 dan ID job dalam 189 ms pada pengukuran, sedangkan SQL berjalan di worker.

**C2. Worker dan `FOR UPDATE SKIP LOCKED`.** Beberapa worker dapat mengambil job tanpa saling menunggu karena baris yang sudah terkunci dilewati. Klaim juga melewati database yang sedang memiliki job `running` atau `uncertain` (`postgres/m2_worker_store.go:141-163`).

**C3. Lease, heartbeat, dan fencing token.** Lease adalah hak sementara atas job. Worker memperbarui lease secara berkala (`worker/worker.go:191-216`), dan `lease_token` naik setiap klaim sehingga worker lama yang terlambat tidak dapat mencatat hasil (`postgres/m2_worker_store.go:105`). Bila lease direbut, konteks job dibatalkan (`worker/worker.go:204-209`).

**C4. Distributed lock dengan advisory lock.** Satu database target hanya menjalankan satu migration. Lock level sesi `pg_advisory_lock` dipegang pada satu koneksi khusus, sehingga lepas otomatis bila worker mati (`postgres/targets.go:440-460`).

**C5. At-least-once dan idempotency.** Antrean boleh mengirim ulang job, tetapi dampaknya hanya sekali. Sebelum menjalankan SQL, runner memeriksa receipt; transaksi target memuat SQL dan receipt sekaligus (`worker/runner.go:99-143`). Receipt dikunci pada `execution_id` dan checksum (`worker/runner.go:55`). Pengujian: `TestM2WorkerRecoveryCompletesFromReceiptWithoutDoubleCommit` dan `TestRecoveryAfterActualCommitAcknowledgementIsLost`.

**C6. Retry, backoff eksponensial, dan jitter.** Hanya kegagalan sementara (misalnya SQLSTATE `40001`, `40P01`, kelas `08`) yang diulang. Jeda dimulai 2 detik, berlipat ganda sampai 1 menit, dan separuhnya acak (`worker/worker.go:101-112`, `:371-387`).

**C7. Rekonsiliasi dan status `uncertain`.** Bila hasil commit tidak diketahui, sistem tidak menebak. Loop pemulihan hanya membaca bukti di target dan tidak menjalankan SQL (`worker/worker.go:389-468`, uji `TestReconcileNeverRunsSQL`). Hasil yang belum terbukti menjadi `uncertain` dan menahan database sampai jelas (`worker/runner.go:156-172`).

**C8. Batch dengan checkpoint dan keyset cursor.** Batch memproses data bertahap dengan `WHERE key > $last ORDER BY key LIMIT n`, tanpa memuat seluruh dataset. Checkpoint ditulis dalam transaksi yang sama dengan batch dan ditandatangani HMAC (`worker/batch_runner.go:242-293`, `postgres/batch_target.go:126`), sehingga checkpoint ada jika dan hanya jika batch ter-commit.

**C9. Kompensasi (saga).** Pembatalan batch yang sudah commit bukan rollback transaksi total, melainkan SQL down per batch dengan urutan terbalik, dengan status `partially_reverted` bila terhenti (`worker/batch_runner.go:362-412`).

**C10. Shutdown anggun, timeout, dan pembatalan konteks.** Server dan worker menangkap `SIGINT/SIGTERM` (`cmd/worker/main.go:45`). Worker berhenti mengambil job baru tetapi menyelesaikan yang berjalan (`worker/worker.go:113-140`), dan hasil akhir dicatat dengan konteks bersih agar tidak terputus pembatalan (`worker/worker.go:291-301`).

**C11. Primitif konkurensi Go.** Pool goroutine dengan `sync.WaitGroup` (`worker/worker.go:115-139`), semaphore berupa channel berkapasitas (`security/password_hasher.go:31`, `:97-102`), mutex pada limiter (`security/login_limiter.go:24`), dan channel `done` pada heartbeat (`worker/worker.go:192-216`).

### D. API dan arsitektur backend

**D1. REST, kontrak OpenAPI, dan semantik status HTTP.** Kontrak berada di `api/openapi.yaml` (39 path) dan tipe frontend dibangkitkan darinya (`web/package.json`, skrip `gen:api`). Kode status bermakna: 202 untuk pekerjaan yang diterima, 401 tanpa sesi, 403 tanpa izin, 409 untuk konflik status, dan 429 untuk pembatasan laju (semua terukur).

**D2. Middleware, request ID, dan pemulihan panic.** `serve` menetapkan `X-Request-ID`, `Cache-Control: no-store`, membungkus respons agar status tercatat, dan memulihkan panic tanpa membocorkan nilai (`api/middleware.go:47-110`). Panic setelah respons dimulai memutus koneksi, bukan menambah JSON (`api/middleware.go:91-102`).

**D3. Optimistic concurrency pada resource.** Setiap migration dan change request memiliki `revision`, dan aksi (setuju, eksekusi) wajib menyertakan revisi yang dilihat pengguna (`api/openapi.yaml`, skema `ApprovalInput` dan `ExecuteInput`). Uji `TestConcurrentExecuteAndUpdateCAS` memeriksa balapan eksekusi dan ubah.

**D4. Pagination.** Daftar memakai `page`, `limit`, dan `has_next`. Hide rollback diterapkan sebelum pagination agar halaman tidak bolong (README bagian Riwayat).

### E. Frontend

**E1. SPA dibanding SSR.** SPA memuat satu halaman lalu memperbarui tampilan lewat API tanpa muat ulang, dan tampilan dapat menampilkan *loading state*. Hal ini penting karena migration berlangsung lama. SPA di repo adalah React 19 dengan Vite, dibangun lalu ditanam ke binary Go lewat `go:embed` (`spa/spa.go:19-20`), sehingga satu proses melayani API dan UI. Jalur `api`, `healthz`, dan `metrics` dicadangkan agar tidak dijawab halaman SPA (`spa/spa.go:33-34`). Pada M1, tampilan memakai Go template (SSR); itu digantikan seluruhnya oleh SPA di M2.

**E2. Routing sisi klien.** `react-router` mengatur rute bersarang dan guard (`web/src/App.tsx:29-66`).

**E3. State server dan polling.** Data server dikelola `@tanstack/react-query` dengan *cache* dan invalidasi (pemanggilan `invalidateQueries` pada `web/src/pages/jobs/JobMonitorPage.tsx` dan `web/src/pages/migrations/MigrationNewPage.tsx`). Halaman monitor job melakukan polling melalui `refetchInterval` (`web/src/pages/jobs/JobMonitorPage.tsx:39`).

**E4. Klien API.** Klien memakai cookie same-origin, header `X-CSRF-Token` untuk mutasi, dan galat terstruktur (`web/src/api/client.ts:51-89`).

**E5. Desain responsif.** Titik patah 768 piksel mengubah sidebar menjadi *offcanvas* (`web/src/components/layout/AppLayout.tsx:9`, `web/src/styles/shell.css:24`). Pengujian E2E mengukur scroll horizontal pada lebar 360 dan 1440 (`web/e2e/real-responsive.spec.ts`; tidak dijalankan pada sesi ini).

**E6. Pemisahan kode (code splitting).** Hanya editor SQL yang dimuat malas (`web/src/components/ui/SqlField.tsx:4`). Rute halaman tidak dimuat malas (tidak ditemukan pemakaian `lazy` untuk rute).

**E7. Cache HTTP aset.** Aset berhash dikirim `immutable` setahun, `index.html` tidak pernah di-cache, dan lainnya memakai ETag (`spa/spa.go:23-27`, `:105-113`).

### F. Observability

**F1. Structured logging.** Setiap baris log adalah objek JSON berisi `time`, `level`, `event`, `actor`, `database_id`, `job_id`, `execution_id`, `trace_id`, `span_id`, `duration_ms`, dan lainnya (`observability/logging/logger.go`). Terverifikasi: server menulis JSON ke stdout. **Catatan:** `cmd/seed` memakai format teks (terlihat saat menjalankan seed), bukan JSON; perannya hanya penyiapan data.

**F2. Distributed tracing dan propagasi konteks.** Konteks trace W3C dititipkan di kolom `jobs.trace_context` saat enqueue, lalu dipulihkan worker (`observability/tracing/tracing.go:60`, `postgres/m2_store.go:401`). Terverifikasi: ID trace permintaan `execute` sama dengan ID trace seluruh log job tersebut.

**F3. Metrik Prometheus dan kardinalitas.** Metrik antrean, lock, durasi, batch, dan pool diekspos pada listener terpisah (`observability/metrics/metrics.go:46-93`). Label dibatasi (`status`, `kind`, `mode`, `direction`, `pool`), tanpa ID pengguna, job, atau SQL, agar kardinalitas tidak meledak. Terverifikasi: 17 nama metrik `tocatdz_*` (termasuk `_bucket`, `_count`, `_sum`) tampil di `:9100/metrics`.

**F4. Dashboard dan provisioning.** Dashboard Grafana dan sumber data dimuat otomatis dari berkas (`deploy/grafana/provisioning/`, `deploy/grafana/dashboards/tocatdz.json`).

**F5. ID korelasi.** `X-Request-ID` dibuat per request dan ikut ke log serta galat (`api/middleware.go:47-58`).

**F6. Penyamaran data sensitif.** Tipe `Secret` mencetak `[REDACTED]` pada `fmt` dan `slog`, dan menolak serialisasi JSON (`security/secret.go:9-31`). Handler log menyamarkan atribut sensitif (`observability/logging/logger.go:148-170`), parameter SQL selalu `[REDACTED]` (`observability/logging/sqllog/pgx.go:58`), dan literal pada SQL disamarkan oleh redactor yang memahami AST (`migration/statement_redaction.go:30`).

### G. Pengujian dan pengiriman

**G1. Unit dibanding integration test.** Unit test memakai fake dan berjalan tanpa database. Integration test memakai PostgreSQL nyata dengan database sementara per test (`TEST_DATABASE_URL`). Terhitung 109 berkas `_test.go` Go dan 62 berkas uji frontend; seluruh `go test ./...` lulus pada sesi ini (paket `postgres` memakan sekitar 120 detik).

**G2. Test double dan injeksi dependensi.** Jam (`security.Clock`), sumber entropi, dan *hasher* disuntikkan sehingga perilaku waktu dan acak dapat diuji deterministik.

**G3. Pengujian end-to-end.** Playwright berjalan pada profil desktop dan mobile terhadap server sungguhan (`web/e2e/real*.spec.ts`; tidak dijalankan pada sesi ini).

**G4. Load dan stress testing (k6).** Beban naik 1×, 2×, 4×, 8×, lalu turun, dengan keberhasilan job dihitung dari status akhir, bukan respons 202 (`loadtest/k6/stress.js`, `docs/k6/`). **Perlu perhatian:** README sendiri mencatat ambang p95 baca 500 ms tidak terpenuhi bahkan pada beban 1× (662 ms) dan ambang kegagalan dilanggar pada 8×. Jawaban demo yang jujur adalah menunjukkan analisisnya. Stress test menemukan bahwa penulisan sesi pada setiap request memicu konflik *compare-and-swap* (kolom `revision`) sehingga 25% request gagal dengan 409. Perbaikannya menulis sesi hanya saat rotasi, kenaikan hak, atau `last_seen` lebih tua dari 30 detik (`security/auth_service.go:209-210`, `:341`).

**G5. SAST dengan CodeQL.** Workflow menganalisis Go dan JavaScript/TypeScript dengan `security-extended` (`.github/workflows/codeql.yml`). README mendokumentasikan dua temuan severity tinggi yang diperbaiki dan hasil pindai ulang nol temuan.

**G6. Kontainerisasi.** `Dockerfile` bertahap (Node untuk SPA, Go untuk binary, Alpine untuk runtime), bersifat `CGO_ENABLED=0`, dan berjalan sebagai pengguna non-root. `docker-compose.yml` memuat *healthcheck* PostgreSQL dan `depends_on: service_healthy`, serta profil `observability`.

**G7. Integrasi berkelanjutan.** Workflow `database-integration.yml` menjalankan PostgreSQL 18 dan MySQL 8.4 sebagai service lalu `go test ./...`.

## 5. Temuan dan celah

| No | Temuan | Dampak | Saran |
|---|---|---|---|
| 1 | Hasil k6 melanggar ambang p95 dan error rate. | Penguji dapat menilai ambang tidak tercapai. | Bawa analisis README dan cerita cacat sesi yang diperbaiki. |
| 2 | Rute SPA tidak dimuat malas. | Bundel awal lebih besar. | Tidak diwajibkan; sebutkan hanya bila ditanya. |
| 3 | Akun `editor` tidak ada pada `.env` lokal (`SEED_EDITOR_PASSWORD` kosong). | Alur persetujuan butuh pemohon yang berbeda dari leader. | Lihat catatan di bagian 7. |

## 6. Bank pertanyaan demo dan jawaban 30 detik

1. **Mengapa aplikasi mengembalikan 202?** Eksekusi dapat lama. API hanya mengantre job lalu mengembalikan ID, dan SPA memantau statusnya.
2. **Bagaimana job tidak berjalan dua kali?** Job dapat terkirim ulang, tetapi transaksi target memuat receipt per `execution_id`, dan runner memeriksa receipt sebelum menjalankan SQL.
3. **Apa yang terjadi bila worker mati saat memegang lock?** Koneksi putus, advisory lock sesi dilepas PostgreSQL, transaksi dibatalkan, dan lease habis. Loop rekonsiliasi membaca bukti tanpa menjalankan SQL ulang.
4. **Apa arti `uncertain`?** Hasil commit tidak dapat dibuktikan. Database ditahan sampai ada bukti agar tidak terjadi double commit atau migration berikutnya di atas kondisi yang tidak jelas.
5. **Mengapa `SKIP LOCKED`?** Worker lain melewati job yang sedang diklaim, sehingga tidak saling menunggu dan tidak mengambil job yang sama.
6. **Bagaimana batch bekerja tanpa memuat seluruh data?** Kursor `WHERE key > last ORDER BY key LIMIT n`, satu transaksi per batch, dan checkpoint di transaksi yang sama.
7. **Bagaimana membatalkan migration batch yang sebagian sudah commit?** Kompensasi per batch dengan SQL down, urutan terbalik, memakai key tersimpan. Bila terhenti, status `partially_reverted` dan dapat dilanjutkan.
8. **Mengapa SQL up dan down immutable?** Rollback harus memakai SQL yang disetujui dan benar-benar dijalankan. Trigger database menolak perubahan definisi beku.
9. **Apa itu optimistic concurrency, dan di mana dipakai?** Aksi menyertakan `revision` yang dilihat pengguna. Bila sudah berubah, server menolak dengan 409. Dipakai pada sesi, change request, dan migration.
10. **Bagaimana trace menembus antrean?** Konteks W3C disimpan di `jobs.trace_context` saat enqueue lalu dipulihkan worker, sehingga span API dan worker berada dalam satu trace.
11. **Mengapa label metrik dibatasi?** ID pengguna, job, dan SQL membuat kardinalitas meledak dan membebani Prometheus. Hanya status, kind, mode, direction, dan pool yang dipakai.
12. **Apa yang ditemukan stress test?** Penulisan sesi pada setiap request memicu konflik CAS sehingga 25% request gagal. Perbaikannya menulis hanya saat rotasi atau `last_seen` lebih tua dari 30 detik.
13. **Mengapa SPA, bukan SSR?** Pembaruan tanpa muat ulang dan *loading state* penting karena migration lama. Aplikasi tetap dilayani satu proses karena SPA ditanam ke binary.

## 7. Hasil verifikasi yang dijalankan

Lingkungan: PostgreSQL 17 di Docker (`localhost:5433`), server dari `main` dengan `EMBEDDED_WORKER=true`, data demo dari `cmd/seed`. Semua nilai rahasia disamarkan.

| Pengecekan | Hasil |
|---|---|
| `go test ./... -count=1` dengan `TEST_DATABASE_URL` | Seluruh paket `ok`; MySQL dilewati karena `TEST_MYSQL_TARGET_DSN` tidak diset |
| Editor membuat draft, mengajukan | 201, 201; persetujuan diminta dari `pengamat` (view_only) dan `pengembang` (view_edit) |
| Pemohon (bukan leader) menyetujui; eksekusi sebelum approval | 403; 409 |
| Dua leader menyetujui, lalu `execute` | status `approved`; 202 dalam 189 ms dengan status awal `queued` |
| Job | `succeeded`; tabel probe terbentuk pada database `demo` |
| Rollback (change request baru, approval ulang, execute) | job `succeeded`; tabel probe terhapus; posisi berpindah dengan `can_forward: true` |
| Rollback ulang pada eksekusi yang sudah dibatalkan | 409 `conflict` |
| `history` penuh / `hide_rollback=true` | dua entri / kosong (pasangan eksekusi dan rollback keduanya tersembunyi) |
| Metrik `:9100/metrics` | 17 nama `tocatdz_*`; `tocatdz_jobs{status="succeeded"} 2` |
| Urutan log satu job | `job.enqueued` → `job.claimed` → `lock.acquire.start` → `lock.acquired` → `job.revalidated` → `sql.exec.*` → `tx.commit` → `lock.released` → `job.succeeded` → `history.appended` |
| Korelasi trace | ID trace `POST …/execute` sama dengan ID trace log job (satu ID trace unik untuk job itu) |

**Tidak dijalankan (Unverified):** mematikan worker di tengah batch secara langsung (hanya melalui uji otomatis yang lulus), dataset 500.000 baris dan durasi UPDATE (angka README), uji MySQL, Playwright, k6, CodeQL, serta tumpukan Grafana/Loki/Tempo.

**Jejak yang ditinggalkan pada data lokal.** Untuk menguji alur persetujuan, pengguna `editor` dibuat di database platform lokal dengan password acak yang tidak disimpan, dan masuk ke group `pengembang`. Tabel probe pada `demo` sudah dihapus oleh rollback. Layanan server dihentikan dan kontainer PostgreSQL dihentikan, dengan data volume tetap ada.
