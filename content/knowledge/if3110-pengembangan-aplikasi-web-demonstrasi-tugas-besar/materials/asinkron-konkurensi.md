---
title: Asinkron dan Konkurensi
---

## Gambaran besar

Eksekusi migration dapat berlangsung lama, dan proses yang menjalankannya dapat mati kapan saja. Dua fakta ini membentuk seluruh desain pada kelompok ini. Karena eksekusi lama, API tidak boleh menunggunya, sehingga pekerjaan dititipkan pada antrean dan worker. Karena proses dapat mati, status pekerjaan tidak boleh hidup di memori, sehingga ia disimpan di database bersama bukti yang dapat diperiksa ulang.

Sebelas konsep di bawah ini mengikuti perjalanan satu job. Job lahir di antrean, diambil worker, dijaga lease dan lock, dijalankan dengan jaminan idempotency, diulang bila gagal sementara, direkonsiliasi bila hasilnya tidak jelas, dan dihentikan dengan rapi. Pada mode batch, perjalanan itu ditambah checkpoint dan kompensasi.

## Job queue di database

Pertanyaan pertama: bagaimana API dapat menjawab cepat tanpa kehilangan pekerjaan yang sudah diterima?

### Konsep

Job queue adalah daftar pekerjaan yang menunggu diproses secara asinkron. Antrean dapat berupa broker khusus atau tabel di database. Memakai tabel di database yang sama dengan data bisnis memungkinkan penambahan job dan perubahan status terjadi dalam satu transaksi. Pola ini berkerabat dengan transactional outbox, yang menaruh pesan keluar di database yang sama agar tidak terpisah dari perubahan datanya.

### Implementasi di Tocatdz

Fungsi `EnqueueApproved` mengubah status change request dari `approved` ke `queued` dan menyisipkan baris pada tabel `jobs` di dalam satu transaksi (`postgres/m2_workflow.go:295`). Fungsi itu memeriksa status, revision, dan kelengkapan approval sebelum menyisipkan, dan eksekusi ganda untuk change request yang sama mengembalikan job yang sudah ada, bukan job baru. Dokumen konsep menyebut batasan `UNIQUE(change_request_id)` sebagai penjaga lapis kedua. Akibatnya, tidak mungkin ada job tanpa status, atau status tanpa job.

Hasil pengukuran pada dokumen konsep memperlihatkan API mengembalikan status 202 beserta ID job dalam 189 ms, sedangkan SQL berjalan di worker.

> [!example] Contoh
> Dari dokumen konsep Milestone 2.
> Pengguna menekan eksekusi pada change request yang sudah `approved`. API membalas 202 dengan ID job dalam 189 ms dan status awal `queued`. Pengguna lalu memantau status job dari halaman monitor sampai berubah menjadi `succeeded`.

### Alternatif yang tidak dipilih

Broker terpisah seperti antrean pesan memberi throughput tinggi, tetapi menambah komponen dan membuka celah dua sistem tidak sinkron, misalnya status berubah tetapi pesan gagal terkirim. Pada skala tugas ini, tabel di database yang sama menghilangkan celah itu.

### Risiko jika salah

Bila status diubah di satu transaksi dan job dibuat di transaksi lain, kegagalan di antaranya meninggalkan permintaan yang tampak antre padahal tidak ada pekerjanya.

## Worker dan FOR UPDATE SKIP LOCKED

Setelah job ada di tabel, beberapa worker harus mengambilnya tanpa berebut.

### Konsep

Klausa `FOR UPDATE SKIP LOCKED` pada PostgreSQL mengunci baris yang dipilih dan melewati baris yang sudah dikunci transaksi lain. Dokumentasi PostgreSQL menyebut perilaku ini cocok untuk tabel yang berperan sebagai antrean, karena pembaca tidak saling menunggu. Hasilnya adalah pembagian pekerjaan tanpa job ganda.

### Implementasi di Tocatdz

