---
title: Peta Soal
---

## Praktikum

Peta soal ini mencakup Praktikum 3, Praktikum 4, dan Praktikum 5. Setiap praktikum memakai soal tahun lalu sebagai latihan, karena soal resmi baru dibagikan saat praktikum berlangsung.

### Praktikum 3

Praktikum 3 IF3140 mengujikan siklus transaksi, isolation level, dan lock-based protocol. Soal resmi Praktikum 3 belum tersedia, sehingga latihan di bawah memakai enam soal Praktikum 5 II2250 Manajemen Basis Data 2025/2026 yang topiknya sejajar. Jawaban pada berkas asli dibuat peserta dan sebagian keliru, sehingga setiap jawaban di bawah dijalankan ulang pada PostgreSQL 18 dan dikoreksi bila berbeda.

| No. | Soal atau topik | Materi terkait | Sumber soal |
| --- | --- | --- | --- |
| 1 | Dua insert dalam satu transaksi, atomicity, `COMMIT` dan `ROLLBACK` | Siklus Transaksi dan ACID | Praktikum 5 II2250 2025/2026 |
| 2 | Dua staf mengubah baris yang sama dengan urutan berbeda, deadlock dan perbaikannya | Lock-Based Protocol | Praktikum 5 II2250 2025/2026 |
| 3 | `REPEATABLE READ` melawan `READ COMMITTED` pada tabel `booking` | Isolation Level dan Anomali | Praktikum 5 II2250 2025/2026 |
| 4 | Kuota minimum booking dengan `SERIALIZABLE`, write skew | Isolation Level dan Anomali | Praktikum 5 II2250 2025/2026 |
| 5 | `FOR SHARE` dan `FOR UPDATE` dengan tiga transaksi, shrinking phase, lock conversion | Lock-Based Protocol | Praktikum 5 II2250 2025/2026 |
| 6 | Lost update pada harga booking, solusi `FOR UPDATE`, wait-die dan wound-wait | Lock-Based Protocol | Praktikum 5 II2250 2025/2026 |

### Batas bukti Praktikum 3

- Soal ini bukan soal IF3140 dan tidak boleh dianggap bocoran soal praktikum.
- Nilai pada skema tahun lalu, seperti `flight_id` `94062` dan `53090`, bergantung pada data database asli dan tidak tersedia di sini; verifikasi memakai data buatan yang mengikuti skema.
- Soal 6 pada berkas asli memuat perintah `price = price * 1.1` dan `price = price * 0.8`. Perintah relatif ini tidak menimbulkan lost update pada `READ COMMITTED`, sehingga Latihan Lock-Based Protocol membahas kedua bentuknya.

### Praktikum 4

Praktikum 4 IF3140 mengujikan database security: menentukan tipe akses dari business rule, memberikan akses dan mengujinya dengan berganti akun, menyusun Access Control Matrix, serta membuat function, procedure, dan trigger yang berkaitan dengan kontrol akses. Soal resmi Praktikum 4 belum tersedia, sehingga latihan memakai naskah Praktikum 3 Database Security IF3140 tahun 2025 pada database dvdrental. Jawaban pada berkas asli dibuat peserta dan sebagian keliru, sehingga solusi di bawah disusun ulang, dijalankan pada PostgreSQL 18, dan diuji dengan login sebagai setiap user.

| No. | Soal atau topik | Materi terkait | Sumber soal |
| --- | --- | --- | --- |
| 1 | Role, user, view, dan `GRANT` untuk enam kebutuhan pegawai dvdrental | Otorisasi SQL di PostgreSQL | Praktikum IF3140 2025 |
| 2 | Pengujian dengan berganti akun | Otorisasi SQL di PostgreSQL | Adaptasi dari Praktikum IF3140 2025 |
| 3 | Matriks akses tabel dan view dvdrental | Access Control Matrix | Praktikum IF3140 2025 |
| 4 | Function, procedure, dan trigger untuk kontrol akses | Function, Procedure, dan Trigger untuk Kontrol Akses | Buatan penulis, karena naskah 2025 belum memuat topik ini |
| 5 | Ancaman, Bell-LaPadula, dan pemetaan business rule | Konsep Keamanan dan Kontrol Akses | Buatan penulis |
| 6 | Statistical database, SQL injection, dan salt | Keamanan Statistik, Enkripsi, dan Aplikasi | Buatan penulis |

### Batas bukti Praktikum 4

- Naskah 2025 bukan soal Praktikum 4 tahun ini dan tidak boleh dianggap bocoran.
- Database dvdrental asli tidak tersedia saat catatan disusun. Verifikasi memakai skema tiruan dengan nama tabel dan kolom yang sama serta data buatan, sehingga hasil `SELECT` pada data asli akan berbeda.
- Kalimat soal f tentang bahasa Jerman bermakna ganda. Jawaban memakai satu tafsiran yang ditulis sebagai asumsi.

### Praktikum 5

Praktikum 5 IF3140 mengujikan pipeline Data Integration berbasis ELT dari PostgreSQL OLTP yang terpartisi ke star schema di DuckDB dengan Sling CLI dan SQL. Bagian I worksheet adalah prapraktikum yang dikerjakan individu, sedangkan Bagian II baru dibagikan saat praktikum. Latihan di bawah memakai langkah Bagian I sebagai soal, ditambah soal buatan penulis untuk teori kuliah dan untuk perluasan yang mungkin muncul di Bagian II. Seluruh jawaban yang berupa perintah dijalankan pada starter kit prapraktikum.

| No. | Soal atau topik | Materi terkait | Sumber soal |
| --- | --- | --- | --- |
| 1 | Alasan primary key composite pada tabel terpartisi | Pipeline ELT dengan Sling dan DuckDB | Worksheet Praktikum 5, Jawaban 1 |
| 2 | Full-refresh sebagai snapshot atau delta | Latency, Batch Processing, dan CDC | Worksheet Praktikum 5, Jawaban 2 |
| 3 | Melengkapi `praprak_full.yaml`, `praprak_inc.yaml`, dan `praprak_transform.sql` | Pipeline ELT dengan Sling dan DuckDB | Worksheet Praktikum 5, bagian D sampai F |
| 4 | Query bukti idempotency dan top 5 provinsi | Pipeline ELT dengan Sling dan DuckDB | Worksheet Praktikum 5, bagian E dan F |
| 5 | Star schema tingkat item untuk persiapan Bagian II | Pipeline ELT dengan Sling dan DuckDB | Buatan penulis |
| 6 | ETL dan ELT, jenis transformasi, latency, CDC, dan interaction model | Tiga materi teori Praktikum 5 | Buatan penulis |

### Batas bukti Praktikum 5

- Bagian II worksheet belum tersedia, sehingga soal persiapan Bagian II hanya dugaan dari isi starter kit, bukan bocoran soal.
- Output acuan berasal dari starter kit yang dijalankan pada database baru dengan Sling 1.6.7 dan DuckDB 1.1.3. Versi Sling lain dapat menampilkan log dengan kata yang sedikit berbeda.

## Latihan Siklus Transaksi dan ACID

### Soal praktikum tahun lalu

**Soal 1.** Seorang admin bandara menambahkan data penerbangan baru ke `flight` dan jadwalnya ke `flightschedule` dalam satu transaksi. Pada bagian pertama, tambahkan `flight` `24040` dengan `airline_id = 1`. Pada bagian kedua, tambahkan `flight` `24056` dengan `airline_id = 9999` yang tidak ada di tabel `airline`. Jelaskan (A) arti atomicity, (B) fungsi `COMMIT` dan `ROLLBACK`, dan (C) yang terjadi bila satu proses gagal di dalam transaksi.

