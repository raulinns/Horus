---
title: Pipeline ELT dengan Sling dan DuckDB
---

## Gambaran besar

Halaman ini menerjemahkan teori ELT menjadi langkah praktikum. Pipeline Praktikum 5 memiliki tiga lapisan: PostgreSQL sebagai sumber OLTP yang terpartisi, schema `raw` di DuckDB sebagai salinan mentah, dan schema `mart` di DuckDB sebagai star schema. Sling CLI memindahkan data dari lapisan pertama ke lapisan kedua, sedangkan SQL DuckDB membentuk lapisan ketiga. Setiap bagian di bawah diakhiri dengan output yang seharusnya muncul, sehingga hasil sendiri dapat dicocokkan sebelum mengisi worksheet.

Semua output acuan pada halaman ini diperoleh dengan menjalankan starter kit prapraktikum apa adanya, yaitu image `elt-runner` dengan Sling 1.6.7, DuckDB 1.1.3, dan PostgreSQL 16, pada database baru.

## Lingkungan Docker

Starter kit menjalankan dua container. Container `postgres-oltp` berisi database `basdat_oltp` dengan user `basdat` dan password `basdat123`, lalu port 5432 di dalam container dipetakan ke port 5434 di laptop. Container `elt-runner` berisi `psql`, `sling`, dan `duckdb`, serta memasang folder repositori di `/work`. Seluruh perintah praktikum dijalankan dari shell container ini.

```bash
docker compose up -d --build
docker compose exec -it elt-runner bash
```

Container `elt-runner` sudah menyiapkan tiga environment variable. Ketiganya penting karena Sling membaca koneksi dari nama variable, bukan dari berkas konfigurasi terpisah.

| Variable | Nilai | Dipakai oleh |
| --- | --- | --- |
| `POSTGRES_OLTP` | `postgresql://basdat:basdat123@postgres-oltp:5432/basdat_oltp` | `psql "$POSTGRES_OLTP"` dan Sling sebagai koneksi sumber |
| `DUCKDB_DWH` | `duckdb:///work/data/basdat_dwh.duckdb` | Sling sebagai koneksi target |
| `DWH_DUCKDB_FILE` | `/work/data/basdat_dwh.duckdb` | `duckdb "$DWH_DUCKDB_FILE"` untuk membuka DuckDB CLI |

Di dalam container, host PostgreSQL adalah `postgres-oltp` dengan port 5432. Port 5434 hanya dipakai bila PostgreSQL diakses dari luar container, misalnya dari `psql` di laptop. Karena itu, salah memakai `localhost:5434` di dalam container menghasilkan koneksi gagal.

## Data profiling pada sumber terpartisi

Langkah pertama pipeline adalah mengenali sumber. Skrip `scripts/seed_oltp.sh` membuat lima tabel 3NF, yaitu `customers`, `products`, `orders`, `order_items`, dan `payments`, lalu mengisi data tahun 2025. Tabel `orders` dan `order_items` dibuat dengan `PARTITION BY RANGE (order_date)`, kemudian sebuah blok `DO` membuat satu partisi per bulan dari Januari 2025 sampai Januari 2026, ditambah partisi `DEFAULT` untuk tanggal di luar rentang.

| Tabel | Jumlah baris | Primary key |
| --- | --- | --- |
| `customers` | 10.000 | `customer_id` |
| `products` | 500 | `product_id` |
| `orders` | 50.000 | `(order_id, order_date)` |
| `order_items` | 100.000 | `(order_item_id, order_date)` |
| `payments` | 50.000 | `payment_id` |

Perintah `\d+ orders` di `psql` menampilkan kunci partisi, primary key, dan daftar partisi. Jumlah baris per partisi dapat dihitung dengan query ke partisi langsung atau dengan mengelompokkan berdasarkan `tableoid`.

```sql
\d+ orders
SELECT 'orders_2025_01' AS partisi, count(*) FROM orders_2025_01
UNION ALL
SELECT 'orders_2025_12', count(*) FROM orders_2025_12;
SELECT tableoid::regclass AS partisi, count(*) FROM orders GROUP BY 1 ORDER BY 1;
```

Output acuannya adalah `Partition key: RANGE (order_date)`, `"orders_pkey" PRIMARY KEY, btree (order_id, order_date)`, 14 partisi (`orders_2025_01` sampai `orders_2026_01` serta `orders_default`), dan jumlah baris 4.246 untuk Januari dan 4.245 untuk Desember 2025. Partisi Februari paling kecil, yaitu 3.836 baris, karena hanya memiliki 28 hari. Partisi `orders_2026_01` dan `orders_default` masih kosong.

### Mengapa primary key harus composite

