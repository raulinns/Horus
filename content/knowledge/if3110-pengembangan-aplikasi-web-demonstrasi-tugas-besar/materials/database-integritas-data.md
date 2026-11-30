---
title: Database dan Integritas Data
---

## Gambaran besar

Tocatdz menyimpan seluruh negara penting di database: approval, job, checkpoint, dan riwayat. Keputusan ini membawa konsekuensi, karena database harus menjadi penjaga terakhir kebenaran data, bukan sekadar tempat menyimpan. Jika aturan hanya hidup di kode aplikasi, satu bug atau satu jalur akses yang terlewat sudah cukup untuk merusaknya. Karena itu kelompok ini membahas enam konsep yang bekerja bersama: migration sebagai fitur domain, transaksi, invariant di level database, connection pool, validasi SQL pengguna, dan prinsip hak akses minimum.

Urutan pembahasan mengikuti dari yang paling dekat dengan data ke yang paling dekat dengan perbatasan sistem. Kita mulai dari bentuk data migration, lalu cara eksekusinya dijaga transaksi, lalu aturan yang dipaksakan database, dan terakhir pertahanan pada perbatasan antara platform dan database target.

## Migration sebagai fitur domain

Pada banyak proyek, migration hanyalah alat pengembang untuk mengubah skema. Pada Tocatdz, migration adalah data yang dikelola aplikasi untuk pengguna, sehingga ia harus diperlakukan seperti catatan hukum: jelas isinya, jelas versinya, dan tidak dapat diubah diam-diam setelah dipakai.

### Konsep

Sebuah migration memuat SQL up, SQL down atau penanda irreversible beserta alasannya, nomor versi, dan checksum. Prinsip evolusi skema yang berurutan dan dapat dilacak ini berasal dari praktik schema migration, yang menekankan bahwa perubahan skema harus berupa urutan langkah terversi, bukan suntingan bebas pada database hidup. Karena riwayat itu menjadi dasar rollback, isinya harus immutable begitu sudah dieksekusi.

### Implementasi di Tocatdz

Tiga lapisan menjaga migration. Pertama, trigger `migrations_protect_definition` menolak perubahan pada definisi yang sudah beku (`postgres/schema/0003_m2_workflow.sql:48-87`). Kedua, trigger `migrations_protect_history` menjaga riwayat migration yang sudah dieksekusi (`postgres/schema/0001_platform.sql:96-117`). Ketiga, indeks unik parsial `migrations_one_pending_idx` menjamin hanya ada satu migration berstatus `pending` untuk setiap database (`postgres/schema/0001_platform.sql:92`).

Indeks unik parsial adalah indeks unik yang hanya berlaku pada baris yang memenuhi sebuah kondisi, di sini `WHERE status = 'pending'`. Dengan kondisi itu, database boleh memiliki banyak migration lama, tetapi hanya satu yang menunggu giliran.

> [!example] Contoh
> Buatan penulis, berdasarkan `postgres/schema/0001_platform.sql:92`.
> Database $D$ sudah memiliki migration `v1` dan `v2` dengan status selesai, serta `v3` berstatus `pending`. Upaya menambahkan `v4` berstatus `pending` untuk $D$ ditolak oleh database dengan pelanggaran keunikan, walaupun aplikasi lupa memeriksanya. Upaya itu tidak mengganggu `v1` dan `v2`, karena keduanya tidak berstatus `pending`.

### Alternatif yang tidak dipilih

Alternatif yang umum adalah memeriksa aturan "satu pending per database" di kode aplikasi sebelum menyisipkan baris. Cara ini rentan terhadap race condition: dua permintaan yang berjalan bersamaan sama-sama lolos pemeriksaan, lalu keduanya menyisipkan. Indeks unik memindahkan penjagaan ke tempat yang melihat semua penulisan.

### Risiko jika salah

Bila definisi beku dapat diubah, rollback dapat menjalankan SQL yang berbeda dari yang pernah disetujui dan dijalankan. Bila riwayat dapat ditimpa, audit trail kehilangan nilai pembuktiannya.

## Transaksi dan ACID

Setelah migration terdefinisi, pertanyaan berikutnya adalah bagaimana ia dijalankan tanpa meninggalkan database pada keadaan setengah jadi.

### Konsep

Transaksi adalah satu unit kerja yang berlaku seluruhnya atau tidak sama sekali. Properti ACID menjelaskan jaminannya: atomicity, consistency, isolation, dan durability, sebagaimana dirumuskan Härder dan Reuter (1983). Pada PostgreSQL, perintah `BEGIN` hingga `COMMIT` membentuk transaksi, sedangkan `ROLLBACK` membatalkan semua perubahan di dalamnya.

### Implementasi di Tocatdz

Eksekusi migration biasa berjalan dalam satu transaksi di database target. Runner membuka transaksi (`target.Begin`), menjalankan SQL, menulis receipt, lalu melakukan commit (`worker/runner.go:119-143`). Jika SQL atau penulisan receipt gagal, runner memanggil rollback dan menandai kegagalan sebagai kegagalan biasa yang dapat dilaporkan. SQL dan receipt berada dalam transaksi yang sama, sehingga keduanya ada bersama atau sama-sama tidak ada.

