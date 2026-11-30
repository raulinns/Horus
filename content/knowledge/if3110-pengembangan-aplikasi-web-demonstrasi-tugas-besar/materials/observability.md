---
title: Observability
---

## Gambaran besar

Sistem yang melibatkan antrean dan worker tidak dapat dipahami hanya dari satu proses. Permintaan lahir di API, menunggu di tabel `jobs`, lalu dijalankan worker di waktu dan mungkin proses yang berbeda. Observability adalah kemampuan menjawab pertanyaan tentang perilaku sistem dari data yang ia keluarkan sendiri. Tiga sinyal lazim digunakan, yaitu log, trace, dan metrik, dan Tocatdz memakai ketiganya. Kelompok ini membahas enam konsep: structured logging, distributed tracing, metrik, dashboard, ID korelasi, dan penyamaran data sensitif.

## Structured logging

### Konsep

Structured logging menulis setiap kejadian sebagai objek dengan kolom bernama, biasanya JSON, bukan kalimat bebas, sehingga mesin dapat menyaring dan menggabungkannya. Prinsip Twelve-Factor App menyarankan aplikasi menulis log sebagai aliran peristiwa ke stdout dan menyerahkan pengumpulannya kepada lingkungan.

### Implementasi di Tocatdz

Setiap baris log adalah objek JSON berisi `time`, `level`, `event`, `actor`, `database_id`, `job_id`, `execution_id`, `trace_id`, `span_id`, `duration_ms`, dan kolom lain (`observability/logging/logger.go`). Menurut dokumen konsep, server terbukti menulis JSON ke stdout. Perintah `cmd/seed` memakai format teks, tetapi perannya hanya menyiapkan data.

> [!example] Contoh
> Dari dokumen konsep Milestone 2.
> Urutan log satu job yang diamati: `job.enqueued`, `job.claimed`, `lock.acquire.start`, `lock.acquired`, `job.revalidated`, `sql.exec.*`, `tx.commit`, `lock.released`, `job.succeeded`, dan `history.appended`. Urutan ini menunjukkan siklus hidup job dari antrean sampai riwayat.

### Alternatif yang tidak dipilih

Log teks bebas mudah dibaca manusia tetapi sulit diurai. Menulis ke berkas internal menyulitkan pengumpulan di kontainer.

### Risiko jika salah

Tanpa kolom `job_id` atau `execution_id`, menelusuri satu job di antara ribuan baris log menjadi pencarian teks manual.

## Distributed tracing dan propagasi konteks

### Konsep

Trace merekam perjalanan satu permintaan melintasi komponen sebagai rangkaian span (Sigelman dkk., 2010, Dapper). Standar W3C Trace Context mendefinisikan header `traceparent` agar konteks trace dapat diteruskan antarproses. Pada antrean, konteks harus disimpan bersama pesan, karena tidak ada permintaan HTTP yang membawanya.

### Implementasi di Tocatdz

Konteks trace W3C dititipkan di kolom `jobs.trace_context` saat enqueue (struktur dengan `traceparent` pada `observability/tracing/tracing.go:60`, dan pembacaan kolom pada `postgres/m2_store.go:401`), lalu dipulihkan oleh worker. Menurut dokumen konsep, ID trace permintaan `POST …/execute` sama dengan ID trace seluruh log job tersebut, sehingga span API dan worker berada dalam satu trace.

### Alternatif yang tidak dipilih

Trace terpisah per proses membuat penelusuran lintas antrean terputus. Menyimpan ID trace sebagai teks bebas kehilangan interoperabilitas.

### Risiko jika salah

Tanpa propagasi, latensi antrean dan eksekusi tidak dapat dikaitkan dengan permintaan yang memicunya.

## Metrik Prometheus dan kardinalitas

### Konsep

Metrik adalah angka agregat terhadap waktu, seperti counter, gauge, dan histogram. Label menambah dimensi, tetapi setiap kombinasi nilai label membentuk deret waktu baru. Dokumentasi Prometheus memperingatkan agar label tidak berisi nilai dengan kardinalitas tinggi seperti ID pengguna.

