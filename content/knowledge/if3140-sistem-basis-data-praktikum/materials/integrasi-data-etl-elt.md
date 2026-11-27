---
title: Integrasi Data, ETL, dan ELT
---

## Gambaran besar

Sebuah organisasi jarang menyimpan seluruh datanya di satu tempat. Data transaksi berada di database operasional, data pelanggan dapat berada di aplikasi lain, dan laporan bisnis memerlukan gabungan keduanya. **Data Integration and Interoperability** (DII) adalah kumpulan proses yang memindahkan dan menyatukan data di dalam maupun antar-data store, aplikasi, dan organisasi. Karena itu, DII menjadi dasar bagi migrasi data, berbagi data antaraplikasi, dan distribusi data ke beberapa pusat data.

Peran DII paling terasa pada data warehouse dan business intelligence. Kedua bidang itu mengambil data dari banyak sistem sumber, mengubah bentuknya, lalu mengumpulkannya ke satu pusat data yang konsisten. Praktikum 5 meniru keadaan ini dalam skala kecil: database transaksional PostgreSQL menjadi sistem sumber, sedangkan DuckDB menjadi data warehouse.

## OLTP, OLAP, dan alasan memisahkan beban

Alasan memindahkan data ke warehouse berasal dari perbedaan dua jenis beban kerja. **OLTP** (online transaction processing) melayani banyak transaksi kecil, seperti membuat pesanan atau mengubah status pembayaran, sehingga skemanya dinormalisasi (biasanya 3NF) agar penulisan cepat dan bebas anomali. Sebaliknya, **OLAP** (online analytical processing) menjalankan sedikit query besar yang membaca jutaan baris untuk agregasi, misalnya total pesanan per provinsi per bulan.

Kedua beban ini saling mengganggu bila dijalankan pada database yang sama. Query laporan yang memindai seluruh tabel `orders` bersaing dengan transaksi pelanggan untuk CPU, I/O, dan lock, sehingga transaksi melambat. Skenario worksheet Praktikum 5 menggambarkan masalah ini secara langsung, lalu menyelesaikannya dengan memisahkan beban analitik ke DuckDB.

> [!example] Contoh
> Adaptasi dari worksheet Praktikum 5. Perusahaan retail XYZ menyimpan transaksi harian di PostgreSQL. Tim Bisnis menjalankan query laporan langsung ke database produksi, sehingga transaksi pelanggan ikut melambat. Solusinya adalah pipeline yang menyalin data ke DuckDB, lalu tim Bisnis menjalankan query laporan di sana.

## Replication dan partitioning

Sebelum membahas pipeline, perlu dibedakan dua cara menyebar data ke beberapa mesin. **Replication** menyimpan salinan data yang sama di beberapa node. Salinan itu mendekatkan data ke pengguna, menjaga sistem tetap berjalan bila satu node gagal, dan menambah kapasitas pembacaan. Kesulitan replication bukan pada penyalinan pertama, melainkan pada sinkronisasi perubahan setelahnya.

Sebaliknya, **partitioning** memecah satu basis data besar menjadi bagian-bagian yang lebih kecil, lalu setiap bagian dapat ditempatkan di node berbeda; istilah lainnya sharding. Praktikum 5 memakai partitioning dalam satu server: tabel `orders` dan `order_items` dipecah per bulan berdasarkan `order_date`. Pipeline ELT sendiri merupakan bentuk penyalinan data, sehingga masalah sinkronisasi perubahan pada replication muncul kembali pada tahap incremental load.

## Tiga tahap ETL

**ETL** (Extract, Transform, Load) adalah langkah dasar untuk memindahkan data antaraplikasi dan antarorganisasi. Proses ini dapat berjalan berkala (batch) atau saat terjadi peristiwa (event-driven).

