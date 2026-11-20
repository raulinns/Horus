---
title: Function, Procedure, dan Trigger untuk Kontrol Akses
---

## Gambaran besar

`GRANT` mengatur operasi apa yang boleh dijalankan pada sebuah tabel, tetapi tidak dapat menyatakan aturan seperti "boleh mengembalikan film, tetapi hanya untuk penyewaan yang belum dikembalikan" atau "setiap perubahan harus tercatat". Aturan semacam itu diwujudkan dengan kode yang tersimpan di database, yaitu function, procedure, dan trigger. Halaman ini membahas privilege `EXECUTE`, perbedaan `SECURITY INVOKER` dan `SECURITY DEFINER`, procedure sebagai pintu operasi terbatas, trigger untuk audit trail dan business rule, serta cara memilih mekanisme yang tepat. Semua contoh telah dijalankan pada PostgreSQL 18 dengan skema tiruan dvdrental.

## Function dan privilege EXECUTE

Function dijalankan dengan `SELECT nama_function(argumen)`, dan hak menjalankannya diatur oleh privilege `EXECUTE`. Berbeda dengan tabel, PostgreSQL memberikan `EXECUTE` kepada `PUBLIC` pada setiap function baru. Karena itu, langkah pertama setelah membuat function yang sensitif adalah mencabut hak bawaan tersebut, lalu memberikannya hanya kepada role yang berhak.

```sql
CREATE FUNCTION jumlah_rental(p_customer int) RETURNS bigint
LANGUAGE sql STABLE
AS $$ SELECT count(*) FROM rental WHERE customer_id = p_customer $$;

REVOKE EXECUTE ON FUNCTION jumlah_rental(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION jumlah_rental(int) TO staff_marketing;
```

Nama function pada `GRANT` dan `REVOKE` ditulis bersama tipe argumennya, misalnya `jumlah_rental(int)`, karena PostgreSQL mengizinkan beberapa function dengan nama sama tetapi argumen berbeda. Privilege yang berlaku dapat dilihat pada kolom "Access privileges" keluaran `\df+ jumlah_rental`; kolom yang kosong berarti hak bawaan masih berlaku, termasuk `EXECUTE` untuk `PUBLIC`.

## SECURITY INVOKER dan SECURITY DEFINER

Hak `EXECUTE` hanya menentukan siapa yang boleh memanggil function. Hal yang lebih penting adalah identitas yang dipakai ketika isi function mengakses tabel, dan identitas ini ditentukan oleh mode security function.

| Mode | Identitas saat isi function berjalan | Kegunaan |
| --- | --- | --- |
| `SECURITY INVOKER` (bawaan) | Pengguna yang memanggil function | Function biasa; pemanggil tetap memerlukan privilege pada tabel |
| `SECURITY DEFINER` | Pemilik function | Memberi akses terbatas ke tabel yang tidak dapat diakses langsung oleh pemanggil |

Function `jumlah_rental` di atas berjalan sebagai invoker, sehingga `mike` yang tidak memiliki `SELECT` pada `rental` mendapat `permission denied for table rental` walaupun ia memiliki `EXECUTE`. Bila function diubah menjadi `SECURITY DEFINER` dan dimiliki `postgres`, `mike` dapat memperoleh jumlah penyewaan seorang pelanggan tanpa pernah dapat membaca isi `rental`. Pola inilah yang membuat function menjadi alat kontrol akses: pengguna menerima hasil yang dibutuhkan, bukan akses ke datanya.

```sql
CREATE OR REPLACE FUNCTION jumlah_rental(p_customer int) RETURNS bigint
LANGUAGE sql STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$ SELECT count(*) FROM rental WHERE customer_id = p_customer $$;
```

Klausa `SET search_path = public, pg_temp` wajib ada pada function `SECURITY DEFINER`. Tanpa klausa ini, pemanggil dapat membuat objek bernama sama di schema yang lebih dahulu dicari, lalu function yang berjalan dengan hak pemilik justru menjalankan objek buatan pemanggil. Dokumentasi PostgreSQL menempatkan `pg_temp` di akhir karena alasan yang sama.

Di dalam function `SECURITY DEFINER`, `current_user` berubah menjadi pemilik function, sedangkan `session_user` tetap menunjuk pengguna yang login. Function uji `SELECT current_user || '/' || session_user` yang dimiliki `postgres` mengembalikan `postgres/postgres` saat dipanggil oleh `mike` melalui `SET ROLE`, karena `SET ROLE` tidak mengubah `session_user`. Bila `mike` login langsung, nilainya menjadi `postgres/mike`. Sifat ini menentukan fungsi mana yang dipakai untuk mencatat identitas pengguna.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada PostgreSQL 18. Keyakinan yang keliru adalah bahwa function tidak dapat dipanggil oleh siapa pun sampai `GRANT EXECUTE` diberikan. Yang benar, `PUBLIC` sudah memiliki `EXECUTE` sejak function dibuat, sehingga function `SECURITY DEFINER` tanpa `REVOKE EXECUTE ... FROM PUBLIC` membuka data kepada semua pengguna.