> [!example]- Jawaban
> **(a)**
>
> Atomicity berarti semua langkah dalam transaksi berhasil bersama atau semuanya dibatalkan.
>
> Tidak ada efek yang tersimpan sebagian.
>
> **(b)**
>
> `COMMIT` menyimpan perubahan secara permanen dan membuatnya terlihat oleh sesi lain.
>
> `ROLLBACK` membuang semua perubahan sejak `BEGIN`, sehingga database kembali ke keadaan semula.
>
> **(c)**
>
> Satu error, misalnya pelanggaran foreign key, membuat transaksi berstatus aborted.
>
> Semua statement berikutnya ditolak sampai `ROLLBACK`, dan seluruh transaksi dibatalkan, termasuk insert yang valid.
>
> Query pengecekan:
>
> `SELECT count(*) FROM flight WHERE flight_id IN (24040, 24056);`
>
> Hasil: `0`.
>
> Koreksi atas jawaban lama: kata kunci yang benar adalah `READ COMMITTED`.
>
> Ejaan `COMMITED` menghasilkan syntax error.
>
> Query bagian kedua pada berkas asli menyalin bagian pertama, padahal seharusnya memuat `airline_id = 9999`.

## Latihan Isolation Level dan Anomali

### Soal praktikum tahun lalu

**Soal 3.** Transaksi A memakai `REPEATABLE READ` dan transaksi B memakai `READ COMMITTED`. A menjalankan `SELECT SUM(price)` pada penerbangan tertentu. B menyisipkan baris `99999`, mengubah harga baris `94267`, lalu commit. A lalu menjalankan `SELECT COUNT(*)`, mengubah status baris `94266`, mengubah harga baris `94267`, dan commit. Tentukan (A) hasil `COUNT(*)` dan apakah baris baru terhitung, (B) apakah update pada baris `94266` gagal, dan (C) yang terjadi pada update baris `94267`.

> [!example]- Jawaban
> **(a)**
>
> Baris `99999` tidak terhitung.
>
> `REPEATABLE READ` memakai snapshot yang diambil pada query pertama, sehingga insert B yang di-commit sesudahnya tidak terlihat.
>
> Pada data uji, hasilnya tetap tujuh baris.
>
> **(b)**
>
> Update berhasil tanpa error.
>
> Alasannya, B tidak menyentuh baris `94266`. PostgreSQL mendeteksi konflik per baris, bukan per kolom.
>
> **(c)**
>
> Update gagal dengan `ERROR: could not serialize access due to concurrent update` (SQLSTATE `40001`).
>
> B sudah meng-commit perubahan baris `94267` setelah snapshot A. Transaksi A menjadi aborted, sehingga `COMMIT` pada T7 berakhir sebagai `ROLLBACK`.
>
> Koreksi atas jawaban lama: alasan jawaban B pada berkas asli adalah kolom yang berbeda. Alasan yang benar adalah baris yang berbeda.

**Soal 4.** Nona Yov dan Nona Jih membatalkan booking pada `flight_id = 53090`. Aturannya, jumlah booking `Not Checked In` tidak boleh kurang dari $29$, dan jumlah awal $30$. Keduanya memakai `SERIALIZABLE`, membaca jumlah, lalu Yov membatalkan `63014` dan Jih membatalkan `63015`; Yov commit lebih dulu. Jelaskan (A) alasan memakai `SERIALIZABLE`, (B) yang terjadi, (C) yang terjadi pada `READ COMMITTED`, dan (D) dua kondisi yang membuat `SERIALIZABLE` layak dipakai.

> [!example]- Jawaban
> **(a)**
>
> Aturan kuota melibatkan banyak baris yang dibaca lalu menentukan penulisan.
>
> Bila dua transaksi membaca $30$ dan masing-masing membatalkan satu baris, keduanya tampak aman, tetapi hasil gabungannya melanggar aturan.
>
> **(b)**
>
> Commit Yov berhasil, sedangkan commit Jih ditolak.
>
> Pesannya `could not serialize access due to read/write dependencies among transactions`.
>
> Alasannya `Canceled on identification as a pivot, during commit attempt`, dan petunjuknya `The transaction might succeed if retried`.
>
> Jumlah akhir tetap $29$, sehingga aturan terjaga.
>
> **(c)**
>
> Kedua commit berhasil, sehingga jumlah akhir menjadi berikut.
>
> $$
> 30 - 1 - 1 = 28
> $$
>
> Anomalinya adalah write skew. `REPEATABLE READ` pun menghasilkan $28$, sehingga penyebabnya bukan non-repeatable read atau phantom.
>
> **(d)**
>
> Kondisi pertama: aturan melibatkan beberapa baris sehingga pembacaan harus tetap valid sampai commit.
>
> Kondisi kedua: pengembang ingin menghindari lock eksplisit dan cukup membuktikan bahwa satu transaksi benar bila berjalan sendirian.
>
> Syaratnya, aplikasi mengulang transaksi yang gagal dengan `40001`.
>
> Koreksi atas jawaban lama: jawaban lama menjelaskan kegagalan `READ COMMITTED` lewat non-repeatable read dan phantom.
>
> Penyebab yang tepat adalah write skew.

## Latihan Lock-Based Protocol

### Soal praktikum tahun lalu

**Soal 2.** Pak Nathan mengubah gaji karyawan lalu kapasitas pesawat, sedangkan Pak Nael mengubah kapasitas pesawat lalu gaji karyawan. Urutannya: keduanya `BEGIN`; Nathan mengubah `employee` `1`; Nael mengubah `airplane` `1`; Nathan mengubah `airplane` `1`; Nael mengubah `employee` `1`. Jelaskan (B) yang terjadi setelah langkah kelima dan (C) perubahan skema agar tidak deadlock.

> [!example]- Jawaban
> **(b)**
>
> Terjadi deadlock.
>
> Pada T4, Nathan menunggu lock baris `airplane` `1` yang dipegang Nael.
>
> Pada T5, Nael menunggu lock baris `employee` `1` yang dipegang Nathan.
>
> Wait-for graph memuat siklus, sehingga setelah `deadlock_timeout` (satu detik) PostgreSQL membatalkan Nael dengan `ERROR: deadlock detected` (SQLSTATE `40P01`).
>
> Permintaan Nathan lalu dapat dilanjutkan. Nael harus menjalankan `ROLLBACK`.
>
> **(c)**
>
> Samakan urutan akses: Nael mengubah `employee` `1` lebih dulu, lalu `airplane` `1`, seperti Nathan.
>
> Nael kini hanya menunggu Nathan dan tidak ada siklus.
>
> Setelah Nathan commit, Nael melanjutkan, dan nilai akhir adalah milik transaksi yang commit terakhir, yaitu Nael.
>
> Koreksi atas jawaban lama: deadlock bukan sistem error, melainkan pembatalan satu transaksi.
>
> Graf yang dipakai adalah wait-for graph, bukan precedence graph.

**Soal 5.** Tiga transaksi $T_1$, $T_2$, dan $T_3$ mengakses `departure` pada `flight_id = 404`. $T_1$ menjalankan `FOR SHARE` (langkah 3), `FOR UPDATE` (langkah 5), `FOR SHARE` (langkah 8), dan `COMMIT` (langkah 10). $T_2$ menjalankan `FOR SHARE` (langkah 4) dan `COMMIT` (langkah 6). $T_3$ memulai pada langkah 7, menjalankan `FOR SHARE` (langkah 9), dan `COMMIT` (langkah 11). Tentukan (A) langkah awal shrinking phase tiap transaksi bila DBMS menerapkan 2PL, dan (B) apakah PostgreSQL mengizinkan downgrade lock conversion.

