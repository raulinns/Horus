---
title: Isolation Level dan Anomali
---

## Gambaran besar

Dua transaksi yang berjalan bersamaan dapat saling mengganggu walaupun masing-masing benar. **Isolation level** (tingkat isolasi) menentukan seberapa jauh gangguan itu dicegah, dengan imbalan kinerja yang lebih rendah pada level yang lebih ketat. Halaman ini membahas fenomena yang menjadi ukuran, perilaku tiga level di PostgreSQL, dan satu anomali yang lolos dari dua level pertama yaitu write skew.

## Tiga fenomena baca

Ukuran pertama adalah fenomena yang mungkin terlihat saat satu transaksi membaca data yang diubah transaksi lain. **Dirty read** terjadi ketika transaksi membaca perubahan yang belum di-commit. **Non-repeatable read** terjadi ketika baris yang sama dibaca dua kali dalam satu transaksi dan nilainya berbeda karena transaksi lain meng-commit perubahan di antaranya. **Phantom read** terjadi ketika query dengan predicate yang sama menghasilkan himpunan baris berbeda karena transaksi lain meng-commit insert atau delete. Perbedaan non-repeatable read dan phantom terletak pada objeknya: nilai satu baris berubah pada yang pertama, sedangkan keanggotaan kelompok hasil berubah pada yang kedua.

Standar SQL menetapkan fenomena minimum yang dilarang pada tiap level. Namun, PostgreSQL memakai snapshot (versi data pada satu saat) sehingga jaminannya di beberapa level lebih kuat daripada standar.

| Level | Dirty read | Non-repeatable read | Phantom read | Write skew |
| --- | --- | --- | --- | --- |
| `READ UNCOMMITTED` | Tidak terjadi (berperilaku sebagai `READ COMMITTED`) | Mungkin | Mungkin | Mungkin |
| `READ COMMITTED` (default) | Tidak terjadi | Mungkin | Mungkin | Mungkin |
| `REPEATABLE READ` | Tidak terjadi | Tidak terjadi | Tidak terjadi | Mungkin |
| `SERIALIZABLE` | Tidak terjadi | Tidak terjadi | Tidak terjadi | Tidak terjadi |

> [!warning] Miskonsepsi umum
> Buatan penulis, berdasarkan dokumentasi PostgreSQL. Keyakinan yang keliru adalah bahwa `REPEATABLE READ` selalu mengizinkan phantom read karena demikian tabel standar SQL. Yang benar, `REPEATABLE READ` di PostgreSQL membaca satu snapshot sepanjang transaksi, sehingga baris baru yang di-commit transaksi lain tidak pernah terlihat. Standar hanya menyebut phantom sebagai fenomena yang diizinkan, bukan yang wajib terjadi.

## READ COMMITTED dan REPEATABLE READ

Perbedaan kedua level ini terletak pada kapan snapshot diambil. Pada `READ COMMITTED`, setiap statement melihat data yang sudah di-commit sebelum statement itu mulai. Akibatnya, dua `SELECT` berurutan dapat memberi hasil berbeda bila transaksi lain commit di antaranya. Pada `REPEATABLE READ`, snapshot diambil sekali pada statement pertama selain pengendali transaksi, lalu dipakai sampai transaksi selesai.

Perbedaan itu juga mengubah perilaku `UPDATE`. Pada `READ COMMITTED`, `UPDATE` yang menemukan baris sudah diubah transaksi lain menunggu transaksi itu selesai, lalu menghitung ulang kondisinya terhadap versi terbaru. Pada `REPEATABLE READ`, `UPDATE` pada baris yang diubah dan di-commit transaksi lain setelah snapshot diambil tidak dapat dilanjutkan. PostgreSQL membatalkannya dengan error `could not serialize access due to concurrent update` (SQLSTATE `40001`), dan transaksi masuk status aborted sehingga harus di-rollback lalu diulang.

Penting dicatat bahwa PostgreSQL mendeteksi konflik per baris, bukan per kolom. Update ke baris yang tidak disentuh transaksi lain tetap berhasil.

| Langkah | Transaksi A (`REPEATABLE READ`) | Transaksi B (`READ COMMITTED`) |
| --- | --- | --- |
| T1 | `BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;` | |
| T2 | `SELECT SUM(price) ... flight_id = 94062;` | |
| T3 | | `INSERT` baris `99999`, `UPDATE` baris `94267`, `COMMIT;` |
| T4 | `SELECT COUNT(*) ...` tidak menghitung baris `99999` | |
| T5 | `UPDATE` baris `94266` berhasil | |
| T6 | `UPDATE` baris `94267` gagal dengan `40001` | |