PostgreSQL menegakkan keunikan pada tabel terpartisi melalui indeks di setiap partisi, bukan melalui satu indeks global. Indeks lokal hanya dapat menjamin keunikan di dalam partisinya sendiri. Oleh karena itu, PostgreSQL mensyaratkan bahwa setiap unique constraint atau primary key pada tabel terpartisi memuat semua kolom kunci partisi. Dengan `order_date` di dalam primary key, baris dengan `order_date` berbeda pasti berada di partisi berbeda, sehingga keunikan lokal di setiap partisi sudah cukup menjamin keunikan global.

```sql
CREATE TABLE t_bad (id int, d date, PRIMARY KEY (id)) PARTITION BY RANGE (d);
```

Perintah di atas ditolak dengan pesan `unique constraint on partitioned table must include all partitioning columns`. Konsekuensinya berlanjut ke pipeline: identitas satu baris `orders` adalah pasangan `(order_id, order_date)`, sehingga pasangan ini pula yang harus menjadi `primary_key` di Sling.

## Sling CLI: koneksi dan perintah ad-hoc

Sebelum menyalin data, periksa bahwa Sling mengenali kedua koneksi. Sling otomatis membaca environment variable yang berisi URL koneksi, lalu memakai nama variable sebagai nama koneksi.

```bash
sling conns list
sling conns test POSTGRES_OLTP
```

Output acuan `sling conns list` adalah tabel berisi `DUCKDB_DWH` bertipe `DB - DuckDB`, `LOCAL` bertipe `FileSys - Local`, dan `POSTGRES_OLTP` bertipe `DB - PostgreSQL`, dengan kolom `SOURCE` bernilai `env variable` untuk dua koneksi database. Output `sling conns test POSTGRES_OLTP` adalah `INF success!`.

Cara paling dasar menjalankan Sling adalah perintah ad-hoc untuk satu tabel. Flag `--src-conn` dan `--src-stream` menyebut koneksi dan tabel sumber, flag `--tgt-conn` dan `--tgt-object` menyebut koneksi dan tabel target, sedangkan `--mode` menyebut strategi muat.

```bash
sling run --src-conn POSTGRES_OLTP --src-stream public.customers \
  --tgt-conn DUCKDB_DWH --tgt-object raw.customers --mode full-refresh
```

## Replication file YAML

Perintah ad-hoc menjadi panjang dan rawan salah ketik bila tabelnya banyak. Oleh karena itu, Sling menyediakan replication file berformat YAML yang membungkus seluruh daftar tabel dan konfigurasinya. Kunci `source`, `target`, dan `streams` wajib ada.

```yaml
source: POSTGRES_OLTP
target: DUCKDB_DWH

defaults:
  mode: full-refresh
  object: 'raw.{stream_table}'

streams:
  public.customers:
```

Kunci `defaults` berlaku untuk semua stream, dan setiap stream boleh menimpanya. Nilai `{stream_table}` adalah runtime variable yang diganti nama tabel sumber, sehingga `public.customers` mendarat di `raw.customers`. Stream tanpa pengaturan tambahan cukup ditulis sebagai nama tabel diikuti titik dua. Replication file dijalankan dengan `sling run -r <berkas>.yaml`.

### Mode muat

Pilihan `mode` menentukan apakah hasilnya snapshot atau delta. Tabel berikut merangkum mode yang relevan menurut dokumentasi Sling.

| Mode | Perilaku pada target | Jenis batch |
| --- | --- | --- |
| `full-refresh` | Tabel target dibuang dan dibuat ulang dari seluruh data sumber. Ini mode bawaan. | Snapshot |
| `truncate` | Seperti `full-refresh`, tetapi tabel di-truncate, bukan dibuang, sehingga DDL dan GRANT tetap ada | Snapshot |
| `incremental` | Data baru digabung (upsert) atau ditambahkan (append) ke tabel target; tabel dibuat bila belum ada | Delta |
| `snapshot` | Seluruh data ditambahkan beserta kolom waktu muat, tanpa membuang salinan lama | Riwayat snapshot |
| `backfill` | Seperti `incremental`, tetapi untuk rentang `update_key` tertentu | Delta terbatas |

### Incremental: update_key dan primary_key

Mode `incremental` dikendalikan dua kunci, dan kombinasi keduanya menentukan hasil. `update_key` adalah kolom penanda perubahan atau watermark. Pada setiap eksekusi, Sling menghitung nilai maksimum `update_key` di tabel target, lalu hanya menarik baris sumber yang nilainya lebih besar. `primary_key` adalah identitas baris; bila diisi, baris yang datang dengan key yang sudah ada akan menimpa baris lama (upsert).

| `primary_key` | `update_key` | Strategi | Data yang ditarik |
| --- | --- | --- | --- |
| Ada | Ada | Upsert data baru | Hanya baris setelah watermark |
| Ada | Tidak ada | Upsert seluruh data | Seluruh tabel |
| Tidak ada | Ada | Append saja, tanpa update | Hanya baris setelah watermark |

