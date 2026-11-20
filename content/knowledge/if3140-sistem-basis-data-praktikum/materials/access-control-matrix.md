---
title: Access Control Matrix
---

## Gambaran besar

Lembar kerja Praktikum 4 meminta Access Control Matrix yang disusun dari solusi akses yang sudah dibuat. Matriks ini adalah bentuk tabel dari access matrix model pada DAC, sehingga ia harus menggambarkan privilege yang benar-benar berlaku di database, bukan privilege yang diinginkan. Halaman ini membahas struktur matriks, notasi yang dipakai lembar kerja, langkah menurunkannya dari perintah `GRANT`, serta cara membuktikannya dari keluaran `\dp` dan katalog PostgreSQL.

## Struktur matriks

Access matrix model memiliki baris untuk subject dan kolom untuk object, dan setiap sel berisi privilege subject pada object itu. Lembar kerja tahun lalu menerapkan model ini dengan pilihan berikut.

| Unsur | Isi pada lembar kerja |
| --- | --- |
| Baris | Role atau divisi, misalnya Finance Staff dan Rental Staff. User tidak ditulis sebagai baris karena privilege diberikan melalui role. |
| Kolom | Semua tabel database pada matriks pertama, lalu semua view pada matriks kedua. |
| Isi sel | Kombinasi huruf R (read), W (write), U (update), dan D (delete). |
| Sel kosong | Role tidak mempunyai hak apa pun pada object itu. |

Huruf pada matriks perlu dipetakan secara konsisten ke privilege SQL, karena W dan U mudah tertukar. Pada lembar kerja tahun lalu, W adalah `INSERT` dan U adalah `UPDATE`, sehingga pemetaan berikut dipakai pada seluruh catatan.

| Huruf | Privilege SQL | Huruf pada `\dp` |
| --- | --- | --- |
| R | `SELECT` | `r` |
| W | `INSERT` | `a` |
| U | `UPDATE` | `w` |
| D | `DELETE` | `d` |

Perhatikan bahwa huruf `w` pada `\dp` berarti `UPDATE`, bukan write dalam arti `INSERT`. Lembar kerja tidak menyediakan notasi untuk privilege kolom, sehingga tambahkan keterangan kolom di dalam sel, misalnya `U(return_date, last_update)`. Keterangan ini menjaga matriks tetap jujur, karena sel `U` saja akan menyatakan bahwa role boleh mengubah semua kolom.

## Langkah menyusun matriks

Matriks yang benar diturunkan dari solusi, bukan diisi dari ingatan tentang soal. Urutan berikut menghasilkan matriks yang dapat ditelusuri ke setiap perintah.

1. **Kumpulkan semua `GRANT` per role.** Abaikan `CREATE USER` dan `GRANT role TO user`, karena keduanya hanya menentukan keanggotaan.
2. **Pisahkan object tabel dan object view.** Privilege pada view masuk ke matriks view, sedangkan tabel dasar yang hanya diakses melalui view tetap kosong pada matriks tabel.
3. **Terjemahkan setiap privilege ke huruf.** Tulis keterangan kolom untuk privilege kolom.
4. **Gabungkan privilege yang diwarisi.** Bila sebuah role menjadi anggota role lain, selnya memuat gabungan privilege kedua role.
5. **Biarkan sel kosong bila tidak ada privilege.** Jangan menulis tanda strip atau huruf N, karena lembar kerja meminta sel kosong.
6. **Cocokkan dengan katalog.** Bandingkan matriks dengan `\dp` atau query katalog, lalu perbaiki matriks bila berbeda.

Privilege yang tidak tercakup huruf R, W, U, dan D, seperti `USAGE` pada sequence atau `EXECUTE` pada function, tidak mempunyai kolom pada matriks lembar kerja. Catat privilege itu pada bagian query implementasi atau sebagai catatan di bawah matriks, agar pembaca mengetahui bahwa `INSERT` memang dapat dijalankan.

> [!example] Contoh
> Diturunkan dari solusi referensi pada catatan ini. Role `staff_rental` menerima `GRANT SELECT, INSERT ON rental` dan `GRANT UPDATE (return_date, last_update) ON rental`. Sel `staff_rental` pada kolom `rental` menjadi `R, W, U(return_date, last_update)`, sedangkan semua sel lain pada baris itu kosong. Role `customer_service` menerima `SELECT` dan `UPDATE (email)` pada sebagian kolom `customer`, sehingga selnya ditulis `R(customer_id, first_name, last_name, email), U(email)`.

