---
title: Peta Soal
---

## Praktikum

Peta soal ini mencakup Praktikum 3 dan Praktikum 4. Setiap praktikum memakai soal tahun lalu sebagai latihan, karena soal resmi baru dibagikan saat praktikum berlangsung.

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

## Latihan Cheat Sheet SQL

Latihan belum diberikan. Halaman ini merupakan ringkasan sintaks, sehingga soal latihan ada pada latihan materi sebelumnya.
