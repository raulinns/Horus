---
title: Lock-Based Protocol
---

## Gambaran besar

Isolation level mencegah gangguan tanpa meminta pengguna mengunci apa pun, tetapi sering kali aplikasi perlu mengendalikan akses secara eksplisit. Lock-based protocol menjawab kebutuhan itu: transaksi harus memperoleh lock sebelum mengakses data, dan transaksi lain yang konflik harus menunggu. Halaman ini membahas dua mode lock yang dipakai praktikum, aturan 2PL dan lock conversion, penyelesaian lost update, deadlock, serta perbandingan dengan wait-die dan wound-wait.

## Lock S dan X di PostgreSQL

Mode pertama adalah lock bersama. **Lock-S** (shared) memungkinkan pembacaan oleh banyak transaksi sekaligus. **Lock-X** (exclusive) memungkinkan penulisan oleh satu transaksi saja. Kompatibilitasnya sederhana: S dengan S diizinkan, sedangkan S dengan X dan X dengan X saling memblokir.

PostgreSQL menyediakan kedua mode pada tingkat baris melalui klausa `SELECT`. `SELECT ... FOR SHARE` mengambil lock bersama pada baris yang terbaca, sedangkan `SELECT ... FOR UPDATE` mengambil lock eksklusif. Sebuah `UPDATE` atau `DELETE` juga mengambil lock eksklusif pada baris yang diubahnya. Perlu diketahui bahwa PostgreSQL sebenarnya mempunyai empat mode lock baris, yaitu `FOR UPDATE`, `FOR NO KEY UPDATE`, `FOR SHARE`, dan `FOR KEY SHARE`, tetapi praktikum hanya memakai dua yang pertama dan ketiga.

Lock baris tidak muncul sebagai baris di `pg_locks`. Transaksi yang menunggu justru terlihat menunggu `transactionid` milik pemegang lock, sehingga pesan deadlock menyebut `ShareLock on transaction`.

| Transaksi yang sudah memegang | Meminta `FOR SHARE` | Meminta `FOR UPDATE` |
| --- | --- | --- |
| `FOR SHARE` | Langsung diberikan | Menunggu |
| `FOR UPDATE` | Menunggu | Menunggu |

Klausa `NOWAIT` membuat permintaan langsung gagal bila baris terkunci, sedangkan `SKIP LOCKED` melewati baris yang terkunci. Tanpa keduanya, sesi menunggu tanpa pesan sampai lock dilepas.

## Two-phase locking dan lock conversion

Aturan pengambilan dan pelepasan lock dirangkum dalam **two-phase locking** (2PL). Transaksi mempunyai fase growing, ketika ia hanya memperoleh lock, lalu fase shrinking, ketika ia hanya melepas lock dan tidak boleh memperoleh lock baru. Titik pelepasan lock pertama menandai awal fase shrinking.

PostgreSQL melepas semua lock baris saat `COMMIT` atau `ROLLBACK`. Dengan demikian, fase shrinking baru dimulai pada akhir transaksi, dan perilaku ini setara dengan strict 2PL. Konsekuensinya, urutan langkah menentukan kapan sebuah permintaan lock terselesaikan: permintaan yang konflik tertahan sampai pemegang lock commit atau rollback.

**Lock conversion** adalah perubahan mode lock yang sudah dipegang. Upgrade dari S ke X terjadi pada fase growing, sedangkan downgrade dari X ke S terjadi pada fase shrinking. Pada PostgreSQL, upgrade diizinkan, dan `FOR UPDATE` setelah `FOR SHARE` menunggu sampai transaksi lain yang memegang `FOR SHARE` pada baris yang sama selesai. Downgrade tidak diizinkan: `FOR SHARE` yang dijalankan setelah `FOR UPDATE` oleh pemegang yang sama tidak melepas lock eksklusif.

| Langkah | $T_1$ | $T_2$ | $T_3$ |
| --- | --- | --- | --- |
| 1 | `BEGIN;` | | |
| 2 | | `BEGIN;` | |
| 3 | `FOR SHARE` pada `flight_id = 404` | | |
| 4 | | `FOR SHARE` pada baris yang sama | |
| 5 | `FOR UPDATE` pada baris yang sama | | |
| 6 | | `COMMIT;` | |
| 7 | | | `BEGIN;` |
| 8 | `FOR SHARE` pada baris yang sama | | |
| 9 | | | `FOR SHARE` pada baris yang sama |
| 10 | `COMMIT;` | | |
| 11 | | | `COMMIT;` |