> [!example]- Jawaban
> **(a)**
>
> PostgreSQL melepas lock saat commit, sehingga shrinking phase dimulai pada langkah commit.
>
> $T_1$ pada langkah 10, $T_2$ pada langkah 6, dan $T_3$ pada langkah 11.
>
> Pada langkah 5, $T_1$ menunggu karena $T_2$ memegang S, dan baru berlanjut setelah langkah 6.
>
> **(b)**
>
> Tidak. Pada langkah 9, $T_3$ meminta S dan menunggu sampai langkah 10.
>
> Jika langkah 8 menurunkan lock $T_1$ dari X ke S, $T_3$ akan langsung diberi S. Karena $T_3$ menunggu, lock X masih dipegang.

**Soal 6.** Harga `booking_id = 9001` adalah $2.000.000$. Tuan Nino menaikkan $10\%$ dan Nona Nina memberi diskon $20\%$; hasil yang benar adalah $1.760.000$. Keduanya menjalankan `BEGIN`, membaca harga, lalu Nino mengubah dan commit, kemudian Nina mengubah dan commit. (a) Jalankan tanpa lock dan jelaskan hasil serta anomalinya. (b) Selesaikan dengan `FOR UPDATE`. (c) Jelaskan perlakuan wait-die dan wound-wait terhadap Nina, dan protokol mana yang paling mirip PostgreSQL.

> [!example]- Jawaban
> **(a)**
>
> Bila perintahnya `price = price * 1.1` lalu `price = price * 0.8`, `READ COMMITTED` menghitung ulang terhadap nilai commit terbaru, sehingga hasilnya benar.
>
> $$
> \begin{aligned}
> \text{harga akhir} &= 2.000.000 \times 1{,}1 \times 0{,}8 \\
>                    &= 1.760.000
> \end{aligned}
> $$
>
> Anomali lost update muncul bila setiap sesi menulis nilai literal dari bacaan lama, yaitu $2.200.000$ dari Nino dan $1.600.000$ dari Nina.
>
> Nilai akhir menjadi $1.600.000$ dan kenaikan Nino hilang.
>
> Properti ACID yang dilanggar adalah isolation.
>
> **(b)**
>
> Kedua sesi memulai dengan `SELECT price FROM booking WHERE booking_id = 9001 FOR UPDATE;`.
>
> Sesi Nina menunggu sampai Nino commit, lalu membaca $2.200.000$.
>
> Nina mengubah dengan `price = price * 0.8`, dan hasil akhirnya benar.
>
> $$
> 2.200.000 \times 0{,}8 = 1.760.000
> $$
>
> **(c)**
>
> Nino lebih tua karena mulai lebih dulu.
>
> Pada wait-die, Nina yang lebih muda meminta lock milik Nino, sehingga Nina di-rollback lalu diulang dengan timestamp asal.
>
> Pada wound-wait, transaksi muda yang meminta lock transaksi tua menunggu. Jadi Nina menunggu sampai Nino selesai.
>
> PostgreSQL tidak memakai keduanya.
>
> Ia membuat peminta menunggu tanpa memandang usia dan mendeteksi siklus lewat wait-for graph.
>
> Perilaku Nina menunggu mirip wound-wait, tetapi PostgreSQL tidak pernah melukai transaksi muda.
>
> Koreksi atas jawaban lama: skenario relatif pada berkas asli sudah benar pada `READ COMMITTED`, sehingga anomalinya tidak muncul seperti klaim jawaban lama.
>
> Pada jawaban lama, nama peserta pada bagian c.ii salah tulis.

## Latihan Konsep Keamanan dan Kontrol Akses

### Soal buatan penulis

**Soal 1.** Tentukan jenis ancaman (integrity, availability, atau confidentiality) pada setiap kejadian berikut: (a) staf marketing dapat membaca alamat lengkap pelanggan; (b) rental staff mengubah `customer_id` pada data penyewaan; (c) server database berhenti sehingga kasir tidak dapat mencatat penyewaan.

> [!example]- Jawaban
> **(a)**
>
> Loss of confidentiality, karena data pribadi terbuka kepada pihak yang tidak berhak.
>
> **(b)**
>
> Loss of integrity, karena data diubah secara tidak sah sehingga riwayat penyewaan tidak lagi dapat dipercaya.
>
> **(c)**
>
> Loss of availability, karena pengguna yang berhak tidak dapat memakai data.

**Soal 2.** Sebuah sistem memakai model Bell-LaPadula dengan urutan $TS \ge S \ge C \ge U$. Subject $A$ mempunyai clearance S. Tentukan apakah $A$ boleh membaca dan boleh menulis object $O_1$ (TS), $O_2$ (S), $O_3$ (C), dan $O_4$ (U).

> [!example]- Jawaban
> Aturan baca (simple security property):
>
> $$
> \text{baca diizinkan} \iff class(A) \ge class(O)
> $$
>
> Aturan tulis (star property):
>
> $$
> \text{tulis diizinkan} \iff class(A) \le class(O)
> $$
>
> Substitusi $class(A) = S$ ke kedua aturan menghasilkan tabel berikut.
>
> | Object | Klasifikasi | Baca | Tulis |
> | --- | --- | --- | --- |
> | $O_1$ | TS | Tidak, karena $S < TS$ | Ya, karena $S \le TS$ |
> | $O_2$ | S | Ya | Ya |
> | $O_3$ | C | Ya, karena $S \ge C$ | Tidak, karena $S > C$ |
> | $O_4$ | U | Ya | Tidak |
>
> Hasil: $A$ hanya boleh membaca $O_2$, $O_3$, dan $O_4$, serta hanya boleh menulis $O_1$ dan $O_2$.
>
> Larangan menulis ke $O_3$ dan $O_4$ mencegah informasi rahasia mengalir ke object yang klasifikasinya lebih rendah.

**Soal 3.** Tentukan tipe akses dan mekanisme PostgreSQL untuk setiap kalimat business rule berikut: (a) staf HR hanya boleh melihat data melalui view; (b) staf customer service dalam masa percobaan enam bulan; (c) staf marketing hanya boleh melihat pelanggan dari toko tempatnya bekerja; (d) rental staff hanya boleh mengubah kolom `return_date` dan `last_update`.

> [!example]- Jawaban
> **(a)**
>
> Tipe akses read pada view. Buat view berisi kolom yang diizinkan, lalu `GRANT SELECT` pada view saja tanpa privilege pada tabel dasar.
>
> **(b)**
>
> Batas waktu akses. Pasang `VALID UNTIL` pada user login, bukan pada role group.
>
> **(c)**
>
> Read baris tertentu. Gunakan view dengan kondisi `current_user`, atau row-level security dengan policy yang memakai `current_user`.
>
> **(d)**
>
> Update kolom. Gunakan `GRANT UPDATE (return_date, last_update)`, ditambah `SELECT` agar klausa `WHERE` dapat dijalankan.

## Latihan Otorisasi SQL di PostgreSQL

### Soal praktikum tahun lalu

**Soal 1.** Administrator database dvdrental selama ini membagikan kredensial superuser kepada semua pegawai, dan audit menyatakan praktik itu melanggar kebijakan keamanan. Tata ulang hak akses dengan role dan user untuk setiap kebutuhan berikut, dengan asumsi akses `PUBLIC` sudah dihapus. (a) Staf finance (Mas Der) melihat, mencatat, dan memvalidasi pembayaran, memverifikasinya berdasarkan sewa, melihat data pelanggan terkait pembayaran, mengetahui cabang transaksi, dan memastikan film yang disewa tersedia. (b) Staf marketing (Mike dan Jon) hanya melihat nama lengkap, email, dan status aktif pelanggan dari toko tempatnya bekerja. (c) Rental staff (Bu Kanzy) memasukkan penyewaan baru dan hanya mengubah `return_date` serta `last_update` pada `rental`. (d) Customer service (Ms. Daniel) membuat dan memperbarui penyewaan, hanya mengubah `email` pelanggan, dan melihat data film, dengan akses dibatasi enam bulan. (e) Staf HR (Ms. Lia) hanya melihat nama, email, ID toko, serta alamat dan kota toko melalui view. (f) Manajer film Jerman (Pak Kingel) membuat film berbahasa Jerman, menambahkan bahasa Jerman sebagai bahasa baru, melihat semua film dan bahasa, serta menghapus bahasa Jerman.