Fungsi `ClaimJob` memilih satu job `queued` dengan `LIMIT 1 FOR UPDATE OF j SKIP LOCKED`, lalu memperbaruinya menjadi `running` dalam satu pernyataan (`postgres/m2_worker_store.go:141-163`). Kandidat juga harus memenuhi dua syarat tambahan: tidak ada job lain pada database yang sama berstatus `running` atau `uncertain` (`postgres/m2_worker_store.go:155`), dan database tidak sedang tertahan barrier. Setiap worker menjalankan loop klaim dengan jumlah goroutine sesuai `Concurrency` (`worker/worker.go:114-140`).

### Alternatif yang tidak dipilih

Tanpa `SKIP LOCKED`, worker kedua menunggu sampai worker pertama selesai atau mengambil job yang sama setelah lock dilepas. Cara lain adalah worker tunggal, yang aman tetapi tidak dapat memproses database berbeda secara paralel.

### Risiko jika salah

Klaim tanpa penguncian dapat menghasilkan dua worker yang menjalankan job yang sama. Klaim yang tidak melewati database sibuk melanggar aturan satu database satu migration.

## Lease, heartbeat, dan fencing token

Worker dapat mati atau terhenti lama tanpa memberi tahu siapa pun. Sistem perlu cara menarik kembali pekerjaan itu.

### Konsep

Lease adalah hak sementara atas sebuah sumber daya yang kedaluwarsa bila tidak diperbarui (Gray dan Cheriton, 1989). Pemegang lease memperbarui secara berkala, yang disebut heartbeat. Namun, pemegang lama dapat terlambat bangun setelah lease direbut orang lain. Kleppmann (2016) menunjukkan bahwa lock berbasis waktu saja tidak aman, dan solusinya adalah fencing token, yaitu nomor yang naik setiap kali hak diberikan, sehingga penerima menolak penulisan dari token lama.

### Implementasi di Tocatdz

Fungsi `heartbeat` menjalankan goroutine yang memperbarui lease setiap sepertiga durasi lease (`worker/worker.go:191-216`). Bila pembaruan mengembalikan konflik, worker mencatat `job.lease_lost` dan membatalkan konteks job (`worker/worker.go:204-209`). Kolom `lease_token` naik setiap klaim (`lease_token = j.lease_token + 1`), dan fungsi `fence` hanya mengunci job bila token pemanggil masih sama (`postgres/m2_worker_store.go:105`). Worker lama yang terlambat gagal dengan konflik dan tidak dapat mencatat hasil.

> [!example] Contoh
> Buatan penulis, berdasarkan `postgres/m2_worker_store.go:105`.
> Worker $A$ mengklaim job dengan token $7$, lalu terhenti 2 menit. Lease habis, worker $B$ mengklaim ulang dengan token $8$. Ketika $A$ pulih dan mencoba mencatat hasil dengan token $7$, kondisi `lease_token = 7` tidak cocok dan pencatatan ditolak.

### Alternatif yang tidak dipilih

Lock berbasis waktu tanpa token lebih sederhana tetapi tidak menolak penulis basi. Cara lain adalah koordinator terpisah seperti layanan konsensus, yang lebih kuat tetapi menambah komponen.

### Risiko jika salah

Tanpa fencing, dua worker dapat sama-sama merasa berhak menulis hasil, sehingga status akhir ditentukan oleh siapa yang terakhir menulis.

## Distributed lock dengan advisory lock

Lease melindungi antrean, sedangkan database target memerlukan perlindungannya sendiri.

### Konsep

Advisory lock pada PostgreSQL adalah lock yang maknanya ditentukan aplikasi. Lock level sesi dipegang sampai dilepas atau sampai koneksi berakhir, sehingga kematian proses melepaskannya secara otomatis. Sifat ini membuatnya cocok sebagai mutual exclusion antarproses.

### Implementasi di Tocatdz

`WithDatabaseLock` mengambil satu koneksi khusus dari pool, menjalankan `SELECT pg_advisory_lock($1)`, lalu melepasnya dengan `pg_advisory_unlock` saat selesai (`postgres/targets.go:440-460`). Bila unlock gagal, kode menutup koneksi karena penutupan koneksi pun melepas session lock. Lock dipegang pada satu koneksi yang sama selama job, sebab lock sesi hanya berlaku pada sesi yang memintanya.