Hasil yang teramati: pada langkah 4, $T_2$ langsung memperoleh `FOR SHARE` karena S dan S kompatibel. Pada langkah 5, $T_1$ menunggu karena $T_2$ masih memegang `FOR SHARE`, dan permintaannya baru selesai setelah $T_2$ commit pada langkah 6. Pada langkah 9, $T_3$ menunggu karena $T_1$ sudah memegang lock eksklusif, dan baru selesai setelah $T_1$ commit pada langkah 10.

> [!example] Contoh
> Adaptasi dari soal praktikum tahun lalu, diverifikasi pada PostgreSQL 18. Jika DBMS dianggap menerapkan 2PL, fase shrinking tiap transaksi dimulai pada langkah commit-nya: $T_2$ pada langkah 6, $T_1$ pada langkah 10, dan $T_3$ pada langkah 11. Langkah 9 membuktikan PostgreSQL tidak melakukan downgrade: bila lock eksklusif $T_1$ sudah turun menjadi S pada langkah 8, $T_3$ akan langsung memperoleh `FOR SHARE`, padahal ia menunggu.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa `SELECT ... FOR SHARE` setelah `FOR UPDATE` menurunkan lock menjadi S. Yang benar, lock eksklusif tetap dipegang sampai akhir transaksi, sehingga transaksi lain yang meminta `FOR SHARE` tetap menunggu.

## Lost update dan read-modify-write

Lock diperlukan ketika nilai baru dihitung dari nilai yang dibaca sebelumnya. Pola ini disebut read-modify-write: sebuah transaksi membaca nilai, menghitung nilai baru di sisi aplikasi, lalu menuliskannya. Bila dua transaksi melakukannya bersamaan pada `READ COMMITTED`, penulisan yang kedua menimpa yang pertama tanpa memperhitungkannya. Anomali ini disebut **lost update**, dan ia melanggar isolation.

Skenarionya dapat dihitung. Harga awal adalah $2.000.000$. Nino ingin menaikkan $10\%$ dan Nina ingin memberi diskon $20\%$, sehingga hasil yang benar adalah berikut.

$$
\begin{aligned}
\text{harga akhir} &= 2.000.000 \times 1{,}1 \times 0{,}8 \\
                   &= 1.760.000
\end{aligned}
$$

Jika keduanya membaca $2.000.000$ lalu menulis nilai literal hasil hitungan sendiri, Nino menulis $2.200.000$ dan Nina menulis $2.000.000 \times 0{,}8 = 1.600.000$. Nilai akhir menjadi $1.600.000$, dan kenaikan Nino hilang.

Pengamatan penting dari verifikasi: pernyataan `UPDATE booking SET price = price * 0.8` tidak menimbulkan lost update pada `READ COMMITTED`. Pernyataan itu menunggu transaksi lain selesai lalu menghitung ulang terhadap harga terbaru, sehingga hasilnya tetap $1.760.000$. Jadi, anomali baru muncul bila nilai ditulis sebagai literal hasil bacaan lama.

Solusinya adalah mengunci baris sejak pembacaan. Dengan `SELECT ... FOR UPDATE`, sesi kedua menunggu sampai sesi pertama commit, lalu membaca nilai terbaru.

```sql
BEGIN;
SELECT price FROM booking WHERE booking_id = 9001 FOR UPDATE;
UPDATE booking SET price = price * 1.1 WHERE booking_id = 9001;
COMMIT;
```

> [!example] Contoh
> Adaptasi dari soal praktikum tahun lalu, diverifikasi pada PostgreSQL 18. Nino menjalankan `FOR UPDATE` lebih dulu dan membaca $2.000.000$. `FOR UPDATE` Nina menunggu. Setelah Nino commit dengan $2.200.000$, Nina melanjutkan, membaca $2.200.000$, lalu mengalikannya dengan $0{,}8$ menjadi $1.760.000$. Tidak ada pembaruan yang hilang.

## Deadlock