> [!example]- Jawaban
> Solusi di bawah dijalankan pada PostgreSQL 18 dengan skema tiruan dvdrental, lalu diuji dengan login sebagai setiap user.
>
> Semua view dibuat oleh `postgres`. Password `12345678` mengikuti lembar kerja lama dan hanya cocok untuk latihan.
>
> **(a)**
>
> View pelanggan yang pernah membayar:
>
> `CREATE VIEW view_finance_pelanggan AS SELECT DISTINCT c.customer_id, c.first_name, c.last_name, c.email FROM customer c JOIN payment p USING (customer_id);`
>
> View lokasi cabang:
>
> `CREATE VIEW view_finance_store AS SELECT store_id, address, city, country FROM store JOIN address USING (address_id) JOIN city USING (city_id)`
>
> `JOIN country USING (country_id);` (lanjutan perintah yang sama)
>
> Role dan privilege:
>
> `CREATE ROLE staff_finance;`
>
> `GRANT SELECT, INSERT ON payment TO staff_finance;`
>
> `GRANT USAGE ON SEQUENCE payment_payment_id_seq TO staff_finance;`
>
> `GRANT SELECT ON rental, inventory, film, view_finance_pelanggan, view_finance_store TO staff_finance;`
>
> `CREATE USER mas_der PASSWORD '12345678' IN ROLE staff_finance;`
>
> Asumsi: memvalidasi berarti membaca dan mencocokkan pembayaran dengan sewa, sehingga `UPDATE` dan `DELETE` pada `payment` tidak diberikan.
>
> Ketersediaan film diperiksa dari `inventory` dan `rental`, yaitu salinan film yang tidak sedang disewa.
>
> **(b)**
>
> `CREATE VIEW view_marketing_pelanggan AS SELECT c.first_name, c.last_name, c.email, c.activebool FROM customer c`
>
> `JOIN staff s ON s.store_id = c.store_id WHERE lower(s.username) = current_user;` (lanjutan perintah yang sama)
>
> `CREATE ROLE staff_marketing;`
>
> `GRANT SELECT ON view_marketing_pelanggan TO staff_marketing;`
>
> `CREATE USER mike PASSWORD '12345678' IN ROLE staff_marketing;`
>
> `CREATE USER jon PASSWORD '12345678' IN ROLE staff_marketing;`
>
> Koreksi atas jawaban lama: view lama menggabungkan `customer` melalui `payment`, sehingga pelanggan tanpa pembayaran hilang dan pelanggan lain muncul berulang.
>
> View lama juga membandingkan `username` dengan `current_user` tanpa `lower`, padahal nama role tersimpan dalam huruf kecil.
>
> **(c)**
>
> `CREATE ROLE staff_rental;`
>
> `GRANT SELECT, INSERT ON rental TO staff_rental;`
>
> `GRANT UPDATE (return_date, last_update) ON rental TO staff_rental;`
>
> `GRANT USAGE ON SEQUENCE rental_rental_id_seq TO staff_rental;`
>
> `CREATE USER bu_kanzy PASSWORD '12345678' IN ROLE staff_rental;`
>
> Koreksi atas jawaban lama: tanpa `USAGE` pada sequence, `INSERT` gagal dengan `permission denied for sequence rental_rental_id_seq`.
>
> **(d)**
>
> `CREATE ROLE customer_service;`
>
> `GRANT SELECT, INSERT, UPDATE ON rental TO customer_service;`
>
> `GRANT USAGE ON SEQUENCE rental_rental_id_seq TO customer_service;`
>
> `GRANT SELECT (customer_id, first_name, last_name, email), UPDATE (email) ON customer TO customer_service;`
>
> `GRANT SELECT ON film TO customer_service;`
>
> `CREATE USER ms_daniel PASSWORD '12345678' VALID UNTIL '2027-05-20' IN ROLE customer_service;`
>
> Tanggal `2027-05-20` adalah contoh enam bulan setelah 20 November 2026; sesuaikan dengan tanggal pengerjaan.
>
> Koreksi atas jawaban lama: `VALID UNTIL` pada role `customer_service` tidak membatasi login `ms_daniel`, sehingga batas harus dipasang pada user.
>
> Jawaban lama juga memberi `SELECT` pada seluruh `customer`; cukup kolom yang diperlukan untuk mencari pelanggan dan mengubah email.
>
> **(e)**
>
> `CREATE VIEW view_hr_staff AS SELECT s.first_name, s.last_name, s.email, s.store_id, a.address, ci.city FROM staff s`
>
> `JOIN store st ON st.store_id = s.store_id JOIN address a ON a.address_id = st.address_id JOIN city ci ON ci.city_id = a.city_id;` (lanjutan)
>
> `CREATE ROLE staff_hr;`
>
> `GRANT SELECT ON view_hr_staff TO staff_hr;`
>
> `CREATE USER ms_lia PASSWORD '12345678' IN ROLE staff_hr;`
>
> **(f)**
>
> Asumsi: "menambahkan bahasa Jerman sebagai bahasa baru" berarti memasukkan baris `German` ke `language`.
>
> Dengan tafsiran yang sama, "menghapus bahasa Jerman" berarti menghapus baris itu.
>
> `CREATE VIEW view_film_jerman AS SELECT film_id, title, release_year, language_id FROM film`
>
> `WHERE language_id = (SELECT language_id FROM language WHERE name = 'German') WITH CHECK OPTION;` (lanjutan)
>
> `CREATE VIEW view_bahasa_jerman AS SELECT language_id, name FROM language WHERE name = 'German' WITH CHECK OPTION;`
>
> `CREATE ROLE manager_jerman;`
>
> `GRANT SELECT ON film, language TO manager_jerman;`
>
> `GRANT SELECT, INSERT ON view_film_jerman TO manager_jerman;`
>
> `GRANT SELECT, INSERT, DELETE ON view_bahasa_jerman TO manager_jerman;`
>
> `GRANT USAGE ON SEQUENCE film_film_id_seq, language_language_id_seq TO manager_jerman;`
>
> `CREATE USER pak_kingel PASSWORD '12345678' IN ROLE manager_jerman;`
>
> Penghapusan bahasa Jerman gagal karena foreign key bila masih ada film yang memakai `language_id` tersebut.
>
> Koreksi atas jawaban lama: `GRANT INSERT, UPDATE ON film` mengizinkan film berbahasa apa pun, dan `DELETE` pada bahasa Jerman tidak diberikan sama sekali.

**Soal 2.** Setelah solusi Soal 1 dijalankan, tuliskan pengujian yang membuktikan bahwa Bu Kanzy (a) dapat mengembalikan film, (b) tidak dapat mengubah `customer_id`, dan (c) tidak dapat membaca `payment`, tanpa mengubah data secara permanen.

> [!example]- Jawaban
> Masuk sebagai Bu Kanzy dan pastikan identitasnya:
>
> `\c - bu_kanzy`
>
> `SELECT current_user, session_user;` menghasilkan `bu_kanzy` dan `bu_kanzy`.
>
> Buka transaksi agar perubahan dapat dibatalkan: `BEGIN;`
>
> **(a)**
>
> `UPDATE rental SET return_date = now(), last_update = now() WHERE rental_id = 1;` menghasilkan `UPDATE 1`.
>
> **(b)**
>
> `UPDATE rental SET customer_id = 2 WHERE rental_id = 1;` menghasilkan `ERROR: permission denied for table rental`.
>
> Transaksi kini berstatus aborted, sehingga jalankan `ROLLBACK;` lalu `BEGIN;` sebelum uji berikutnya.
>
> **(c)**
>
> `SELECT * FROM payment;` menghasilkan `ERROR: permission denied for table payment`.
>
> Akhiri dengan `ROLLBACK;` lalu `\c - postgres` untuk kembali ke akun administrator.