### Implementasi di Tocatdz

Metrik antrean, lock, durasi, batch, dan pool diekspos pada listener terpisah (`observability/metrics/metrics.go:46-93`), dengan bucket histogram dari 0,01 sampai 900 detik (`metrics.go:47`). Label dibatasi pada status, kind, mode, direction, dan pool, tanpa ID pengguna, job, atau SQL. Dokumen konsep mencatat 17 nama metrik `tocatdz_*` tampil di `:9100/metrics`, dan `tocatdz_jobs{status="succeeded"}` bernilai 2 setelah dua job.

### Alternatif yang tidak dipilih

Label per job memberi detail tetapi menciptakan deret tak terbatas. Detail per job lebih tepat berada di log dan trace.

### Risiko jika salah

Ledakan kardinalitas menghabiskan memori Prometheus dan memperlambat kueri dashboard.

## Dashboard dan provisioning

### Konsep

Dashboard menyajikan metrik secara visual. Provisioning memuat sumber data dan dashboard dari berkas saat Grafana mulai, sehingga lingkungan dapat dibangun ulang tanpa klik manual.

### Implementasi di Tocatdz

Konfigurasi berada di `deploy/grafana/provisioning/`, dan dashboard di `deploy/grafana/dashboards/tocatdz.json`. Dokumen konsep menandai tumpukan Grafana, Loki, dan Tempo sebagai belum dijalankan pada sesi verifikasi.

### Alternatif yang tidak dipilih

Dashboard dibuat manual di antarmuka sulit direproduksi dan tidak tercatat di repositori.

### Risiko jika salah

Dashboard yang hilang saat kontainer dibuat ulang memaksa pembuatan ulang manual.

## ID korelasi

### Konsep

ID korelasi adalah pengenal yang melekat pada satu permintaan dan ikut ke setiap log dan galat, sehingga penelusuran lintas baris menjadi mungkin.

### Implementasi di Tocatdz

Header `X-Request-ID` dibuat per request bila belum ada, memakai 16 byte acak, dan ikut ke log serta galat (`api/middleware.go:47-58`).

### Alternatif yang tidak dipilih

Tanpa ID, pencocokan log bergantung pada kemiripan waktu, yang tidak andal ketika banyak request paralel.

### Risiko jika salah

ID yang dapat ditebak atau disuntikkan klien tanpa batas dapat mengotori log.

## Penyamaran data sensitif

### Konsep

Log yang bocor adalah salah satu sumber kebocoran data. OWASP Logging Cheat Sheet menyarankan agar kata sandi, token, dan data pribadi tidak dicatat. Penyamaran paling aman bila dijadikan perilaku bawaan tipe data, bukan kebiasaan pemrogram.

### Implementasi di Tocatdz

Tipe `Secret` mencetak `[REDACTED]` pada `fmt` dan `slog`, dan menolak serialisasi JSON (`security/secret.go:9-31`). Handler log menyamarkan atribut sensitif (`observability/logging/logger.go:148-170`). Parameter SQL selalu `[REDACTED]` (`observability/logging/sqllog/pgx.go:58`). Literal pada SQL disamarkan oleh redactor yang memahami AST melalui `pgquery.Normalize` (`migration/statement_redaction.go:30`).

> [!warning] Miskonsepsi umum
> Buatan penulis.
> Keyakinan yang keliru: "Cukup tidak mencatat kata sandi secara sengaja." Pernyataan yang benar: nilai sensitif dapat masuk lewat galat, parameter query, atau struktur yang dicetak utuh. Karena itu tipe `Secret` menyamarkan dirinya sendiri di setiap jalur pencetakan.

### Alternatif yang tidak dipilih

Filter regex pada keluaran log mudah terlewat oleh format baru. Menghapus semua parameter menghilangkan konteks debugging.

### Risiko jika salah

Satu baris log yang memuat SQL dengan data pelanggan dapat berpindah ke sistem pihak ketiga dan tersimpan lama.

Observability memberi kita bukti perilaku sistem. Bagian terakhir membahas bagaimana bukti itu dipakai untuk menguji dan mengirim sistem dengan percaya diri.