> [!example] Contoh
> Adaptasi dari soal praktikum tahun lalu, diverifikasi pada PostgreSQL 18. Dengan tujuh baris awal untuk `flight_id = 94062`, `COUNT(*)` pada T4 tetap tujuh karena transaksi A memakai snapshot T2, sehingga baris `99999` tidak terhitung. Update baris `94266` pada T5 berhasil karena transaksi B tidak menyentuhnya. Update baris `94267` pada T6 gagal karena transaksi B sudah meng-commit perubahan baris itu setelah snapshot A, sehingga `COMMIT` pada T7 hanya berakhir sebagai `ROLLBACK`.

## Write skew dan SERIALIZABLE

Snapshot yang konsisten belum cukup menjaga aturan yang melibatkan beberapa baris. Dua transaksi dapat membaca himpunan yang sama, memutuskan berdasarkan bacaan itu, lalu menulis baris yang berbeda. Karena barisnya berbeda, tidak ada konflik tulis yang terdeteksi, padahal gabungan keputusan keduanya melanggar aturan. Anomali ini disebut **write skew**.

Misalkan aturan bisnis menyatakan jumlah booking `Not Checked In` pada satu penerbangan tidak boleh kurang dari $29$, dan saat ini jumlahnya $30$. Setiap transaksi membaca $30$, menyimpulkan bahwa satu pembatalan masih aman, lalu membatalkan baris yang berbeda. Jika keduanya sukses, jumlah akhir adalah $30 - 1 - 1 = 28$, yang melanggar aturan.

Pada `READ COMMITTED` dan `REPEATABLE READ`, kedua transaksi sukses dan jumlah akhir menjadi $28$. Pada `SERIALIZABLE`, PostgreSQL melacak ketergantungan baca-tulis antartransaksi (serializable snapshot isolation). Transaksi yang menutup siklus ketergantungan dibatalkan, dan pada skenario ini pembatalan terjadi saat `COMMIT` dengan pesan `could not serialize access due to read/write dependencies among transactions`, alasan `Canceled on identification as a pivot, during commit attempt`, dan petunjuk bahwa transaksi dapat berhasil bila diulang.

Konsekuensinya, aplikasi yang memakai `SERIALIZABLE` wajib mempunyai cara umum untuk mengulang transaksi yang gagal dengan SQLSTATE `40001`, karena sulit memperkirakan transaksi mana yang akan dibatalkan. Pembatalan itu juga bukan kerusakan, melainkan harga untuk jaminan bahwa hasil commit setara eksekusi serial.

> [!example] Contoh
> Adaptasi dari soal praktikum tahun lalu, diverifikasi pada PostgreSQL 18. Nona Yov dan Nona Jih sama-sama membaca $30$ booking `Not Checked In` pada `flight_id = 53090`. Yov membatalkan `63014` dan commit lebih dulu dengan sukses. Jih membatalkan `63015`, tetapi `COMMIT` miliknya ditolak dengan `40001`, sehingga jumlah akhir tetap $29$ dan aturan terjaga. Pada `READ COMMITTED` dan `REPEATABLE READ`, kedua commit sukses dan jumlah akhir menjadi $28$.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa `READ COMMITTED` gagal pada skenario ini hanya karena ia mengizinkan non-repeatable read dan phantom. Yang benar, anomali di sini adalah write skew: `REPEATABLE READ` yang bebas phantom pun tetap menghasilkan $28$. Hanya `SERIALIZABLE` yang mencegahnya.

## Memilih dan menetapkan level

Pemilihan level adalah keputusan tentang apa yang harus dijaga. `SERIALIZABLE` layak dipakai bila aturan melibatkan beberapa baris yang dibaca lalu menentukan penulisan, seperti kuota minimum di atas, karena pengembang cukup membuktikan bahwa satu transaksi benar bila berjalan sendirian. Selain itu, `SERIALIZABLE` menggantikan lock eksplisit seperti `FOR UPDATE` sehingga logika tidak perlu menebak baris mana yang dikunci, dan biayanya adalah pemantauan ketergantungan serta pengulangan transaksi yang gagal. Untuk tugas yang cukup memakai nilai terbaru dari satu baris, `READ COMMITTED` lebih murah.

Level ditetapkan sebagai bagian dari perintah awal transaksi.

```sql
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;
-- atau, sebagai perintah pertama setelah BEGIN:
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
SHOW transaction_isolation;
```

Penulisan `READ COMMITED` dengan satu huruf T menghasilkan `syntax error at or near "COMMITED"`, dan lembar kerja harus memakai ejaan `COMMITTED`. Setelah level dipahami, halaman berikutnya membahas cara kerja lock yang menjadi pilihan lain untuk mengendalikan akses bersamaan.