### Soal buatan penulis

**Soal 3.** Pemilik tabel `film` menjalankan `GRANT SELECT ON film TO amit WITH GRANT OPTION` dan `GRANT SELECT ON film TO satoshi`. Kemudian `amit` menjalankan `GRANT SELECT ON film TO satoshi, mike`. Tentukan (a) entri `\dp film` untuk ketiga pengguna, (b) hasil `REVOKE SELECT ON film FROM amit`, dan (c) siapa yang masih memegang `SELECT` setelah `REVOKE SELECT ON film FROM amit CASCADE`.

> [!example]- Jawaban
> **(a)**
>
> `amit=r*/postgres`, `satoshi=r/postgres`, `satoshi=r/amit`, dan `mike=r/amit`.
>
> Tanda `*` menunjukkan grant option, dan bagian setelah `/` adalah pemberi.
>
> **(b)**
>
> Perintah gagal dengan `ERROR: dependent privileges exist`, karena bawaan `REVOKE` adalah `RESTRICT` dan `amit` sudah meneruskan privilege.
>
> **(c)**
>
> `amit` dan `mike` kehilangan `SELECT`, karena `mike` hanya menerima privilege dari `amit`.
>
> `satoshi` tetap memegang `SELECT`, karena masih ada jalur langsung dari pemilik.
>
> Hasil ini diverifikasi dengan `has_table_privilege`: `amit` bernilai `f`, `satoshi` bernilai `t`, dan `mike` bernilai `f`.

**Soal 4.** Seorang praktikan login sebagai `postgres`, lalu menjalankan `SET ROLE mike;`. Tentukan (a) nilai `current_user` dan `session_user`, (b) apakah pengujian ini membuktikan bahwa password `mike` benar, dan (c) hasil `SET ROLE bu_kanzy;` bila praktikan login langsung sebagai `mike`.

> [!example]- Jawaban
> **(a)**
>
> `current_user` bernilai `mike`, sedangkan `session_user` tetap `postgres`.
>
> **(b)**
>
> Tidak. `SET ROLE` oleh superuser tidak memeriksa password, atribut `LOGIN`, maupun `VALID UNTIL`.
>
> Untuk menguji hal tersebut, gunakan `\c - mike` atau `psql -U mike`.
>
> **(c)**
>
> Ditolak dengan `ERROR: permission denied to set role "bu_kanzy"`, karena `mike` bukan anggota role `bu_kanzy`.

## Latihan Access Control Matrix

### Soal praktikum tahun lalu

**Soal 1.** Berdasarkan solusi Soal 1 pada Latihan Otorisasi SQL di PostgreSQL, isi Access Control Matrix untuk tabel dan view dvdrental. Gunakan R untuk read, W untuk write atau insert, U untuk update, dan D untuk delete, lalu kosongkan sel bila tidak ada hak.

> [!example]- Jawaban
> Matriks diturunkan dari query katalog pada halaman Access Control Matrix, lalu dilengkapi nama kolom dari `\dp`.
>
> Matriks tabel (kolom tabel yang seluruh selnya kosong tidak ditampilkan):
>
> | Role | film | inventory | rental | payment | customer | language |
> | --- | --- | --- | --- | --- | --- | --- |
> | Finance Staff | R | R | R | R, W | | |
> | Marketing Staff | | | | | | |
> | Rental Staff | | | R, W, U(return_date, last_update) | | | |
> | Customer Service | R | | R, W, U | | R(customer_id, first_name, last_name, email), U(email) | |
> | Manajer Jerman | R | | | | | R |
> | Human Resource Staff | | | | | | |
>
> Tabel `store`, `staff`, `address`, `city`, `country`, `actor`, `category`, `film_actor`, dan `film_category` kosong untuk semua role.
>
> Matriks view:
>
> | Role | view_finance_pelanggan | view_finance_store | view_marketing_pelanggan | view_hr_staff | view_film_jerman | view_bahasa_jerman |
> | --- | --- | --- | --- | --- | --- | --- |
> | Finance Staff | R | R | | | | |
> | Marketing Staff | | | R | | | |
> | Rental Staff | | | | | | |
> | Customer Service | | | | | | |
> | Manajer Jerman | | | | | R, W | R, W, D |
> | Human Resource Staff | | | | R | | |
>
> Catatan di bawah matriks: Finance Staff, Rental Staff, Customer Service, dan Manajer Jerman juga memiliki `USAGE` pada sequence tabel yang mereka isi.
>
> Koreksi atas matriks lama: Manajer Jerman tidak lagi bertanda W dan U pada `film`, karena penulisan film dibatasi melalui `view_film_jerman`.

### Soal buatan penulis

**Soal 2.** Keluaran `\dp rental` memuat entri `staff_rental=ar/postgres`, `customer_service=arw/postgres`, dan `staff_finance=r/postgres`, serta privilege kolom `return_date: staff_rental=w/postgres` dan `last_update: staff_rental=w/postgres`. Tuliskan isi sel ketiga role pada kolom `rental`.

> [!example]- Jawaban
> Petakan huruf `\dp` ke notasi matriks: `r` menjadi R, `a` menjadi W, dan `w` menjadi U.
>
> Rental Staff: R, W dari privilege tabel, ditambah U(return_date, last_update) dari privilege kolom.
>
> Customer Service: R, W, U.
>
> Finance Staff: R.

## Latihan Function, Procedure, dan Trigger untuk Kontrol Akses

### Soal buatan penulis

**Soal 1.** Staf finance perlu mengetahui total pembayaran per toko, tetapi tidak boleh membaca tabel `staff`. Padahal toko sebuah pembayaran hanya dapat diketahui dari `staff.store_id`. Buat function yang memenuhi kebutuhan ini dan jelaskan pengujiannya.

> [!example]- Jawaban
> Function berjalan dengan hak pemiliknya sehingga dapat membaca `staff`, sedangkan pemanggil hanya menerima angka total.
>
> `CREATE FUNCTION total_pembayaran_toko(p_store int) RETURNS numeric LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp`
>
> `AS $$ SELECT COALESCE(sum(p.amount), 0) FROM payment p JOIN staff s ON s.staff_id = p.staff_id WHERE s.store_id = p_store $$;` (lanjutan)
>
> Cabut hak bawaan lalu berikan kepada finance:
>
> `REVOKE EXECUTE ON FUNCTION total_pembayaran_toko(int) FROM PUBLIC;`
>
> `GRANT EXECUTE ON FUNCTION total_pembayaran_toko(int) TO staff_finance;`
>
> Pengujian sebagai `mas_der`: `SELECT total_pembayaran_toko(1);` berhasil, sedangkan `SELECT * FROM staff;` ditolak dengan `permission denied for table staff`.
>
> Pengujian sebagai `mike`: `SELECT total_pembayaran_toko(1);` ditolak dengan `permission denied for function total_pembayaran_toko`.

**Soal 2.** Procedure `kembalikan_film(p_rental int)` dibuat `SECURITY DEFINER` dan hanya mengubah penyewaan yang `return_date`-nya masih `NULL`. Jelaskan (a) mengapa role `customer_service` tidak memerlukan `UPDATE` pada `rental` untuk memakainya, (b) perintah yang benar untuk memanggilnya, dan (c) dua perintah privilege yang diperlukan setelah procedure dibuat.