## Procedure

Procedure mirip function, tetapi tidak mengembalikan nilai dan dipanggil dengan `CALL`, bukan `SELECT`. Procedure juga dapat menjalankan `COMMIT` dan `ROLLBACK` di dalam badannya bila dipanggil di luar blok transaksi. Untuk kontrol akses, procedure cocok sebagai pintu bagi satu operasi tulis yang memiliki syarat bisnis.

```sql
CREATE PROCEDURE kembalikan_film(p_rental int)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE rental SET return_date = now(), last_update = now()
  WHERE rental_id = p_rental AND return_date IS NULL;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Rental % tidak ada atau sudah dikembalikan', p_rental;
  END IF;
END $$;

REVOKE EXECUTE ON PROCEDURE kembalikan_film(int) FROM PUBLIC;
GRANT EXECUTE ON PROCEDURE kembalikan_film(int) TO customer_service;
```

Procedure ini memberi role `customer_service` kemampuan mengembalikan film tanpa `UPDATE` pada `rental`. Syarat `return_date IS NULL` memastikan penyewaan yang sudah dikembalikan tidak diubah lagi, dan `RAISE EXCEPTION` membatalkan pemanggilan dengan pesan yang jelas. Variabel `FOUND` bernilai `true` bila statement terakhir memengaruhi setidaknya satu baris.

> [!example] Contoh
> Diverifikasi pada PostgreSQL 18. Anggota `customer_service` menjalankan `CALL kembalikan_film(2)` dan berhasil. Pemanggilan kedua dengan argumen yang sama gagal dengan `Rental 2 tidak ada atau sudah dikembalikan`, sedangkan `UPDATE rental` langsung oleh role yang sama ditolak dengan `permission denied for table rental`. Pengguna yang bukan anggota `customer_service` mendapat `permission denied for procedure kembalikan_film`, dan memanggil procedure dengan `SELECT` menghasilkan error `kembalikan_film(integer) is a procedure`.

## Trigger untuk audit trail

Slide kuliah menyatakan bahwa aplikasi harus mencatat tindakan ke audit trail agar dapat diketahui siapa yang mengubah data atau mengakses data sensitif. Audit trail dipakai setelah kejadian untuk mendeteksi pelanggaran keamanan, memperbaiki kerusakan, dan menelusuri pelakunya, baik pada tingkat database maupun tingkat aplikasi. Pada tingkat database, audit trail diwujudkan dengan trigger yang menulis ke tabel log setiap kali data berubah.

```sql
CREATE TABLE audit_log (
  id serial PRIMARY KEY,
  waktu timestamptz DEFAULT now(),
  pengguna text,
  tabel text,
  operasi text,
  data_lama jsonb,
  data_baru jsonb
);

CREATE FUNCTION catat_audit() RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO audit_log (pengguna, tabel, operasi, data_lama, data_baru)
  VALUES (session_user, TG_TABLE_NAME, TG_OP,
          CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END,
          CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END);
  RETURN COALESCE(NEW, OLD);
END $$;

CREATE TRIGGER trg_audit_rental
AFTER INSERT OR UPDATE OR DELETE ON rental
FOR EACH ROW EXECUTE FUNCTION catat_audit();
```

Trigger function memakai variabel khusus PL/pgSQL. `TG_OP` berisi jenis operasi (`INSERT`, `UPDATE`, atau `DELETE`), `TG_TABLE_NAME` berisi nama tabel, `OLD` berisi baris sebelum perubahan, dan `NEW` berisi baris sesudah perubahan. Fungsi `to_jsonb` menyimpan seluruh isi baris sebagai JSON, sehingga satu tabel log dapat menampung perubahan dari banyak tabel.

Dua keputusan pada function ini berhubungan langsung dengan kontrol akses. Pertama, function dibuat `SECURITY DEFINER` karena pegawai tidak boleh memiliki `INSERT` pada `audit_log`; tanpa mode ini, `UPDATE rental` oleh rental staff gagal dengan `permission denied for table audit_log`. Kedua, identitas dicatat dengan `session_user`, karena `current_user` di dalam function `SECURITY DEFINER` selalu bernilai pemilik function.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada PostgreSQL 18. Keyakinan yang keliru adalah bahwa audit trail dapat diuji dengan `SET ROLE bu_kanzy`. Yang benar, `SET ROLE` tidak mengubah `session_user`, sehingga log mencatat `postgres`. Uji audit dengan login sebagai pegawai, misalnya `\c - bu_kanzy`; setelah itu log mencatat `bu_kanzy`.