Kedua syarat pada worksheet, yaitu hanya menarik baris baru atau berubah dan tidak menciptakan duplikat, hanya terpenuhi oleh baris pertama tabel. Pola umumnya adalah sebagai berikut; `update_key` dapat diletakkan di `defaults` karena semua tabel memakai `updated_at`, sedangkan `primary_key` ditulis per stream karena berbeda di setiap tabel. Primary key composite ditulis sebagai list.

```yaml
defaults:
  object: 'raw.{stream_table}'
  mode: incremental
  update_key: updated_at

streams:
  public.nama_tabel:
    primary_key: [kolom_a, kolom_b]
```

Pada eksekusi pertama, tabel target belum memiliki watermark, sehingga Sling menarik seluruh tabel. Bila tabel target sudah dibuat oleh `full-refresh`, eksekusi pertama langsung memakai `max(updated_at)` dari tabel itu. Log Sling menandai langkah ini dengan baris `getting checkpoint value (updated_at)`.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi dengan menjalankan pipeline. Keyakinan yang keliru adalah bahwa `update_key` saja sudah cukup untuk incremental yang benar. Yang benar, tanpa `primary_key` Sling hanya menambahkan baris. Pada uji coba, setelah status `order_id = 2` diubah di PostgreSQL, tabel target tanpa `primary_key` berisi 50.002 baris dengan dua baris untuk `order_id = 2`, yaitu `DELIVERED` dan `CANCELLED`. Dengan `primary_key: [order_id, order_date]`, tabel tetap 50.001 baris dan `order_id = 2` hanya berstatus `CANCELLED`.

## DuckDB CLI dan transformasi

DuckDB adalah database analitik kolumnar yang tersimpan dalam satu berkas, yaitu `/work/data/basdat_dwh.duckdb`. Perintah `duckdb "$DWH_DUCKDB_FILE"` membuka CLI interaktif, sedangkan opsi `-c` menjalankan satu perintah lalu keluar. Sintaks SQL DuckDB mirip PostgreSQL, tetapi perintah meta CLI-nya mengikuti gaya SQLite, misalnya `.tables`, `.read berkas.sql`, dan `.quit`.

| Perintah | Kegunaan |
| --- | --- |
| `.tables` atau `SHOW ALL TABLES;` | Menampilkan tabel di semua schema |
| `DESCRIBE raw.orders;` | Menampilkan kolom dan tipe tabel |
| `.read transform/praprak_transform.sql` | Menjalankan berkas SQL |
| `duckdb "$DWH_DUCKDB_FILE" -c ".read transform/praprak_transform.sql"` | Menjalankan berkas SQL tanpa masuk CLI |
| `.quit` atau Ctrl+D | Keluar dan melepas lock berkas |

Transformasi ELT ditulis sebagai `CREATE OR REPLACE TABLE ... AS SELECT`. Bentuk ini membuang tabel lama lalu membuat tabel baru dari hasil query, sehingga menjalankannya berulang kali selalu menghasilkan tabel yang sama. Sifat inilah yang diminta kolom Error Handling pada Spesifikasi Data Mapping. Untuk fact table, kolom deskriptif dari dimensi dibawa melalui `INNER JOIN` pada key yang sama, lalu kolom ditulis dengan alias tabel agar tidak ambigu.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi pada DuckDB 1.1.3. Keyakinan yang keliru adalah bahwa DuckDB CLI boleh tetap terbuka sambil menjalankan `sling run` di terminal lain. Yang benar, berkas DuckDB hanya dapat dibuka oleh satu proses penulis. Proses kedua gagal dengan `IO Error: Could not set lock on file ... Conflicting lock is held`. Keluar dari CLI dengan `.quit` sebelum menjalankan Sling atau `.read`, atau buka CLI dengan `duckdb -readonly` khusus untuk membaca.

## Peta langkah prapraktikum dan output acuan

Tabel berikut memetakan setiap screenshot dan jawaban pada Bagian I worksheet ke perintah dan output yang seharusnya muncul. Bila output berbeda, periksa dahulu apakah database sudah di-seed ulang atau apakah replikasi sudah dijalankan lebih dari yang diminta, karena setiap langkah bergantung pada keadaan langkah sebelumnya.