> [!example]- Jawaban
> **(a)**
>
> Badan procedure berjalan dengan hak pemilik procedure, sehingga `UPDATE` di dalamnya memakai privilege pemilik, bukan privilege pemanggil.
>
> **(b)**
>
> `CALL kembalikan_film(2);`
>
> Pemanggilan dengan `SELECT kembalikan_film(2)` gagal dengan `kembalikan_film(integer) is a procedure`.
>
> **(c)**
>
> `REVOKE EXECUTE ON PROCEDURE kembalikan_film(int) FROM PUBLIC;`
>
> `GRANT EXECUTE ON PROCEDURE kembalikan_film(int) TO customer_service;`

**Soal 3.** Perusahaan ingin setiap perubahan pada `payment` tercatat di tabel `audit_log` beserta pegawai yang melakukannya. Pegawai tidak boleh menulis ke `audit_log` secara langsung. Jelaskan (a) bentuk trigger yang dipakai, (b) mode security function trigger, dan (c) fungsi yang dipakai untuk mencatat pegawai.

> [!example]- Jawaban
> **(a)**
>
> Trigger `AFTER INSERT OR UPDATE OR DELETE ... FOR EACH ROW` pada `payment`:
>
> `CREATE TRIGGER trg_audit_payment AFTER INSERT OR UPDATE OR DELETE ON payment FOR EACH ROW EXECUTE FUNCTION catat_audit();`
>
> **(b)**
>
> `SECURITY DEFINER` dengan `SET search_path = public, pg_temp`, karena pegawai tidak memiliki `INSERT` pada `audit_log`.
>
> Dengan mode invoker, `INSERT` pembayaran oleh `mas_der` gagal dengan `permission denied for table audit_log`.
>
> **(c)**
>
> `session_user`, karena `current_user` di dalam function `SECURITY DEFINER` bernilai pemilik function.
>
> Hasil uji: setelah `mas_der` login dan memasukkan pembayaran, `audit_log` memuat baris dengan `pengguna = mas_der`, `tabel = payment`, dan `operasi = INSERT`.

**Soal 4.** Trigger `BEFORE INSERT OR UPDATE ON film` memanggil function invoker yang membaca `language` untuk memastikan manajer hanya menyimpan film berbahasa Jerman. Seorang pengguna yang hanya memiliki `SELECT` dan `INSERT` pada `view_film_jerman` mencoba memasukkan film berbahasa Jerman dan mendapat `permission denied for table language`. Jelaskan penyebab dan dua cara memperbaikinya.

> [!example]- Jawaban
> Penyebab: trigger function invoker berjalan dengan privilege pengguna yang memicunya, dan function tersebut membaca `language`.
>
> Pengguna tidak memiliki `SELECT` pada `language`, sehingga trigger gagal walaupun query pengguna tidak menyebut tabel itu.
>
> Perbaikan pertama: berikan `GRANT SELECT ON language TO manager_jerman;`, yang memang dibutuhkan karena manajer boleh melihat semua bahasa.
>
> Perbaikan kedua: hapus trigger bila `view_film_jerman WITH CHECK OPTION` sudah menjadi satu-satunya jalan menulis film bagi manajer.
>
> Menjadikan function `SECURITY DEFINER` bukan perbaikan yang tepat, karena `current_user` di dalamnya berubah menjadi pemilik.
>
> Akibatnya, pemeriksaan keanggotaan role menjadi salah.

## Latihan Keamanan Statistik, Enkripsi, dan Aplikasi

### Soal buatan penulis

**Soal 1.** Seorang pengguna statistik hanya boleh menjalankan query agregat. Query `COUNT(*)` dengan kondisi `kota = 'Cirebon' AND jabatan = 'Manajer'` menghasilkan `1`. Jelaskan (a) informasi yang bocor bila pengguna lalu menjalankan `AVG(gaji)` dengan kondisi yang sama, dan (b) satu cara DBMS mencegahnya.

> [!example]- Jawaban
> **(a)**
>
> Populasi hanya berisi satu tuple, sehingga rata-rata gaji sama dengan gaji satu-satunya manajer di Cirebon. Nilai individu tersimpulkan dari dua query agregat.
>
> **(b)**
>
> Tolak statistical query yang populasinya terlalu kecil, misalnya kurang dari ambang jumlah tuple tertentu.
>
> Pembatasan ini efektif karena penyimpulan paling mudah terjadi pada populasi kecil.

**Soal 2.** Aplikasi menyusun query `"select * from instructor where name = '" + name + "'"`. Tentukan (a) query yang terbentuk bila pengguna memasukkan `X' or 'Y' = 'Y`, dan (b) perbaikannya.

> [!example]- Jawaban
> **(a)**
>
> `select * from instructor where name = 'X' or 'Y' = 'Y'`
>
> Kondisi `'Y' = 'Y'` selalu benar, sehingga semua baris `instructor` dikembalikan.
>
> **(b)**
>
> Pakai prepared statement dengan placeholder, misalnya `select * from instructor where name = ?`, lalu kirim `name` sebagai parameter.
>
> Driver memperlakukan parameter sebagai nilai, sehingga tanda kutip di dalam input tidak mengubah struktur query.

**Soal 3.** Kolom nama pelanggan dienkripsi dengan key yang sama untuk semua baris. Jelaskan mengapa penyerang masih dapat menebak isinya dan bagaimana salt mencegahnya.

> [!example]- Jawaban
> Nilai yang sama selalu menghasilkan ciphertext yang sama.
>
> Penyerang dapat mencocokkan ciphertext dengan kamus nama yang dienkripsi, atau memakai frekuensi kemunculan nama yang umum.
>
> Salt menambahkan bit acak sebelum enkripsi dan membuangnya setelah dekripsi, sehingga nilai yang sama menghasilkan ciphertext berbeda setiap kali.

## Latihan Integrasi Data, ETL, dan ELT

### Soal buatan penulis

**Soal 1.** Pipeline Praktikum 5 menyalin data PostgreSQL ke DuckDB dengan Sling, lalu membentuk star schema dengan SQL di DuckDB. Jelaskan (a) mengapa pipeline ini disebut ELT, bukan ETL, dan (b) satu keuntungan menyimpan schema `raw` di DuckDB.

> [!example]- Jawaban
> **(a)**
>
> Transformasi dijalankan setelah data dimuat ke sistem target.
>
> Sling hanya mengerjakan Extract dan Load tanpa mengubah bentuk tabel, lalu join dan pembentukan star schema dikerjakan oleh SQL di DuckDB.
>
> **(b)**
>
> Data mentah tersedia di target dan dapat dipakai ulang oleh proses lain.
>
> Bila aturan transformasi berubah, cukup jalankan ulang SQL pada schema `raw` tanpa menarik ulang data dari PostgreSQL produksi.

**Soal 2.** Tentukan jenis transformasi untuk setiap kasus berikut: (a) kode tier `G` di satu sumber dan `GOLD` di sumber lain disamakan menjadi `GOLD`; (b) baris pelanggan yang muncul dua kali dibuang; (c) berkas berenkode EBCDIC diubah menjadi ASCII; (d) satu tabel lebar yang berisi data pesanan dan pelanggan dipecah menjadi dua tabel.

> [!example]- Jawaban
> **(a)**
>
> Semantic conversion, karena nilai diubah agar maknanya terwakili secara konsisten.
>
> **(b)**
>
> De-duping, karena baris ganda dideteksi lalu dibuang.
>
> **(c)**
>
> Format change, karena yang berubah adalah format teknis data.
>
> **(d)**
>
> Structure change, karena struktur berubah dari denormalized menjadi normalized.