### Alternatif yang tidak dipilih

Lock level transaksi (`pg_advisory_xact_lock`) lepas saat commit, padahal job mencakup beberapa transaksi pada mode batch. Lock berbasis baris pada tabel kontrol memerlukan pembersihan manual bila proses mati.

### Risiko jika salah

Lock yang dipegang pada koneksi berbeda dari yang menjalankan SQL tidak melindungi apa pun. Lock yang tidak lepas saat proses mati membuat database tidak dapat dimigrasi sampai ada intervensi.

## At-least-once dan idempotency

Antrean yang andal biasanya menjamin pekerjaan dikirim minimal sekali, yang berarti dapat terkirim berulang.

### Konsep

Pada sistem terdistribusi, pengiriman tepat satu kali sulit dijamin, sehingga praktik yang lazim adalah at-least-once delivery ditambah operasi idempotent. Operasi idempotent memberi hasil sama walaupun dijalankan berulang (Helland, 2012). Pola Idempotent Receiver pada Enterprise Integration Patterns menggambarkan penerima yang mengenali dan mengabaikan duplikat.

### Implementasi di Tocatdz

Sebelum menjalankan SQL, runner memeriksa receipt. Transaksi target memuat SQL dan receipt sekaligus: SQL dijalankan, receipt ditulis, lalu commit (`worker/runner.go:99-143`). Receipt dikunci pada `execution_id` dan checksum melalui `ReceiptKey` (`worker/runner.go:55`). Bila job terkirim ulang setelah commit berhasil, receipt yang sudah ada membuktikan eksekusi telah terjadi, sehingga SQL tidak dijalankan lagi. Dokumen konsep menyebut dua uji yang memeriksanya: `TestM2WorkerRecoveryCompletesFromReceiptWithoutDoubleCommit` dan `TestRecoveryAfterActualCommitAcknowledgementIsLost`.

> [!warning] Miskonsepsi umum
> Buatan penulis.
> Keyakinan yang keliru: "Antrean yang baik tidak pernah mengirim job dua kali." Pernyataan yang benar: pengiriman ulang tidak dapat dihindari sepenuhnya, misalnya setelah worker mati sesudah commit tetapi sebelum mencatat hasil. Karena itu pengamanan diletakkan pada pelaksana, lewat receipt, bukan pada antrean.

### Alternatif yang tidak dipilih

At-most-once mengorbankan pekerjaan yang hilang. Pemeriksaan "sudah pernah dijalankan?" yang terpisah dari transaksi eksekusi rentan terhadap celah di antara pemeriksaan dan eksekusi.

### Risiko jika salah

Tanpa receipt dalam transaksi yang sama, retry dapat menjalankan `ALTER TABLE` atau `UPDATE` dua kali, dan efeknya dapat merusak data.

## Retry, backoff eksponensial, dan jitter

Tidak semua kegagalan layak diulang, dan mengulang terlalu rapat memperburuk keadaan.

### Konsep

Retry mengulang operasi yang gagal sementara. Backoff eksponensial menambah jeda di setiap percobaan agar sistem yang sedang pulih tidak dibanjiri. Jitter menambahkan keacakan agar banyak klien tidak mengulang serentak. Brooker (2015) menunjukkan bahwa jitter mengurangi jumlah kontensi dibanding backoff tanpa keacakan.

### Implementasi di Tocatdz

Hanya kegagalan sementara yang diulang, yaitu SQLSTATE `40001` (serialization failure), `40P01` (deadlock), `55P03` (lock tidak tersedia), kelas `08` (koneksi), serta `57P01` sampai `57P03` (`worker/runner.go:88-90`). Fungsi `DefaultBackoff` menghitung jeda $2 \cdot 2^{a-1}$ detik untuk percobaan ke-$a$, dibatasi 1 menit, lalu memilih nilai acak antara separuh dan seluruh jeda (`worker/worker.go:101-112`). Bila percobaan mencapai batas `MaxAttempts`, kegagalan ditandai tidak dapat diulang (`worker/worker.go:371-387`).