Pada mode batch, setiap batch memakai transaksi sendiri (`worker/batch_runner.go:242-293`). Konsekuensinya, migration batch tidak atomic secara keseluruhan; yang atomic adalah tiap batch. Itulah alasan mode batch memerlukan checkpoint dan kompensasi, yang dibahas pada materi Asinkron dan Konkurensi.

> [!warning] Miskonsepsi umum
> Buatan penulis.
> Keyakinan yang keliru: "Karena memakai transaksi, hasil migration pasti jelas." Pernyataan yang benar: commit dapat gagal dikonfirmasi, misalnya koneksi putus tepat setelah `COMMIT` dikirim, sehingga pemanggil tidak tahu apakah perubahan berlaku. Runner Tocatdz menangani kasus ini dengan status `uncertain` (`worker/runner.go:119-143`), bukan dengan menebak.

### Alternatif yang tidak dipilih

Satu transaksi raksasa untuk seluruh migration batch memberi atomicity penuh, tetapi menahan lock lama dan membuat rollback sangat mahal untuk tabel besar. Tocatdz memilih transaksi per batch dengan kompensasi sebagai penggantinya.

### Risiko jika salah

Tanpa transaksi, kegagalan di tengah SQL dapat meninggalkan skema setengah berubah. Tanpa menaruh receipt di transaksi yang sama, sistem tidak dapat membuktikan apakah SQL pernah berlaku.

## Invariant di level database

Aturan bisnis yang penting sebaiknya tidak bergantung pada kehati-hatian setiap pemanggil.

### Konsep

Invariant adalah kondisi yang harus selalu benar bagi data. Database relasional menyediakan mekanisme untuk memaksakannya, yaitu constraint `CHECK`, `UNIQUE`, kunci asing, indeks unik parsial, dan trigger. Dokumentasi PostgreSQL menjelaskan bahwa constraint diperiksa oleh database pada setiap penulisan, apa pun sumbernya.

### Implementasi di Tocatdz

Tocatdz memakai beberapa bentuk sekaligus. Indeks unik parsial `change_requests_one_open_idx` menjamin hanya ada satu change request terbuka untuk setiap database (`postgres/schema/0003_m2_workflow.sql:134`). Tabel riwayat `attempt_*` bersifat append-only melalui trigger yang menolak perubahan dan melalui penolakan `TRUNCATE` (`postgres/schema/0005_attempt_history.sql:55-77`). Trigger identitas juga menjaga kolom `history_id` agar tidak berubah (`postgres/schema/0005_attempt_history.sql:17-77`).

Pola ini menghasilkan jaminan yang tidak dapat dilewati oleh bug aplikasi. Walaupun ada jalur kode yang lupa memeriksa, database menolak penulisannya.

> [!example] Contoh
> Buatan penulis, berdasarkan `postgres/schema/0005_attempt_history.sql:55-77`.
> Sebuah skrip pemeliharaan menjalankan `UPDATE` pada tabel `attempt_*` untuk "merapikan" catatan kegagalan lama. Trigger append-only menolak pernyataan itu dengan error, sehingga catatan kegagalan tetap utuh sebagai bukti audit.

### Alternatif yang tidak dipilih

Alternatifnya adalah validasi di service saja. Cara ini lebih mudah diuji dan lebih fleksibel, tetapi hanya melindungi jalur yang melewati service. Tocatdz memakai keduanya: service untuk pesan galat yang jelas, database sebagai jaring pengaman.

### Risiko jika salah

Tanpa invariant di database, jalur akses baru seperti skrip, migrasi data, atau fitur yang ditambah kemudian dapat melanggar aturan tanpa disadari. Kerusakan semacam ini biasanya baru terlihat ketika data sudah tidak dapat diperbaiki dengan mudah.

## Connection pool

Setiap request web memerlukan koneksi ke database, padahal membuka koneksi baru itu mahal.

### Konsep

Connection pool menyimpan sekumpulan koneksi terbuka yang dipakai bergantian oleh banyak request. Biaya yang dihindari mencakup jabat tangan jaringan, autentikasi, dan inisialisasi sesi pada setiap request. Ukuran pool juga membatasi beban bagi database, sebagaimana dibahas pada panduan ukuran pool HikariCP: pool yang terlalu besar justru memperlambat database karena rebutan sumber daya.

### Implementasi di Tocatdz

Aplikasi memakai `pgxpool` dari pustaka pgx (`postgres/db.go:31`, fungsi `Open` yang mengembalikan `*pgxpool.Pool`). Statistik pool diekspos sebagai metrik Prometheus: jumlah koneksi menurut state, total waktu menunggu koneksi, dan jumlah pengambilan koneksi (`observability/metrics/metrics.go:63-65`). Menurut dokumen konsep, stress test menunjukkan latensi baca naik hampir linear saat beban naik pada satu mesin, yang konsisten dengan antrean menunggu koneksi.

### Alternatif yang tidak dipilih

Membuka satu koneksi per request paling sederhana, tetapi boros dan tidak tahan beban. Satu koneksi bersama untuk semua request menghilangkan biaya pembukaan, tetapi menyerialkan seluruh query.