| Bagian | Perintah | Output acuan |
| --- | --- | --- |
| C.1 | `bash scripts/seed_oltp.sh` | Jumlah baris: `customers` 10.000, `products` 500, `orders` 50.000, `order_items` 100.000, `payments` 50.000 |
| Screenshot 4 | `\d+ orders` dan hitungan partisi | 14 partisi; `orders_2025_01` 4.246 baris, `orders_2025_12` 4.245 baris |
| Jawaban 1 | Alasan primary key | Kunci partisi wajib masuk unique constraint; lihat bagian di atas |
| Screenshot 5 | `sling conns list`, `sling conns test POSTGRES_OLTP` | Tiga koneksi; `success!` |
| Screenshot 6 | `sling run -r el/praprak_full.yaml` | `2 Successes`, `0 Failures`; `inserted 50000 rows into "raw"."orders"` |
| Screenshot 7 | `count(*)` pada `raw.customers` dan `raw.orders` | 10.000 dan 50.000 |
| Jawaban 2 | Snapshot atau delta | Snapshot |
| Screenshot 8 | `bash scripts/run_praprak_update.sh` | `UPDATE 1`, `UPDATE 1`, `INSERT 0 1`; `customer_id = 1` bertier `GOLD`; `order_id = 1` `REFUNDED`; `order_id = 50001` `PAID` |
| Screenshot 9 | `sling run -r el/praprak_inc.yaml` dua kali | Eksekusi pertama: `inserted 2 rows into "raw"."orders"`. Eksekusi kedua: `no data or records found in stream` dan `inserted 0 rows` |
| Screenshot 10 | Query bukti di DuckDB | `raw.customers` 10.000 baris, `customer_id = 1` `GOLD`; `raw.orders` 50.001 baris, 0 duplikat, `order_id = 1` `REFUNDED` |
| Screenshot 11 | `.read transform/praprak_transform.sql` | Tanpa error; `mart.fct_orders_mini` berisi 50.001 baris |
| Screenshot 12 | Top 5 provinsi | Jawa Barat 5.001, lalu empat provinsi dengan 5.000 |

Hasil Screenshot 12 memerlukan perhatian khusus. Data seed membagi pelanggan rata ke sepuluh provinsi, sehingga setiap provinsi memiliki tepat 5.000 pesanan. Pesanan baru `50001` milik `customer_id = 1`, dan pelanggan ini berada di Jawa Barat, sehingga Jawa Barat naik menjadi 5.001. Sembilan provinsi lain seri pada 5.000, sehingga empat provinsi berikutnya ditentukan oleh aturan pengurutan kedua. Tambahkan `province` sebagai kunci urut kedua agar hasilnya deterministik; dengan urutan alfabet, keempatnya adalah Bali, DI Yogyakarta, DKI Jakarta, dan Jawa Tengah.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi dengan menjalankan pipeline. Keyakinan yang keliru adalah bahwa Jawa Barat bernilai 5.001 karena ada data ganda. Yang benar, nilai itu berasal dari satu pesanan baru yang masuk lewat incremental load. Bila hasilnya justru 5.002 atau `raw.orders` berisi lebih dari 50.001 baris, maka `primary_key` belum diisi atau replikasi `full-refresh` dan incremental tercampur dengan cara yang salah.

## Persiapan menuju Bagian II

Isi Bagian II baru dibagikan saat praktikum, sehingga bagian ini hanya berupa dugaan yang disimpulkan dari isi starter kit, bukan informasi resmi. Starter kit sudah memuat tiga tabel yang belum dipakai pada Bagian I, yaitu `products`, `order_items`, dan `payments`. Skrip seed juga diberi nama `Day 1`, dan partisi `orders_2026_01` serta `orders_default` sengaja dibuat kosong. Karena itu, kemungkinan besar Bagian II meminta perluasan pola yang sama: memuat data hari berikutnya, menambah stream incremental untuk tabel lain, lalu membangun star schema yang lebih lengkap.

Pola Bagian I dapat dipakai ulang untuk tabel-tabel itu. Untuk `order_items`, primary key-nya juga composite karena tabelnya terpartisi, yaitu `[order_item_id, order_date]`, sedangkan `products` dan `payments` cukup memakai `[product_id]` dan `[payment_id]`. Fact table pada tingkat item biasanya menggabungkan `raw.order_items` dengan `raw.orders` pada pasangan `order_id` dan `order_date`, lalu menghitung ukuran seperti `quantity * unit_price_at_order - discount_amount`. Contoh lengkap yang sudah diuji ada pada Latihan Pipeline ELT dengan Sling dan DuckDB di Peta Soal.

Beberapa kebiasaan kecil juga mengurangi kesalahan pada hari praktikum. Simpan setiap query bukti dalam berkas SQL agar dapat dijalankan ulang, karena worksheet meminta output dan setiap replikasi mengubah keadaan data. Bila keadaan data sudah kacau, ulangi dari awal dengan `bash scripts/seed_oltp.sh`, lalu hapus `data/basdat_dwh.duckdb` sebelum `full-refresh`, agar watermark lama tidak terbawa.

Soal terkait: Latihan Pipeline ELT dengan Sling dan DuckDB di Peta Soal.