> [!example] Contoh
> Author-derived, dihitung dari `worker/worker.go:101-112`.
> Jeda dasar untuk percobaan 1 sampai 6 adalah 2, 4, 8, 16, 32, dan 60 detik (nilai $64$ dipotong ke $60$). Karena jeda nyata dipilih antara separuh dan seluruh jeda dasar, rentangnya 1 sampai 2, 2 sampai 4, 4 sampai 8, 8 sampai 16, 16 sampai 32, dan 30 sampai 60 detik.

### Alternatif yang tidak dipilih

Jeda tetap membuat banyak job mengulang pada detik yang sama. Retry tanpa batas dapat menahan database selamanya pada kegagalan yang sebenarnya permanen.

### Risiko jika salah

Mengulang kesalahan permanen seperti pelanggaran keunikan (`23505`) hanya membuang waktu. Tidak mengulang kegagalan sementara membuat job gagal tanpa perlu.

## Rekonsiliasi dan status uncertain

Kasus tersulit adalah ketika commit dikirim tetapi hasilnya tidak diketahui.

### Konsep

Rekonsiliasi adalah proses menetapkan keadaan sebenarnya dari bukti, bukan dari dugaan. Status uncertain menyatakan bahwa sistem belum dapat membuktikan hasil, sehingga ia berhenti melangkah. Prinsip ini sejalan dengan pembahasan Kleppmann tentang sulitnya membedakan proses lambat dari proses mati pada sistem terdistribusi.

### Implementasi di Tocatdz

Bila commit mengembalikan galat, runner menyatakan `uncertain("commit outcome unknown")` karena hanya receipt yang dapat membuktikan (`worker/runner.go:119-143`). Fungsi `reconcile` kemudian membaca receipt di target: tanpa receipt dan tanpa jejak mulai, hasilnya gagal "no commit found" yang dapat diulang; receipt yang cocok berarti sukses; receipt tidak cocok atau eksekusi yang mulai tanpa receipt tetap `uncertain` (`worker/runner.go:156-172`). Loop `RecoverOnce` hanya membaca bukti dan tidak menjalankan SQL ulang (`worker/worker.go:389-468`), sesuai uji `TestReconcileNeverRunsSQL` yang disebut dokumen konsep. Klaim juga melewati database dengan job `uncertain`, sehingga migration berikutnya tidak berjalan di atas kondisi yang tidak jelas (`postgres/m2_worker_store.go:155`).

### Alternatif yang tidak dipilih

Mengasumsikan commit berhasil atau gagal berisiko salah di kedua arah. Menjalankan ulang SQL sebagai "pemulihan" berisiko double commit.

### Risiko jika salah

Menebak sukses membuat riwayat mencatat migration yang tidak terjadi. Menebak gagal lalu mengulang menjalankan SQL dua kali.

## Batch dengan checkpoint dan keyset cursor

Tabel besar tidak boleh diubah dalam satu transaksi raksasa.

### Konsep

Pemrosesan batch membagi pekerjaan menjadi potongan kecil. Keyset pagination memakai kondisi `WHERE key > last ORDER BY key LIMIT n`, bukan `OFFSET`, sehingga biaya setiap potongan tidak membesar seiring posisi (Winand, Use The Index, Luke). Checkpoint mencatat potongan yang sudah selesai agar proses dapat dilanjutkan.

### Implementasi di Tocatdz

Pernyataan batch memakai subquery `WHERE ($1::bigint IS NULL OR key > $1) AND key <= $2 ORDER BY key LIMIT $3` (`worker/batch_runner.go:117`). Fungsi `commitBatch` menjalankan batch dan menulis checkpoint di transaksi yang sama (`worker/batch_runner.go:242-293`). Checkpoint ditandatangani HMAC (`postgres/batch_target.go:126`), sehingga checkpoint ada jika dan hanya jika batch ter-commit, dan SQL migration tidak dapat memalsukannya.

### Alternatif yang tidak dipilih

`OFFSET` melambat pada halaman jauh. Satu transaksi besar menahan lock lama dan memboroskan pekerjaan bila gagal di akhir.

### Risiko jika salah

Checkpoint ditulis di luar transaksi batch dapat tertinggal dari data nyata, sehingga resume melewati atau mengulang batch.