**Soal 3.** Tentukan apakah setiap langkah berikut idempotent bila dijalankan dua kali berturut-turut tanpa perubahan di sumber: (a) `INSERT INTO mart.t SELECT * FROM raw.orders;` (b) `CREATE OR REPLACE TABLE mart.t AS SELECT * FROM raw.orders;` (c) Sling `incremental` dengan `update_key` dan `primary_key`; (d) Sling `incremental` dengan `update_key` saja.

> [!example]- Jawaban
> **(a)**
>
> Tidak idempotent. Eksekusi kedua menambahkan seluruh baris lagi, sehingga isi tabel menjadi dua kali lipat.
>
> **(b)**
>
> Idempotent. Tabel dibuang lalu dibuat ulang dari query yang sama, sehingga hasilnya sama.
>
> **(c)**
>
> Idempotent. Tanpa perubahan di sumber, tidak ada baris setelah watermark, dan baris yang datang akan menimpa baris dengan key yang sama.
>
> **(d)**
>
> Idempotent hanya bila sumber tidak berubah, karena tidak ada baris setelah watermark.
>
> Namun, setiap baris lama yang berubah akan ditambahkan sebagai baris baru, sehingga duplikat muncul. Langkah ini tidak aman sebagai incremental.

## Latihan Latency, Batch Processing, dan CDC

### Soal praktikum

**Soal 1.** Worksheet bagian D.5: dalam konsep batch processing, apakah mode `full-refresh` merepresentasikan snapshot atau delta? Jelaskan alasannya.

> [!example]- Jawaban
> Snapshot.
>
> Mode `full-refresh` membuang tabel target lalu menyalin seluruh isi tabel sumber.
>
> Hasilnya adalah himpunan data penuh pada satu titik waktu, yaitu saat replikasi dijalankan.
>
> Delta hanya berisi data yang berubah sejak pengiriman terakhir, dan itu adalah perilaku mode `incremental`.
>
> Bukti dari eksekusi: `full-refresh` menyalin 10.000 baris `customers` dan 50.000 baris `orders`, yaitu seluruh isi tabel.

### Soal buatan penulis

**Soal 2.** Urutkan batch processing, real-time synchronous, stream processing, dan near-real-time processing dari latency tertinggi ke terendah. Lalu tentukan apakah pipeline Praktikum 5 synchronous atau asynchronous.

> [!example]- Jawaban
> Urutan dari latency tertinggi: batch processing, near-real-time processing, stream processing, real-time synchronous.
>
> Pipeline Praktikum 5 asynchronous.
>
> PostgreSQL tidak menunggu DuckDB mengakui perubahan, dan perubahan baru sampai ke DuckDB ketika replikasi berikutnya dijalankan.

**Soal 3.** Watermark `orders` di DuckDB adalah `2025-12-31 10:00:00`. Di PostgreSQL ada empat perubahan: baris A dengan `updated_at = 2025-12-31 09:00:00`, baris B dengan `2025-12-31 10:00:00`, baris C dengan `2025-12-31 23:59:59`, dan baris D yang dihapus. Tentukan (a) baris yang ditarik oleh replikasi incremental berikutnya, dan (b) masalah yang tersisa.

> [!example]- Jawaban
> **(a)**
>
> Hanya baris C, karena Sling menarik baris dengan `updated_at` lebih besar dari watermark.
>
> Baris B tidak ditarik karena nilainya sama dengan watermark, bukan lebih besar.
>
> **(b)**
>
> Baris A dan B tertinggal. Keadaan ini terjadi bila nilai `updated_at` diisi terlambat atau sama dengan watermark.
>
> Baris D tetap ada di DuckDB, karena CDC berbasis timestamp tidak dapat melihat baris yang sudah dihapus.
>
> Perbaikannya adalah lookback (menarik ulang beberapa waktu sebelum watermark dengan upsert), soft delete, atau `full-refresh` berkala.

**Soal 4.** Sebutkan teknik CDC yang dipakai Praktikum 5 dan elemen skema yang mendukungnya.

> [!example]- Jawaban
> Teknik pertama pada slide, yaitu sistem sumber mengisi elemen data penanda perubahan berupa timestamp.
>
> Setiap tabel memiliki kolom `updated_at` yang diperbarui saat baris berubah.
>
> Setiap tabel juga memiliki indeks `idx_..._updated_at`, sehingga filter berdasarkan kolom itu cepat.

## Latihan Interaction Model dan Arsitektur DII

### Soal buatan penulis

**Soal 1.** Enam sistem saling bertukar data. Hitung jumlah antarmuka dua arah pada (a) point-to-point dan (b) hub-and-spoke, lalu (c) bandingkan dengan pendekatan $s^2$ pada slide.

> [!example]- Jawaban
> **(a)**
>
> Rumus: setiap pasangan sistem memerlukan satu antarmuka.
>
> $$
> \binom{6}{2} = \frac{6 \cdot 5}{2} = 15
> $$
>
> Hasil: 15 antarmuka dua arah, atau 30 bila setiap arah dihitung terpisah.
>
> **(b)**
>
> Setiap sistem cukup terhubung ke hub, sehingga ada 6 antarmuka.
>
> **(c)**
>
> Pendekatan slide memberi $s^2 = 36$. Nilai ini dekat dengan 30 antarmuka satu arah, sehingga keduanya menunjukkan pertumbuhan kuadratik.

**Soal 2.** Pasangkan setiap skenario dengan konsep arsitektur: (a) aplikasi kasir hanya boleh mengubah stok lewat API modul gudang; (b) sistem bank menganalisis aliran transaksi kartu untuk mendeteksi penipuan dan langsung memblokir kartu; (c) laporan membaca tiga database berbeda seolah satu database tanpa menyalin data; (d) perusahaan berlangganan data harga saham dari vendor.

> [!example]- Jawaban
> **(a)**
>
> Enterprise Application Integration, karena modul hanya berinteraksi melalui API dan data store diubah oleh modulnya sendiri.
>
> **(b)**
>
> Complex Event Processing, karena aliran peristiwa dianalisis untuk mengenali kejadian bermakna dan memicu respons real-time.
>
> **(c)**
>
> Data virtualization, karena beberapa data store diakses sebagai satu database tanpa integrasi fisik.
>
> **(d)**
>
> Data-as-a-Service, karena data dilisensikan dari vendor dan disediakan sesuai permintaan.

**Soal 3.** Jelaskan mengapa data warehouse DuckDB pada Praktikum 5 dapat dipandang sebagai hub, dan satu kelemahan pendekatan ini.

> [!example]- Jawaban
> Tim Bisnis membaca dari DuckDB, bukan langsung dari PostgreSQL, sehingga sumber hanya diekstrak oleh satu pipeline dan semua laporan melihat data yang sama.
>
> Kelemahannya adalah latency dan overhead hub: data di DuckDB baru diperbarui setelah replikasi berikutnya, dan pipeline itu sendiri perlu dipelihara.

## Latihan Pipeline ELT dengan Sling dan DuckDB

### Soal praktikum

**Soal 1.** Worksheet bagian C.3: mengapa primary key pada tabel terpartisi `orders` harus berbentuk composite `(order_id, order_date)` dan bukan `order_id` saja?

> [!example]- Jawaban
> PostgreSQL menegakkan keunikan tabel terpartisi melalui indeks di setiap partisi, bukan indeks global.
>
> Indeks lokal hanya menjamin keunikan di dalam partisinya.
>
> Karena itu, PostgreSQL mensyaratkan unique constraint memuat semua kolom kunci partisi, yaitu `order_date`.
>
> Dengan `order_date` di dalam key, baris dengan tanggal berbeda pasti berada di partisi berbeda, sehingga keunikan per partisi sudah menjamin keunikan global.
>
> Bukti: membuat primary key tanpa kolom kunci partisi ditolak dengan pesan `unique constraint on partitioned table must include all partitioning columns`.