## Trigger untuk business rule

Trigger `BEFORE` dapat menolak baris yang melanggar aturan sebelum baris tersebut disimpan. Mekanisme ini berguna ketika aturan bergantung pada isi data dan pada siapa penggunanya, sesuatu yang tidak dapat dinyatakan dengan `GRANT`. Contoh berikut mewujudkan aturan bahwa manajer film Jerman hanya boleh menyimpan film berbahasa Jerman, sementara DBA tetap bebas.

```sql
CREATE FUNCTION cek_film_jerman() RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF pg_has_role(current_user, 'manager_jerman', 'MEMBER')
     AND NOT (SELECT rolsuper FROM pg_roles WHERE rolname = current_user)
     AND NEW.language_id <> (SELECT language_id FROM language WHERE name = 'German') THEN
    RAISE EXCEPTION 'Manager hanya boleh menyimpan film berbahasa Jerman';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_film_jerman
BEFORE INSERT OR UPDATE ON film
FOR EACH ROW EXECUTE FUNCTION cek_film_jerman();
```

Fungsi `pg_has_role` memeriksa apakah pengguna anggota role tertentu, langsung maupun melalui role lain. Superuser dianggap anggota setiap role, sehingga syarat `rolsuper` diperlukan agar DBA tidak ikut dibatasi. Function trigger ini sengaja tidak dibuat `SECURITY DEFINER`, karena `current_user` harus menunjuk pengguna yang memicu trigger.

Mode invoker membawa konsekuensi: trigger function berjalan dengan privilege pengguna yang memicunya. Function di atas membaca tabel `language`, sehingga setiap role yang menulis ke `film` memerlukan `SELECT` pada `language`. Pengujian dengan role yang hanya memiliki privilege pada view menunjukkan `INSERT` gagal dengan `permission denied for table language`, padahal pengguna tidak pernah menulis query ke tabel itu.

> [!example] Contoh
> Diverifikasi pada PostgreSQL 18. Anggota `manager_jerman` menjalankan `INSERT INTO film (title, release_year, language_id) VALUES ('M', 1931, 6)` dengan `6` sebagai `language_id` bahasa Jerman, dan baris tersimpan. `INSERT` dengan `language_id = 1` ditolak dengan pesan `Manager hanya boleh menyimpan film berbahasa Jerman`, sedangkan superuser `postgres` tetap dapat memasukkan film berbahasa Inggris.

## Memilih mekanisme

Setiap mekanisme kontrol akses menjawab jenis pembatasan yang berbeda, sehingga pilihan bergantung pada kalimat business rule. Tabel berikut merangkum kapan setiap mekanisme dipakai.

| Kebutuhan | Mekanisme yang paling sederhana | Catatan |
| --- | --- | --- |
| Operasi pada seluruh tabel | `GRANT` pada tabel | Tambahkan `USAGE` pada sequence untuk `INSERT` |
| Operasi pada kolom tertentu | `GRANT` dengan daftar kolom | `WHERE` memerlukan `SELECT` pada kolomnya |
| Gabungan beberapa tabel atau baris tertentu, hanya baca | View dengan `GRANT SELECT` | View berjalan dengan privilege pemiliknya |
| Menulis hanya baris yang memenuhi syarat sederhana | View `WITH CHECK OPTION` | View harus membaca satu tabel agar dapat di-update |
| Baris berbeda untuk setiap pengguna | View dengan `current_user` atau RLS | RLS tidak berlaku bagi pemilik tabel |
| Operasi dengan langkah atau syarat bisnis | Procedure atau function `SECURITY DEFINER` | Selalu `SET search_path` dan `REVOKE EXECUTE ... FROM PUBLIC` |
| Pencatatan setiap perubahan | Trigger `AFTER` dengan function `SECURITY DEFINER` | Catat `session_user` |
| Validasi yang bergantung pada pengguna dan isi data | Trigger `BEFORE` | Trigger function invoker memerlukan privilege pada tabel yang ia baca |

Urutan tabel di atas sekaligus menjadi urutan preferensi. Mekanisme yang lebih atas lebih mudah diperiksa dari katalog dan lebih mudah dimasukkan ke Access Control Matrix, sehingga mekanisme yang lebih bawah dipakai hanya bila mekanisme di atasnya tidak dapat menyatakan aturan tersebut.

Soal terkait: Latihan Function, Procedure, dan Trigger untuk Kontrol Akses pada Peta Soal.