1. **Extract** memilih data yang dibutuhkan, menariknya dari sumber, lalu menaruhnya di area staging, baik di disk maupun di memori. Bila sumbernya sistem operasional, ekstraksi harus memakai sumber daya sesedikit mungkin, misalnya dijalankan di luar jam sibuk. Tantangan utamanya adalah menggabungkan sumber dengan format berbeda, seperti database relasional, flat file, NoSQL, XML, dan JSON.
2. **Transform** membuat data cocok dengan struktur target. Fungsi pentingnya adalah data cleansing, yaitu hanya meloloskan data yang layak. Jenis transformasi pada slide adalah perubahan format, perubahan struktur (misalnya dari denormalized ke normalized), konversi semantik, de-duping (membuang baris ganda), dan pengurutan ulang.
3. **Load** menyimpan hasil transformasi di sistem target. Hasil itu dapat langsung siap dipakai atau masih perlu diproses lagi untuk digabungkan dengan data lain.

## Tantangan desain ETL

Tahapan ETL tampak sederhana, tetapi slide menyebut enam tantangan yang menentukan keberhasilannya. Tantangan pertama adalah **variasi data**: rentang nilai dan kualitas data di sistem operasional sering melampaui dugaan perancang. Oleh karena itu, **data profiling** pada sumber perlu dilakukan sejak awal agar kondisi data yang harus ditangani aturan transformasi dapat dikenali. Langkah eksplorasi source datastore pada worksheet adalah contoh kecil dari data profiling.

Tantangan kedua adalah **keunikan key**. Pelanggan yang sama dapat dikenali dengan nomor identitas di satu sumber, nomor telepon di sumber lain, dan surrogate key di sumber ketiga, padahal target hanya boleh memiliki satu dimensi pelanggan. Tantangan ini muncul juga di praktikum: identitas baris `orders` bukan `order_id` saja, melainkan pasangan `(order_id, order_date)`.

Tantangan ketiga adalah **performa**. Tahap load biasanya paling lambat karena target harus mengurus konkurensi, integritas, dan indeks. Cara mempercepatnya antara lain mematikan pemeriksaan integritas dan trigger selama load, menghapus indeks lalu membuatnya ulang, membuat ID di lapisan ETL, menjaga ukuran partisi seimbang, dan memakai bulk load paralel. Selain itu, ketergantungan antar-job, misalnya job B yang baru boleh mulai setelah job A selesai, juga memperlambat proses.

Tantangan keempat adalah **parallel computing**, yang dibagi menjadi tiga jenis. Paralelisme data memecah satu berkas besar menjadi beberapa berkas kecil. Paralelisme pipeline menjalankan beberapa komponen pada aliran data yang sama secara bersamaan. Paralelisme komponen menjalankan beberapa proses pada aliran data berbeda dalam job yang sama.

Tantangan kelima adalah **failure recovery**. Proses ETL besar dipecah menjadi potongan kecil; setiap baris diberi `row_id` dan setiap potongan diberi `run_id`, sehingga potongan yang gagal dapat di-rollback dan dijalankan ulang. Praktik lainnya adalah checkpoint, yaitu menulis semua hasil ke disk, membersihkan berkas sementara, dan mencatat status setiap kali satu fase selesai. Gagasan menjalankan ulang tanpa merusak data inilah yang di praktikum disebut **idempotency**.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa pipeline yang berhasil sekali pasti aman dijalankan ulang. Yang benar, pipeline yang hanya menambahkan baris (append) akan menggandakan data setiap kali diulang. Pipeline baru aman diulang bila hasil eksekusi kedua sama dengan hasil eksekusi pertama, misalnya karena memakai upsert berdasarkan primary key atau `CREATE OR REPLACE TABLE`.

## ELT: transformasi setelah load

Urutan ETL dapat dibalik bila sistem target memiliki kemampuan transformasi yang lebih besar daripada sumber atau aplikasi perantara. Pada **ELT** (Extract, Load, Transform), data dimuat lebih dahulu ke target dalam bentuk mentah, lalu transformasi dijalankan di dalam target. Keuntungannya, data mentah tersimpan di target dan dapat dipakai ulang oleh proses lain tanpa menarik ulang dari sumber.