**Soal 2.** Worksheet bagian D.2: lengkapi `el/praprak_full.yaml` agar `public.orders` ikut disalin ke `raw.orders`.

> [!example]- Jawaban
> Tambahkan satu stream di bawah `streams`, sejajar dengan `public.customers:`.
>
> `public.orders:`
>
> Stream ini tidak memerlukan pengaturan lain, karena `mode: full-refresh` dan `object: 'raw.{stream_table}'` sudah diwarisi dari `defaults`.
>
> Hasil `sling run -r el/praprak_full.yaml`: `2 Successes`, `0 Failures`, dan `inserted 50000 rows into "raw"."orders"`.

**Soal 3.** Worksheet bagian E.2: lengkapi `el/praprak_inc.yaml` agar Sling hanya menarik baris baru atau berubah, dan baris lama yang berubah di-upsert tanpa duplikat.

> [!example]- Jawaban
> Di bawah `defaults`, tambahkan dua baris setelah `object`.
>
> `mode: incremental`
>
> `update_key: updated_at`
>
> Di bawah stream `public.customers:`, tambahkan primary key tabel itu.
>
> `primary_key: [customer_id]`
>
> Di bawah stream `public.orders:`, tambahkan primary key composite, karena tabel ini terpartisi.
>
> `primary_key: [order_id, order_date]`
>
> `update_key` membuat Sling hanya menarik baris dengan `updated_at` di atas nilai maksimum di target.
>
> `primary_key` membuat baris yang berubah menimpa baris lama dengan key yang sama.
>
> Hasil eksekusi pertama: `inserted 2 rows into "raw"."orders"`, yaitu `order_id = 1` yang diperbarui dan `order_id = 50001` yang baru.
>
> Hasil eksekusi kedua: `no data or records found in stream` dan `inserted 0 rows`.

**Soal 4.** Worksheet bagian E.4: tulis query DuckDB yang membuktikan bahwa `raw.customers` tetap 10.000 baris dengan `customer_id = 1` bertier `GOLD`, serta `raw.orders` berjumlah 50.001 baris tanpa duplikat dengan `order_id = 1` berstatus `REFUNDED`.

> [!example]- Jawaban
> Query jumlah baris dan duplikat `customers`:
>
> `SELECT count(*) AS total, count(DISTINCT customer_id) AS unik FROM raw.customers;`
>
> Hasil: `10000` dan `10000`.
>
> Query tier pelanggan:
>
> `SELECT customer_id, tier, updated_at FROM raw.customers WHERE customer_id = 1;`
>
> Hasil: `1`, `GOLD`, `2025-12-31 23:59:59`.
>
> Query jumlah baris dan duplikat `orders`:
>
> `SELECT count(*) AS total, count(DISTINCT (order_id, order_date)) AS unik FROM raw.orders;`
>
> Hasil: `50001` dan `50001`, sehingga tidak ada duplikat.
>
> Query status pesanan:
>
> `SELECT order_id, order_date, status FROM raw.orders WHERE order_id IN (1, 50001) ORDER BY order_id;`
>
> Hasil: `1`, `2025-01-14`, `REFUNDED`, lalu `50001`, `2025-12-31`, `PAID`.

**Soal 5.** Worksheet bagian F.1 dan F.3: lengkapi `transform/praprak_transform.sql` untuk membangun `mart.fct_orders_mini` sesuai Spesifikasi Data Mapping, lalu tulis query top 5 provinsi dengan jumlah order terbanyak.

> [!example]- Jawaban
> Ganti komentar TODO dengan statement berikut. Statement ditulis dalam tiga bagian karena panjang.
>
> `CREATE OR REPLACE TABLE mart.fct_orders_mini AS SELECT o.order_id, o.order_date, o.customer_id, c.province, c.tier,`
>
> (lanjutan) `o.status, o.shipping_fee, o.updated_at FROM raw.orders o`
>
> (lanjutan) `INNER JOIN mart.dim_customer c ON o.customer_id = c.customer_id;`
>
> Jalankan dengan `duckdb "$DWH_DUCKDB_FILE" -c ".read transform/praprak_transform.sql"`. Hasilnya `mart.fct_orders_mini` berisi 50.001 baris.
>
> Query top 5 provinsi:
>
> `SELECT province, count(*) AS total_orders FROM mart.fct_orders_mini GROUP BY province ORDER BY total_orders DESC, province LIMIT 5;`
>
> Hasil: Jawa Barat 5.001, Bali 5.000, DI Yogyakarta 5.000, DKI Jakarta 5.000, dan Jawa Tengah 5.000.
>
> Jawa Barat unggul satu karena pesanan baru `50001` milik `customer_id = 1` yang berada di Jawa Barat.
>
> Sembilan provinsi lain seri pada 5.000, sehingga empat baris terakhir bergantung pada kunci urut kedua `province`.

### Soal buatan penulis

**Soal 6.** Setelah incremental load, `raw.orders` berisi 50.002 baris dan `order_id = 1` muncul dua kali dengan status `DELIVERED` dan `REFUNDED`. Jelaskan penyebab dan perbaikannya.

> [!example]- Jawaban
> Stream `public.orders` tidak memiliki `primary_key`, sehingga Sling memakai strategi append.
>
> Baris yang berubah ditambahkan sebagai baris baru, bukan menimpa baris lama.
>
> Perbaikan: tambahkan `primary_key: [order_id, order_date]`.
>
> Lalu bangun ulang tabel target dengan `full-refresh` atau hapus berkas DuckDB, karena duplikat yang sudah ada tidak hilang sendiri.

**Soal 7.** Persiapan Bagian II, berupa dugaan dari starter kit. Muat `products` dan `order_items` secara incremental, lalu bangun `mart.dim_product` dan fact table tingkat item `mart.fct_sales` dengan ukuran `net_amount`. Tentukan (a) `primary_key` setiap stream, (b) SQL fact table, dan (c) kategori dengan `net_amount` terbesar pada data seed.

> [!example]- Jawaban
> **(a)**
>
> `public.products` memakai `primary_key: [product_id]`.
>
> `public.order_items` memakai `primary_key: [order_item_id, order_date]`, karena tabel ini terpartisi berdasarkan `order_date`.
>
> **(b)**
>
> Dimensi produk:
>
> `CREATE OR REPLACE TABLE mart.dim_product AS SELECT product_id, sku, product_name, category, unit_price FROM raw.products;`
>
> Fact table, ditulis dalam empat bagian:
>
> `CREATE OR REPLACE TABLE mart.fct_sales AS SELECT oi.order_item_id, oi.order_id, oi.order_date, o.customer_id, oi.product_id,`
>
> (lanjutan) `oi.quantity, oi.unit_price_at_order, oi.discount_amount,`
>
> (lanjutan) `oi.quantity * oi.unit_price_at_order - oi.discount_amount AS net_amount FROM raw.order_items oi`
>
> (lanjutan) `JOIN raw.orders o ON o.order_id = oi.order_id AND o.order_date = oi.order_date;`
>
> Join memakai `order_id` dan `order_date` agar sesuai dengan key composite. Hasilnya 100.000 baris.
>
> **(c)**
>
> Query:
>
> `SELECT p.category, sum(f.net_amount) AS revenue FROM mart.fct_sales f JOIN mart.dim_product p USING (product_id) GROUP BY 1 ORDER BY 2 DESC;`
>
> Hasil: Electronics dengan `net_amount` 12.712.976.640, diikuti Groceries 12.599.372.980 dan Health & Beauty 12.363.912.380.

## Latihan Cheat Sheet SQL

Latihan belum diberikan. Halaman ini merupakan ringkasan sintaks, sehingga soal latihan ada pada latihan materi sebelumnya.