### Risiko jika salah

Pool terlalu kecil membuat request menunggu lama. Pool terlalu besar membebani database dengan koneksi yang bersaing. Pool yang tidak diukur membuat kedua masalah itu sulit dikenali, sehingga metrik pool menjadi bagian dari desain, bukan tambahan.

## SQL injection dan validasi SQL pengguna

Tocatdz menghadapi dua jenis SQL yang sangat berbeda: SQL milik aplikasi dan SQL milik pengguna.

### Konsep

SQL injection terjadi ketika data yang tidak tepercaya diperlakukan sebagai bagian dari perintah SQL. Cara pencegahan utama menurut OWASP adalah query berparameter, yang memisahkan struktur perintah dari nilainya. Namun, produk ini justru menjalankan SQL yang ditulis pengguna, sehingga parameterisasi saja tidak cukup. SQL pengguna harus diurai dan dibatasi.

### Implementasi di Tocatdz

Permintaan internal memakai parameter bernomor seperti `$1`, misalnya pada klaim job dan pencarian definisi (`postgres/m2_worker_store.go:105`). Untuk SQL milik pengguna, aplikasi mengurai teks dengan parser PostgreSQL asli melalui pustaka pg_query, yaitu `pgquery.ParseToJSON` (`migration/validator.go:86`). Validator kemudian menelusuri pohon sintaks dan menolak konstruk berbahaya: perintah transaksi (`SQLRejection("transaction")`), `CONCURRENTLY` (`SQLRejection("concurrent")`), dan pernyataan yang tidak ada di daftar yang diizinkan (`migration/validator.go:273`).

Menolak perintah transaksi penting karena runner sudah membungkus SQL dalam transaksinya sendiri. Bila SQL pengguna dapat menjalankan `COMMIT` atau `BEGIN`, ia dapat memecah batas transaksi dan membuat receipt tidak lagi sahih. `CONCURRENTLY` ditolak karena perintah semacam itu tidak boleh berjalan di dalam transaksi.

> [!example] Contoh
> Buatan penulis, berdasarkan `migration/validator.go:273`.
> Pengguna mengirim `COMMIT; DROP TABLE users;` sebagai migration. Parser mengurai teks menjadi dua pernyataan. Pernyataan pertama berjenis `TransactionStmt`, sehingga validator menolak seluruh migration sebelum ada baris SQL yang dijalankan.

### Alternatif yang tidak dipilih

Alternatif yang rapuh adalah menyaring teks dengan ekspresi reguler atau daftar kata terlarang. Cara itu mudah dikelabui oleh komentar, huruf besar kecil, atau pemisahan kata. Parser asli menafsirkan SQL persis seperti PostgreSQL, sehingga tidak ada ruang perbedaan tafsir.

### Risiko jika salah

Validator yang longgar membuat SQL pengguna dapat merusak jaminan transaksi dan receipt. Validator yang salah membaca SQL membuka celah yang tidak terlihat oleh uji sederhana.

## Prinsip hak akses minimum pada target

Platform harus berhati-hati karena ia menyentuh database yang bukan miliknya.

### Konsep

Prinsip hak akses minimum (least privilege) menyatakan bahwa setiap subjek hanya diberi hak yang benar-benar diperlukan. Prinsip ini dirumuskan Saltzer dan Schroeder (1975) dan tetap menjadi dasar desain sistem aman. Dampaknya, bila satu komponen dibobol atau salah, kerusakan terbatas pada hak yang ia punya.

### Implementasi di Tocatdz

Menurut README proyek (langkah 3), superuser target tidak dipakai menjalankan migration. Tabel receipt dan checkpoint berada di skema `tocatdz_internal` yang dimiliki role `NOLOGIN`, sehingga SQL migration tidak dapat memalsukan bukti eksekusi. Pembuatan role pemilik itu terlihat pada pernyataan `CREATE ROLE ... NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT` (`postgres/receipt.go:157`). Role untuk menjalankan migration dibuat terpisah dengan hak terbatas, tepat sebelum pernyataan itu.

Role `NOLOGIN` tidak dapat dipakai untuk masuk, sehingga skema internal tidak dapat disentuh oleh koneksi biasa. Akibatnya, receipt hanya dapat ditulis oleh jalur yang memang dirancang menulisnya.

### Alternatif yang tidak dipilih

Menjalankan migration dengan superuser target paling mudah, karena semua perintah pasti berhasil. Namun, SQL pengguna lalu dapat mengubah receipt, mengambil alih role, atau membaca data di luar cakupan.

### Risiko jika salah

Bila migration berjalan sebagai superuser, validator SQL menjadi satu-satunya pertahanan, dan satu kelemahan pada validator berarti kompromi penuh atas database target. Bila receipt dapat dipalsukan, mekanisme idempotency kehilangan dasarnya.

Dengan data yang terlindungi di sisi database, pertanyaan berikutnya adalah bagaimana pekerjaan itu dijalankan secara asinkron dan aman dari kegagalan di tengah jalan. Materi Asinkron dan Konkurensi membahasnya.