Praktikum 5 memakai pola ini secara utuh. Sling CLI mengerjakan bagian Extract dan Load dengan menyalin tabel PostgreSQL apa adanya ke schema `raw` di DuckDB. Setelah itu, SQL yang dijalankan di DuckDB mengerjakan bagian Transform dengan membentuk star schema di schema `mart`. Jadi, PostgreSQL produksi hanya dibebani pembacaan, sedangkan join dan agregasi yang berat dikerjakan DuckDB.

![Alur ELT dari PostgreSQL OLTP ke DuckDB](diagrams/elt-pipeline-praktikum5.svg)

| Aspek | ETL | ELT |
| --- | --- | --- |
| Tempat transformasi | Lapisan perantara sebelum target | Di dalam sistem target |
| Isi target | Hanya data yang sudah ditransformasi | Data mentah (`raw`) dan hasil transformasi (`mart`) |
| Cocok bila | Target lemah atau data harus dibersihkan sebelum masuk | Target kuat, misalnya warehouse kolumnar seperti DuckDB |
| Perubahan aturan transformasi | Perlu menarik ulang dari sumber | Cukup menjalankan ulang SQL pada data `raw` |

## Data mapping

Transformasi tidak boleh ditulis berdasarkan dugaan, sehingga diperlukan **mapping**. Mapping adalah proses menyusun matriks pemetaan dari struktur sumber ke struktur target sekaligus hasil proses itu. Isinya mencakup sumber yang diekstrak, aturan pemilihan data, target yang dimuat, aturan mengenali baris target yang perlu di-update, serta aturan transformasi atau perhitungan.

Worksheet Praktikum 5 memberikan mapping dalam bentuk tabel Spesifikasi Data Mapping. Tabel itu menyebut nama paket ELT, tabel target, tabel sumber, frekuensi load, tipe target, deskripsi mapping berupa klausa `FROM` dan `JOIN`, serta penanganan error. Karena itu, tugas transformasi pada praktikum adalah menerjemahkan setiap baris spesifikasi menjadi SQL, bukan merancang ulang skemanya.

> [!example] Contoh
> Dari worksheet Praktikum 5, diverifikasi dengan menjalankan pipeline. Spesifikasi menyatakan target `mart.fct_orders_mini`, sumber `raw.orders` dan `mart.dim_customer`, mapping `INNER JOIN` pada `customer_id`, dan penanganan error berupa eksekusi ulang yang idempotent dengan `CREATE OR REPLACE TABLE`. Terjemahan SQL-nya adalah satu `CREATE OR REPLACE TABLE mart.fct_orders_mini AS SELECT ...` yang memuat delapan kolom minimal dari spesifikasi.

## Star schema sebagai bentuk target

Bentuk target pada praktikum adalah **star schema**. Skema ini terdiri atas satu **fact table** di tengah dan beberapa **dimension table** di sekelilingnya. Fact table menyimpan peristiwa yang dapat diukur, misalnya satu pesanan beserta ongkos kirimnya, sedangkan dimension table menyimpan konteks deskriptif, misalnya provinsi dan tier pelanggan.

Berbeda dengan skema 3NF, star schema sengaja menyalin atribut deskriptif agar query analitik memerlukan sedikit join. Pada praktikum, `mart.fct_orders_mini` bahkan sudah membawa kolom `province` dan `tier` dari `mart.dim_customer`, sehingga query top 5 provinsi cukup memakai satu tabel dan `GROUP BY`. Bentuk ini menukar ruang penyimpanan dengan kecepatan baca, dan pertukaran itu sesuai untuk OLAP.

Soal terkait: Latihan Integrasi Data, ETL, dan ELT di Peta Soal.