## Kompensasi dan saga

Setiap batch sudah commit, jadi pembatalan tidak dapat memakai rollback transaksi.

### Konsep

Saga adalah urutan transaksi lokal yang masing-masing punya transaksi kompensasi (Garcia-Molina dan Salem, 1987). Bila rangkaian harus dibatalkan, kompensasi dijalankan, biasanya dalam urutan terbalik. Chris Richardson (2018) menguraikan pola ini untuk transaksi yang melintasi banyak langkah.

### Implementasi di Tocatdz

Fungsi `runDown` menjalankan SQL down per batch yang sudah commit dengan urutan terbalik (`worker/batch_runner.go:362-412`). Bila proses terhenti, status menjadi `partially_reverted` dan dapat dilanjutkan (`worker/batch_runner.go:183` dan `:460`).

### Alternatif yang tidak dipilih

Restore dari backup menghapus seluruh perubahan database lain sejak itu. Membiarkan migration setengah selesai melanggar jaminan rollback.

### Risiko jika salah

Urutan kompensasi yang salah dapat melanggar ketergantungan antarbatch. Status akhir yang berbohong, misalnya `reverted` padahal sebagian, menyesatkan operator.

## Shutdown anggun, timeout, dan pembatalan konteks

Proses yang dimatikan tidak boleh meninggalkan pekerjaan setengah dicatat.

### Konsep

Graceful shutdown menghentikan penerimaan pekerjaan baru dan menyelesaikan yang berjalan. Di Go, `context.Context` membawa sinyal pembatalan dan batas waktu ke seluruh goroutine (Go blog, Go Concurrency Patterns: Context). Nygard (2018) menekankan timeout pada setiap panggilan sebagai pertahanan dasar.

### Implementasi di Tocatdz

Entry point worker menangkap `SIGINT` dan `SIGTERM` lewat `signal.NotifyContext` (`src/cmd/worker/main.go:45`). `Run` berhenti mengambil job saat konteks dibatalkan, tetapi job yang berjalan diselesaikan (`worker/worker.go:113-140`). Hasil akhir dicatat dengan `context.WithoutCancel` dan batas 10 detik, sehingga pembatalan tidak memutus pencatatan (`worker/worker.go:291-301`). Bila pencatatan gagal, lease kedaluwarsa dan loop rekonsiliasi menyelesaikannya.

### Alternatif yang tidak dipilih

Mematikan paksa memutus job di tengah, meninggalkan hasil tak tercatat. Menunggu tanpa batas dapat menahan deploy.

### Risiko jika salah

Mencatat hasil dengan konteks yang sudah dibatalkan membuat pencatatan langsung gagal tepat saat dibutuhkan.

## Primitif konkurensi Go

Konsep sebelumnya bertumpu pada beberapa primitif dasar.

### Konsep

Go menyediakan goroutine, channel, `sync.WaitGroup`, dan `sync.Mutex`. Pepatah bahasa itu adalah berbagi memori dengan berkomunikasi (Go blog, Share Memory By Communicating). Channel berkapasitas dapat berfungsi sebagai semaphore.

### Implementasi di Tocatdz

Pool goroutine worker memakai `sync.WaitGroup` (`worker/worker.go:115-139`). Password hasher memakai channel berkapasitas 2 sebagai semaphore untuk membatasi hashing Argon2id paralel (`security/password_hasher.go:31`, dan akuisisi dengan `select` pada `:97-102`). Limiter login memakai `sync.Mutex` (`security/login_limiter.go:24`). Heartbeat memakai channel `done` dan `stopped` (`worker/worker.go:192-216`).

### Alternatif yang tidak dipilih

Satu goroutine global menyerialkan semua pekerjaan. Hashing tanpa batas membuat lonjakan login menghabiskan memori.

### Risiko jika salah

Goroutine yang tidak pernah dihentikan bocor. Mutex yang dipegang saat I/O lambat menghambat semua pemanggil.

Dengan pekerjaan asinkron yang aman, bagian berikutnya membahas lapisan yang mengantar permintaan pengguna: API dan arsitektur backend.