> [!warning] Miskonsepsi umum
> Adaptasi dari jawaban praktikum tahun lalu. Keyakinan yang keliru adalah bahwa role yang membaca data melalui view juga perlu ditandai R pada tabel dasarnya. Yang benar, view berjalan dengan privilege pemiliknya, sehingga role HR yang hanya menerima `SELECT` pada `view_hr_staff` mempunyai sel kosong pada `staff`, `store`, `address`, dan `city`. Menandai R pada tabel dasar justru menyatakan bahwa role boleh membaca seluruh tabel tersebut.

## Membaca keluaran psql

Keluaran `\dp` adalah bukti langsung untuk satu object. Kolom "Access privileges" memuat privilege tingkat tabel, sedangkan kolom "Column privileges" memuat privilege kolom per nama kolom.

```text
 Schema |   Name   | Type  |     Access privileges      |       Column privileges
--------+----------+-------+----------------------------+--------------------------------
 public | customer | table | postgres=arwdDxtm/postgres | customer_id:                  +
        |          |       |                            |   customer_service=r/postgres +
        |          |       |                            | first_name:                   +
        |          |       |                            |   customer_service=r/postgres +
        |          |       |                            | last_name:                    +
        |          |       |                            |   customer_service=r/postgres +
        |          |       |                            | email:                        +
        |          |       |                            |   customer_service=rw/postgres
```

Keluaran di atas dibaca sebagai berikut. Pemilik `postgres` memiliki semua privilege dan tidak dimasukkan ke matriks karena bukan role pegawai. Role `customer_service` tidak memiliki privilege tingkat tabel, tetapi memiliki `r` pada empat kolom dan `w` pada kolom `email`. Jadi, sel `customer_service` pada `customer` berisi R untuk empat kolom tersebut dan U untuk `email`.

## Menurunkan matriks dari katalog

Membaca `\dp` satu per satu memakan waktu bila jumlah tabel banyak. Query berikut menghasilkan seluruh isi matriks dalam satu kali eksekusi, termasuk privilege yang diwarisi melalui keanggotaan role.

```sql
SELECT * FROM (
  SELECT r.rolname AS role, c.relname AS objek,
    concat_ws(',',
      CASE WHEN has_table_privilege(r.oid, c.oid, 'SELECT') THEN 'R'
           WHEN has_any_column_privilege(r.oid, c.oid, 'SELECT') THEN 'R(kolom)' END,
      CASE WHEN has_table_privilege(r.oid, c.oid, 'INSERT') THEN 'W' END,
      CASE WHEN has_table_privilege(r.oid, c.oid, 'UPDATE') THEN 'U'
           WHEN has_any_column_privilege(r.oid, c.oid, 'UPDATE') THEN 'U(kolom)' END,
      CASE WHEN has_table_privilege(r.oid, c.oid, 'DELETE') THEN 'D' END) AS hak
  FROM pg_roles r CROSS JOIN pg_class c
  WHERE r.rolname IN ('staff_finance', 'staff_marketing', 'staff_rental',
                      'customer_service', 'staff_hr', 'manager_jerman')
    AND c.relnamespace = 'public'::regnamespace
    AND c.relkind IN ('r', 'v')
) m
WHERE hak <> ''
ORDER BY role, objek;
```

Query ini memasangkan setiap role dengan setiap tabel (`relkind = 'r'`) dan view (`relkind = 'v'`) pada schema `public`, lalu memeriksa empat privilege dengan fungsi `has_table_privilege`. Fungsi `has_any_column_privilege` menangkap privilege kolom yang tidak terlihat oleh `has_table_privilege`. Keluarannya berbentuk daftar pasangan role dan object, sehingga tinggal dipindahkan ke sel matriks dan diberi keterangan nama kolom dari `\dp`.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada PostgreSQL 18. Keyakinan yang keliru adalah bahwa `has_table_privilege('staff_rental', 'rental', 'UPDATE')` bernilai `true` bila role boleh mengubah sebagian kolom. Yang benar, fungsi ini bernilai `false` bila privilege hanya diberikan pada kolom tertentu, sehingga query matriks perlu memeriksa `has_any_column_privilege` atau `has_column_privilege` secara terpisah.

## Matriks sebagai alat uji

Matriks yang sudah cocok dengan katalog juga berfungsi sebagai daftar uji. Setiap sel berisi menjadi uji positif, yaitu operasi yang harus berhasil saat login sebagai anggota role, dan setiap sel kosong yang relevan dengan soal menjadi uji negatif, yaitu operasi yang harus ditolak. Dengan cara ini, matriks, query implementasi, dan bukti eksekusi pada lembar kerja saling menguatkan.

Soal terkait: Latihan Access Control Matrix pada Peta Soal.