Menunggu lock menimbulkan risiko saling tunggu. **Deadlock** terjadi bila sekumpulan transaksi saling menunggu lock yang dipegang anggota lain, sehingga tidak ada yang dapat maju. Keadaan ini digambarkan dengan **wait-for graph**, yaitu graf berarah dengan transaksi sebagai simpul dan sisi dari $T_i$ ke $T_j$ bila $T_i$ menunggu lock yang dipegang $T_j$; deadlock ada jika dan hanya jika graf itu memuat siklus.

| Langkah | Pak Nathan | Pak Nael |
| --- | --- | --- |
| T1 | `BEGIN;` | `BEGIN;` |
| T2 | `UPDATE employee ... employee_id = 1` | |
| T3 | | `UPDATE airplane ... airplane_id = 1` |
| T4 | `UPDATE airplane ... airplane_id = 1` (menunggu Nael) | |
| T5 | | `UPDATE employee ... employee_id = 1` (menunggu Nathan, siklus terbentuk) |

PostgreSQL tidak langsung memeriksa siklus. Sesi yang menunggu lebih dari `deadlock_timeout` (bawaan satu detik) memulai pemeriksaan. Bila siklus ditemukan, satu transaksi dibatalkan dengan `ERROR: deadlock detected` (SQLSTATE `40P01`). Pada skenario di atas, Nael membentuk siklus pada T5, sehingga Nael yang menerima error, dan permintaan Nathan pada T4 lalu dapat dilanjutkan. Transaksi yang dibatalkan harus menjalankan `ROLLBACK` sebelum dapat dipakai lagi.

Pencegahan yang paling sederhana adalah urutan akses yang sama. Jika Nael juga mengubah `employee` lebih dulu lalu `airplane`, Nael hanya menunggu Nathan dan tidak ada siklus. Dengan begitu, setiap transaksi meminta semua lock yang dibutuhkan menurut urutan yang sama, sehingga saling tunggu tidak mungkin terbentuk. Perhatikan bahwa urutan yang konsisten tidak menghilangkan penantian: Nael tetap menunggu sampai Nathan commit. Nilai akhir kemudian ditentukan oleh transaksi yang commit terakhir.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa deadlock membuat database crash atau seluruh sistem error. Yang benar, PostgreSQL membatalkan satu transaksi korban dengan `40P01`, sedangkan transaksi lain berjalan normal. Graf yang menggambarkan keadaan ini adalah wait-for graph, bukan precedence graph.

## Wait-die dan wound-wait

Alternatif dari mendeteksi deadlock adalah mencegahnya dengan timestamp. Setiap transaksi mendapat timestamp saat mulai, dan transaksi dengan timestamp lebih kecil disebut lebih tua. Pada **wait-die** (nonpreemptive), transaksi tua boleh menunggu transaksi muda, tetapi transaksi muda yang meminta lock milik transaksi tua tidak menunggu, melainkan di-rollback (die) lalu dimulai ulang dengan timestamp asalnya. Pada **wound-wait** (preemptive), transaksi tua yang meminta lock milik transaksi muda melukai (wound) transaksi muda itu sehingga di-rollback, sedangkan transaksi muda yang meminta lock milik transaksi tua menunggu.

Pada skenario Nino dan Nina, Nino lebih tua karena memulai lebih dulu. Ketika Nina meminta lock yang dipegang Nino, wait-die membuat Nina di-rollback lalu diulang setelah Nino selesai, sedangkan wound-wait membuat Nina menunggu. Namun, PostgreSQL tidak memakai keduanya: ia membuat peminta menunggu tanpa memandang usia, lalu mendeteksi siklus lewat wait-for graph. Perilaku Nina menunggu memang tampak sama dengan wound-wait untuk kasus transaksi muda meminta lock transaksi tua. Akan tetapi, PostgreSQL tidak pernah melukai transaksi muda, sehingga kemiripan itu terbatas pada satu kasus.

| Kasus | Wait-die | Wound-wait | PostgreSQL |
| --- | --- | --- | --- |
| Transaksi muda meminta lock transaksi tua | Muda di-rollback | Muda menunggu | Menunggu |
| Transaksi tua meminta lock transaksi muda | Tua menunggu | Muda dilukai | Menunggu |
| Deadlock | Dicegah | Dicegah | Dideteksi lalu satu transaksi dibatalkan |
