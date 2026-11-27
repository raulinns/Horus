---
title: Database Performance Tuning
---

Bundel UTS 2017 no. 1 (PDF 3–4), UTS 2020 no. 2d (PDF 9); Google Docs: Pengantar no. 7–16 dan kasus SUPPLIER.

## Hubungkan setiap tuning dengan workload.

Mulailah dengan pekerjaan yang paling sering dilakukan dan bottleneck yang menghambatnya. Jika hanya sebagian baris sering diakses, pertimbangkan horizontal splitting; jika hanya sebagian kolom diperlukan, pertimbangkan vertical splitting. Indeks, denormalisasi, dan materialized view dapat mengurangi pencarian atau perhitungan berulang, tetapi usulan Anda harus menjelaskan tambahan ruang dan maintenance yang menyertainya.

## Workload dan Bottleneck

Sebuah perubahan hanya dapat disebut tuning yang berguna jika memperbaiki pekerjaan yang memang sering dilakukan sistem. Karena itu, mulailah dari **workload**: jenis query dan update, frekuensinya, ukuran data, atribut yang diakses, selectivity, serta target layanan. Setelah itu, cari sumber daya atau proses yang paling membatasi keseluruhan, yaitu bottleneck. Perbaiki penyebabnya dan ukur ulang, karena mempercepat satu bagian dapat membuat bagian lain menjadi pembatas berikutnya.

Latency/response time adalah lama satu request; throughput adalah jumlah pekerjaan selesai per satuan waktu. Meningkatkan concurrency bisa menaikkan throughput sampai contention/antrean membuat latency memburuk. Jangan memilih indeks/hardware sebelum mengetahui operasi dominan.

### Contoh dan Maknanya

Query laporan 10 detik tetapi hanya sekali per bulan belum tentu prioritas dibanding query checkout 0,5 detik yang dipanggil ribuan kali per menit. Jika checkout menunggu lock, menambah RAM belum tentu menyelesaikannya.**Jebakan:** Tujuan tuning ialah meningkatkan throughput dan menurunkan contention/response time sesuai target, bukan sekadar memperpendek satu query.

Sumber: 02 slide 5–12; 05 slide 4–6. Soal terkait: Jawaban Tuning Berbasis Workload.

## Level Tuning

Masalah performa dapat diperbaiki pada beberapa tingkat, dan tingkat yang dipilih harus sesuai dengan penyebabnya. Perubahan desain atau aplikasi dapat mengurangi pekerjaan yang perlu dilakukan, pengaturan DBMS dapat memperbaiki penggunaan sumber daya, dan hardware dapat menambah kapasitas sumber daya yang terbatas. Untuk belajar secara Pareto, pahami hubungan ini lebih dahulu: sebuah tindakan tuning harus menjelaskan pekerjaan atau hambatan apa yang dikuranginya. Tabel berikut membantu membandingkan ruang keputusan pada setiap tingkat.

| Level | Keputusan | Mengapa Dapat Membantu |
| --- | --- | --- |
| Desain dan aplikasi | Schema, indeks, view, query, transaksi | Mengurangi data/pekerjaan dan durasi konflik |
| Parameter DBMS | Buffer, memory operator, parameter pemeliharaan | Mengurangi baca ulang atau spill |
| Hardware | RAM, disk/SSD, CPU | Menambah kapasitas sumber daya yang terbatas |

Pilih tindakan yang menyasar bottleneck dan ukur efeknya pada seluruh workload. Menambah sumber daya tidak memperbaiki query yang salah secara semantik. Sebaliknya, schema optimal tetap bisa dibatasi hardware pada beban tinggi.

### Contoh dan Maknanya

Jika filter sangat selektif tetapi plan terus memindai seluruh tabel, periksa formulasi query dan ketersediaan indeks. Jika banyak page yang sering dipakai justru terus terbuang dari buffer, kapasitas RAM layak dievaluasi. Jika CPU penuh untuk agregasi berulang, periksa plan dan kemungkinan precomputation. Ketiga keadaan ini menunjukkan bahwa tindakan tuning dipilih setelah penyebabnya diketahui; gejala lambat saja belum menentukan komponen mana yang harus diubah.**Jebakan:** Membuat indeks termasuk higher-level design tuning; mengubah buffer parameter dan mengganti CPU berada di level berbeda.

Sumber: 02 slide 8,13–27. Soal terkait: Jawaban Tuning Berbasis Workload.

## Hardware dan Buffering

Buffer membuat blok yang pernah dibaca tetap tersedia di RAM, sehingga akses berikutnya tidak selalu harus kembali ke disk. Menambah RAM karena itu dapat membantu workload yang memakai ulang blok yang sama. Namun keputusan hardware juga mempunyai sisi ekonomi: menyimpan blok di RAM memerlukan biaya, sementara membacanya berulang memerlukan kapasitas I/O. **Buffering yang menguntungkan** terjadi ketika biaya mempertahankan blok lebih masuk akal daripada menyediakan kemampuan disk untuk melayani frekuensi akses tersebut.

Slide memakai biaya disk per blok = $\text{harga disk}/(\text{akses per detik} \times \text{interval akses } m)$, dibanding biaya RAM per blok = harga per MB / blok per MB. Ambang **m** adalah titik keduanya sama. Semakin sering blok dipakai (m kecil), makin masuk akal mempertahankannya.

**Five-minute rule** berasal dari contoh 1987 dengan break-even 400 detik. **One-minute rule** adalah contoh sequential access 1 MB. Slide juga menyatakan ambang random access kemudian berubah menjadi sekitar 1,5 jam pada 2007 dan 4 jam pada 2017: nama aturan bukan konstanta alam atau rekomendasi hardware masa kini.

### Contoh dan Maknanya

Pada contoh historis slide, mempertahankan satu blok di RAM berbiaya $5. Jika blok diakses setiap 2 detik, menyediakan bagian kapasitas disk untuk frekuensi tersebut diperkirakan berbiaya $1.000 per blok. Dengan asumsi harga itu, menyimpan blok di buffer lebih masuk akal secara ekonomi. Namun, blok yang sangat jarang dibaca mungkin tidak layak memakai ruang RAM yang dapat dimanfaatkan blok lain. Yang dipelajari adalah cara membandingkan biaya, sementara angka ambangnya mengikuti hardware dan harga.**Jebakan:** 400 detik bukan aturan universal untuk 2026. Bedakan soal yang meminta prinsip dengan soal yang secara eksplisit memberi angka historis.

Sumber: 02 slide 27–31. Soal terkait: Five-Minute Rule.

## RAID 0, 1, 5, dan 10

RAID menggabungkan beberapa disk untuk memperoleh paralelisme, ketahanan kegagalan, atau keduanya. **Striping** membagi blok antardisk agar pekerjaan dapat berjalan paralel, mirroring menyimpan salinan, dan parity menyimpan informasi untuk merekonstruksi data ketika disk gagal. Setiap mekanisme mempunyai konsekuensi terhadap kapasitas terpakai dan pekerjaan write. Karena itu, memilih RAID perlu dimulai dari kebutuhan workload dan toleransi kegagalan. Perbandingan berikut memakai N disk identik yang masing-masing berkapasitas S.

| RAID | Data Efektif | Failure dan Trade-off |
| --- | --- | --- |
| 0: stripe | $N \times S$ | Tidak tahan kegagalan satu disk; kapasitas dan paralelisme tinggi |
| 1: mirror pasangan | $N \times S/2$ | Tahan satu disk per pasangan; write dua salinan |
| 5: distributed parity | $(N-1) \times S$ | Tahan satu disk; small random write membayar parity |
| 10: stripe atas mirror | $N \times S/2$ | Minimal 4 disk; beberapa failure aman hanya jika tidak menghabiskan satu pasangan |

Model slide untuk small write: RAID 1 memerlukan r+2w I/O, RAID 5 r+4w karena read data/parity lama dan write data/parity baru. Full-stripe write/caching dapat berbeda. RAID 5 hemat kapasitas, tetapi belum tentu hemat jumlah disk untuk mencapai target IOPS write.

Striping membagi blok, mirror menyalin, parity merekonstruksi. RAID 5 memakai tiga disk pada ilustrasi; RAID 10 memakai empat. 02 slide 32–37

### Contoh dan Maknanya

Pada model slide, misalkan ada 100 operasi read dan 50 operasi write. RAID 1 memerlukan 200 I/O fisik, sedangkan RAID 5 memerlukan 300 karena small write melibatkan pekerjaan parity. Perbedaan ini menjelaskan mengapa workload dengan banyak write dapat lebih sesuai memakai mirroring walaupun kapasitas efektifnya lebih kecil. Hasil tersebut mengikuti asumsi model operasi pada slide dan tidak langsung menjadi prediksi waktu pada semua perangkat.**Jebakan:** RAID bukan backup: penghapusan salah dapat diterapkan ke seluruh redundancy. RAID 10 tidak menjamin aman untuk sembarang dua disk gagal.

Sumber: 02 slide 32–37. Soal terkait: RAID 5 atau RAID 10?.

## Simulation dan Benchmark

Mengganti hardware pada sistem produksi hanya untuk mencoba sebuah dugaan dapat mahal. **Simulation** memakai model, misalnya model antrean, untuk memperkirakan service time, bottleneck, dan pengaruh perubahan sebelum eksperimen nyata dilakukan. Model membantu menyaring pilihan, tetapi hasilnya bergantung pada asumsi yang dipakai. Cache, contention, dan distribusi data yang disederhanakan dapat membuat hasil berbeda dari sistem sesungguhnya. Karena itu, perkiraan model perlu dibandingkan dengan pengukuran atau benchmark yang mewakili pekerjaan nyata.

Benchmark adalah workload terdefinisi untuk membandingkan throughput, response time, dan price/performance. **OLTP** banyak transaksi pendek/update; **OLAP** lebih banyak scan/agregasi analitik. Slide membahas TPC-A/B (historis), TPC-C (inventory OLTP), TPC-D dan turunannya TPC-H/R (decision support), serta TPC-W (web bookstore historis).

Dalam presentasi slide, H bersifat ad hoc dengan pembatasan materialized view/index, R reporting lebih bebas. Power test menjalankan stream sequential, throughput test beberapa stream konkuren; composite menggabungkan keduanya. Perlakukan daftar ini sebagai konteks slide, bukan daftar status standar terkini.

### Contoh dan Maknanya

Misalkan dua jenis transaksi mempunyai throughput 10 dan 100 transaksi per detik, lalu kita mengerjakan satu transaksi dari masing-masing jenis. Waktunya adalah 1/10 detik ditambah 1/100 detik, sehingga throughput gabungannya menjadi 2/(1/10+1/100), yaitu sekitar 18,18 transaksi per detik. Rata-rata aritmetika 55 tidak menggambarkan waktu pengerjaan tersebut. Perhitungan ini mengasumsikan service time aditif tanpa interference; workload konkuren perlu diukur tersendiri.**Jebakan:** Angka benchmark hanya bermakna bersama workload, ukuran database, response-time constraint dan biaya; hasil OLTP tidak otomatis memprediksi OLAP.

Sumber: 02 slide 38–46. Soal terkait: Five-Minute Rule.

## Horizontal Splitting

Jika sebagian kecil baris jauh lebih sering diakses daripada sisanya, query dapat terbebani oleh kumpulan data yang sebenarnya jarang diperlukan. **Horizontal splitting** membagi baris berdasarkan predicate, sambil mempertahankan struktur kolom secara logis. Data aktif, misalnya, dapat dipisahkan dari data historis agar akses yang dominan berfokus pada bagian lebih kecil. Manfaatnya berasal dari berkurangnya baris atau page yang perlu disentuh; pembagian hanya berguna jika predicate workload memang sesuai dengan batas partisinya.

Agar dapat direkonstruksi, pastikan semua baris tercakup dan partisi tidak tumpang tindih jika memakai UNION ALL. Ketika status berubah, baris mungkin harus dipindahkan dalam satu transaksi. Aplikasi dapat memakai view sebagai antarmuka agar perubahan penyimpanan tersembunyi.

### Contoh dan Maknanya

Pada kasus SUPPLY dalam latihan, hanya sekitar 20–30 ribu dari 1.500.000 pesanan yang masih pending, tetapi kelompok itu mencakup 80% akses. Memisahkan pending dari received membuat pekerjaan harian berfokus pada bagian yang lebih kecil. Ketika pesanan diterima, sistem memasukkannya ke received dan menghapusnya dari pending dalam satu transaksi atomik. Query yang memerlukan seluruh riwayat tetap dapat menggabungkan kedua bagian, sehingga pembagian fisik tidak menghilangkan kebutuhan melihat data lengkap.**Jebakan:** Pemisahan manual tanpa atomicity dapat membuat satu pesanan hilang atau muncul dua kali. Partial index pada pending bisa menjadi alternatif, tetapi sintaksnya bergantung DBMS.

Sumber: 05 slide 8–11. Soal terkait: Jawaban Tuning Berbasis Workload.

## Vertical Splitting

Sebuah tabel dapat mempunyai banyak kolom walaupun query sehari-hari hanya membaca beberapa di antaranya. **Vertical splitting** memisahkan kelompok atribut ke relasi yang lebih ramping, dengan key penghubung agar informasi lengkap tetap dapat direkonstruksi. Karena setiap record yang sering dipakai menjadi lebih kecil, lebih banyak record dapat masuk ke satu page dan buffer. Keuntungan ini harus dibandingkan dengan kebutuhan join tambahan ketika aplikasi justru meminta atribut dari kedua bagian sekaligus.

Rekonstruksi memakai join pada key yang unik. Hubungan satu-ke-satu perlu dijaga; insert/delete harus menjaga kedua bagian jika setiap entitas wajib ada lengkap. Query yang membutuhkan seluruh atribut justru mendapat tambahan join.

Vertical splitting mengurangi lebar record panas, sambil mempertahankan key untuk rekonstruksi. Kasus memakai skema latihan. 05 slide 12–13; latihan Schema Tuning

### Contoh dan Maknanya

Misalkan aktivitas harian hanya membutuhkan SID, SNAME, dan BALANCE, sedangkan alamat, kota, serta rating dibutuhkan laporan bulanan. Kita dapat membuat SUPPLIER_MAIN(SID,SNAME,BALANCE) dan SUPPLIER_DETAIL(SID,ADDRESS,CITY,RATING). SID menjadi primary key pada keduanya dan foreign key dari detail ke main. Update BALANCE kini mengakses record yang lebih ramping, sedangkan laporan lengkap melakukan join melalui SID. Desain ini menukar penghematan akses harian dengan pekerjaan rekonstruksi saat detail diperlukan.**Jebakan:** Memisahkan kolom tanpa key bersama dapat menghilangkan kemampuan menyatukan record dengan benar.

Sumber: 05 slide 12–13. Soal terkait: Jawaban Tuning Berbasis Workload.

## Denormalisasi

Normalisasi membantu menjaga data tanpa redundansi yang tidak perlu, tetapi beberapa workload mengulang join atau perhitungan yang sama berkali-kali. **Denormalisasi** sengaja menambahkan redundansi untuk mengurangi pekerjaan berulang tersebut. Bentuknya dapat berupa penyalinan kolom, penyimpanan nilai turunan, penggabungan tabel, atau duplikasi tabel untuk akses berbeda. Harga percepatan read adalah tambahan ruang dan tanggung jawab menyinkronkan write. Jadi, jawaban tuning harus menjelaskan manfaat query sekaligus cara menjaga konsistensi salinan.

Setiap proposal harus menyebut fakta asal, salinan/turunan, event yang mengubahnya, dan mekanisme sinkronisasi. Trigger, prosedur/transaksi aplikasi, atau refresh dapat dipakai sesuai desain. Semakin sering data asal berubah, semakin besar biaya dan risiko stale data.

### Contoh dan Maknanya

Jika 90% akses produk membutuhkan nama kategori yang jarang berubah, simpan CNAME bersama produk. Mengganti CNAME kategori harus memperbarui seluruh produk terkait secara konsisten, atau pembaca dapat melihat dua nama untuk kategori sama.**Jebakan:** Menambah indeks bukan denormalisasi. Memilih normal form lebih rendah tanpa menunjukkan manfaat workload bukan jawaban tuning yang lengkap.

Sumber: 05 slide 14–21. Soal terkait: Jawaban Tuning Berbasis Workload.

## Materialized View

Jika query yang mahal sering diulang, DBMS dapat menyimpan hasilnya agar tidak perlu menghitung dari awal setiap kali. Inilah gagasan **materialized view atau MV**. View biasa hanya menyimpan definisi query, sedangkan MV menyimpan hasil data sehingga membutuhkan ruang dan pemeliharaan. Ketika tabel asal berubah, hasil tersimpan perlu diperbarui melalui refresh penuh atau incremental. Keputusan pentingnya adalah seberapa segar hasil harus tersedia, karena menunda refresh berarti menerima kemungkinan hasil yang belum mengikuti perubahan terbaru.

Untuk SUM/COUNT, delta insert/delete dapat menambah/mengurangi aggregate. AVG memerlukan sum dan count, bukan merata-ratakan rata-rata secara langsung. SUM=0 tidak berarti group kosong: count diperlukan. Menghapus nilai MIN/MAX dapat memerlukan pencarian ulang group.

### Contoh dan Maknanya

SQL-- Bentuk SQL ilustratif; dukungan MV bergantung DBMS CREATE MATERIALIZED VIEW Outstanding AS SELECT SID, SUM(QUANTITY * PRICE) AS total FROM SUPPLY WHERE RECEIVEDATE IS NULL GROUP BY SID;**Lihat Teks dan LaTeX**

```
-- Bentuk SQL ilustratif; dukungan MV bergantung DBMS
CREATE MATERIALIZED VIEW Outstanding AS
SELECT SID, SUM(QUANTITY * PRICE) AS total
FROM SUPPLY
WHERE RECEIVEDATE IS NULL
GROUP BY SID;
```

```

```

Contoh ini mengasumsikan PRICE merupakan harga satuan, sehingga kontribusi pesanan adalah QUANTITY dikalikan PRICE. Pesanan pending yang baru menambah total, sedangkan pesanan yang diterima mengurangi total. Perubahan SID dapat memindahkan kontribusi antar-group, dan perubahan quantity atau price mengubah nilainya. Jika PRICE sudah merupakan total satu baris pesanan, ekspresi agregat harus disesuaikan menjadi SUM(PRICE).

**Jebakan:** MV tidak otomatis selalu mutakhir. CREATE VIEW biasa tidak menjanjikan hasil tersimpan.

Sumber: 05 slide 22–23; 07 slide 59–69. Soal terkait: Jawaban Tuning Berbasis Workload.

## Pemilihan dan Pemeliharaan Indeks

Pemilihan indeks dimulai dengan membaca cara query mencari data. Equality dapat memakai B+-tree atau hash, sedangkan rentang dan ordering membutuhkan struktur terurut seperti B+-tree. Bitmap dapat membantu kombinasi filter analitik pada atribut berkardinalitas rendah. Setelah jenis akses dipahami, pertimbangkan apakah record perlu berdekatan secara fisik dan apakah beberapa kolom perlu digabung dalam indeks komposit. **Indeks yang baik mengikuti workload**; jumlah indeks yang banyak saja tidak membuktikan bahwa desain lebih efisien.

Tabel kecil atau query yang mengambil hampir semua record sering cukup scan. Update-heavy workload membayar maintenance setiap indeks. Kolom sering berubah tetapi jarang dicari adalah kandidat buruk. Hapus indeks redundant hanya setelah mengecek constraint dan query lain; statistik perlu dipelihara agar optimizer mengetahui distribusi. Rebuild bukan ritual otomatis tanpa bukti fragmentasi/manfaat.

Foreign key sering menjadi kandidat indeks karena dipakai untuk join atau menemukan child; ORDER BY/GROUP BY dan MIN/MAX juga dapat memanfaatkan ordering jika plan sesuai. Banyak NULL atau update tinggi merupakan peringatan dalam slide, bukan larangan mutlak: dukungan NULL/index berbeda per engine. Tuning wizard/advisor dapat menyarankan indeks/statistik dari workload yang direkam, tetapi rekomendasi tetap perlu diuji dan harus diberi workload representatif. Saran slide “rebuild often” diperlakukan sebagai tindakan pemeliharaan yang perlu bukti manfaat, bukan kewajiban pada setiap DBMS.

### Contoh dan Maknanya

Jika pengguna sering mencari supplier berdasarkan nama, secondary B+-tree pada SNAME menjadi kandidat yang sesuai. Jika query meminta pending order milik satu supplier dalam rentang tanggal, indeks (SID,ORDERDATE) menyediakan urutan yang relevan. Namun, agregasi seluruh pending berdasarkan tanggal mempunyai pola berbeda dan dapat lebih terbantu oleh MV yang sesuai. Indeks yang baik untuk kombinasi supplier dan tanggal belum otomatis menjadi pilihan terbaik untuk pencarian tanggal saja.**Jebakan:** Jawaban “buat indeks semua kolom” mengabaikan ruang dan write overhead. Sebut tabel, key berurutan, jenis, workload, dan trade-off.

Sumber: 05 slide 24–36. Soal terkait: Jawaban Tuning Berbasis Workload.

## Transaction Tuning

Performa transaksi dipengaruhi oleh lamanya ia menahan sumber daya bersama. Transaksi panjang dapat memperpanjang kepemilikan lock, sedangkan update besar memperbesar log, lock table, dan pekerjaan rollback. **Transaction tuning** berusaha mengurangi pekerjaan di dalam transaksi, memakai operasi set-oriented jika sesuai, atau membagi pekerjaan menjadi minibatch. Pembagian tersebut hanya sah jika aturan bisnis mengizinkannya, karena beberapa commit terpisah mengubah batas atomicity yang semula melindungi seluruh pekerjaan.

Memecah satu transaksi atomik menjadi beberapa commit mengubah jaminan: batch awal dapat menetap saat batch berikut gagal. Perlu resume/retry idempotent atau proses kompensasi untuk mempertahankan tujuan bisnis. Slide juga menyebut multiversion dan tingkat konsistensi lebih lemah untuk query panjang; detail protokol di luar lock-based tidak menjadi latihan inti di sini.

### Contoh dan Maknanya

Memperbarui label arsip 1 juta baris dapat dibagi 10.000 per batch bila aplikasi menyimpan checkpoint. Memotong “kurangi stok + buat pesanan” menjadi dua commit berisiko stok berkurang tanpa pesanan.**Jebakan:** Minibatch bukan cara mempertahankan atomicity global secara otomatis.

Sumber: 02 slide 24–25. Soal terkait: Jawaban Tuning Berbasis Workload.

## Tabel Perbandingan Performance Tuning

Performance tuning dimulai dari workload dan bottleneck, kemudian memilih perubahan yang menyasar penyebabnya. Jika transaksi tertahan karena lock, penambahan RAM belum tentu menyelesaikan masalah. Jika query membawa terlalu banyak data, memperbaiki skema atau plan dapat mengurangi pekerjaan sebelum hardware ditambah. Tabel berikut membantu menghubungkan gejala, tindakan, manfaat, dan konsekuensinya.

### Inti Pareto untuk Memilih Tuning

Tanyakan pekerjaan apa yang paling sering dilakukan, bagian mana yang membatasinya, dan bagaimana perubahan mengurangi hambatan tersebut. Sesudah mengusulkan percepatan, jelaskan ruang tambahan, maintenance, dampak write, serta cara menjaga konsistensi. Ukur kembali seluruh workload karena bottleneck dapat berpindah.

Geser tabel ke samping untuk melihat seluruh kolom. Level tuning menjelaskan lingkup keputusan, sedangkan teknik menjelaskan tindakan di dalam lingkup tersebut.

### Tiga Level Performance Tuning

| Level | Yang Diubah | Kelebihan | Kekurangan / Batasan | Kapan Dipilih |
| --- | --- | --- | --- | --- |
| Higher-Level Database Design dan Aplikasi | Skema, indeks, view, formulasi query, dan batas transaksi disesuaikan dengan workload. | Pekerjaan yang sebenarnya tidak diperlukan dapat dikurangi sejak awal, sehingga beberapa sumber daya sekaligus mendapat manfaat. | Perubahan dapat memerlukan penyesuaian aplikasi, migrasi, dan maintenance tambahan. Kesetaraan hasil serta aturan bisnis harus dijaga. | Pilih ketika desain membuat query berulang kali membaca, menggabungkan, atau menghitung data yang tidak perlu. |
| Database System Parameters | Alokasi buffer, memori operator, serta parameter eksekusi atau pemeliharaan DBMS disesuaikan. | Sumber daya yang sudah ada dapat dimanfaatkan lebih baik, misalnya mengurangi baca ulang dan spill ke disk. | Penambahan alokasi untuk satu operator dapat mengurangi jatah operator lain. Pengaturan berlebihan dapat memperburuk workload konkuren. | Pilih ketika pengukuran menunjukkan konfigurasi membatasi pemanfaatan sumber daya yang tersedia. |
| Hardware | Kapasitas atau kemampuan RAM, CPU, disk/SSD, dan subsistem penyimpanan ditingkatkan. | Sistem memperoleh kapasitas tambahan pada sumber daya yang benar-benar jenuh. | Pengadaan menambah biaya dan tidak menghilangkan pekerjaan yang boros atau konflik logis pada aplikasi. | Pilih ketika sumber daya tertentu tetap menjadi bottleneck setelah kebutuhan pekerjaan dipahami. |

Sumber: 02 Performance Tuning; konsep Workload dan Bottleneck serta Level Tuning.

### Teknik Hardware dan Pengaturan DBMS

| Teknik | Mekanisme | Kelebihan | Kekurangan / Biaya | Kapan Dipilih |
| --- | --- | --- | --- | --- |
| Buffering / Tambahan RAM | Page yang sering dipakai dipertahankan di memori agar tidak terus dibaca dari disk. | Reuse page dapat mengurangi I/O dan latency. Memori operator yang cukup juga dapat mengurangi spill. | RAM terbatas dan mempunyai biaya. Scan sekali tanpa reuse atau transaksi yang menunggu lock belum tentu terbantu. | Pilih ketika page panas sering terbuang dari buffer atau operator kekurangan memori; periksa manfaat ekonominya. |
| Disk / SSD dan Locality | Kemampuan I/O ditambah atau penempatan data diperbaiki agar akses lebih murah. | SSD mengurangi hambatan mekanis random read, sedangkan locality serta batching membantu transfer berurutan. | Random request tetap mempunyai overhead. Perangkat lebih cepat tidak mengurangi jumlah data yang diproses query boros. | Pilih ketika storage I/O menjadi pembatas; bedakan kebutuhan random lookup dari scan besar. |
| CPU | Kapasitas pemrosesan ditambah untuk pekerjaan komputasi yang membatasi sistem. | Workload yang benar-benar CPU-bound dapat menyelesaikan lebih banyak komputasi. | CPU tambahan sedikit membantu jika waktu habis untuk menunggu I/O atau lock. Pemanfaatan paralelisme juga mempunyai batas. | Pilih setelah mengukur bahwa CPU jenuh akibat pekerjaan yang tetap diperlukan setelah plan diperiksa. |
| Memori Operator / Parameter DBMS | Alokasi untuk sort, hash, buffer, dan pekerjaan DBMS diseimbangkan. | Operator dapat mengurangi putaran pemrosesan atau penulisan hasil sementara ke disk. | Banyak operator konkuren dapat menghabiskan memori jika jatah per operator terlalu besar. | Pilih berdasarkan pengukuran spill, buffer reuse, dan concurrency; nama parameter mengikuti DBMS. |
| RAID 0 | Data di-stripe ke beberapa disk tanpa redundansi. | Seluruh kapasitas dapat digunakan dan beberapa disk dapat melayani transfer bersama. | Tidak ada toleransi kegagalan melalui redundansi; satu anggota gagal dapat merusak data array. | Pilih hanya ketika kebutuhan kapasitas/paralelisme sesuai dan ketahanan tersedia melalui mekanisme lain. |
| RAID 1 | Data disimpan pada pasangan mirror. | Salinan menyediakan toleransi kegagalan dan pembacaan dapat memanfaatkan mirror. | Kapasitas efektif sekitar separuh total untuk pasangan identik. Write harus memperbarui kedua salinan. | Pilih ketika redundansi dan perilaku write tanpa parity menjadi pertimbangan utama. |
| RAID 5 | Data di-stripe dengan parity terdistribusi. | Pada N disk identik, kapasitas efektif sekitar N−1 disk dan satu kegagalan disk dapat ditoleransi. | Small write memerlukan pekerjaan parity tambahan; kegagalan kedua sebelum pemulihan melampaui toleransinya. | Pilih ketika kapasitas besar dan akses read dominan lebih penting dibanding beban small write. |
| RAID 10 | Striping diterapkan pada pasangan mirror. | Paralelisme digabung dengan redundansi tanpa read-modify-parity pada small write. | Kapasitas efektif sekitar separuh total. Dua disk gagal tetap fatal jika keduanya anggota pasangan mirror yang sama. | Pilih ketika workload write dan latency penting serta biaya kapasitas mirror dapat diterima. |

RAID mengatur redundansi atau paralelisme disk, sedangkan backup mempertahankan salinan untuk pemulihan pada waktu lain. RAID saja tidak menyediakan riwayat yang melindungi dari penghapusan atau perubahan data yang salah. Angka five-minute rule pada slide merupakan contoh break-even historis; prinsip perbandingan biaya tetap berguna, tetapi ambangnya mengikuti hardware dan asumsi.

Sumber: 02 Performance Tuning; Hardware dan Buffering serta RAID 0, 1, 5, dan 10.

### Schema dan Index Tuning

| Teknik | Mekanisme | Kelebihan | Kekurangan / Maintenance | Kapan Dipilih |
| --- | --- | --- | --- | --- |
| Horizontal Splitting | Baris dibagi menurut predicate, misalnya pending dan received. | Query dominan cukup menyentuh subset kecil yang sering diperlukan. | Query keseluruhan memerlukan penggabungan bagian. Perubahan status dapat memerlukan pemindahan baris yang atomik. | Pilih ketika sebagian kecil baris mencakup sebagian besar akses. |
| Vertical Splitting | Atribut yang sering diakses dipisahkan dari atribut jarang dipakai, dengan key penghubung. | Record aktif lebih ramping sehingga page dan buffer membawa lebih banyak record yang relevan. | Key diulang pada bagian-bagian tabel dan akses lengkap memerlukan join. Hubungan antarbagian perlu dijaga. | Pilih ketika query harian memakai sedikit kolom tetapi tabel mempunyai detail yang lebar. |
| Denormalisasi | Kolom, nilai turunan, atau tabel digandakan/digabung untuk mengurangi pekerjaan read. | Join atau perhitungan yang sering diulang dapat dihindari. | Ruang dan biaya write bertambah. Semua salinan harus disinkronkan agar tidak muncul inkonsistensi. | Pilih ketika read yang berulang jauh lebih dominan dan perubahan data sumber dapat dikelola. |
| Materialized View | Hasil join atau agregasi disimpan dan diperbarui melalui refresh penuh atau incremental. | Query berulang dapat membaca hasil yang sudah tersedia. | MV memakai ruang dan menambah maintenance. Refresh tertunda mengharuskan toleransi hasil stale yang eksplisit. | Pilih ketika query mahal sering berulang dan kebutuhan freshness dapat dipenuhi. |
| Index Tuning | Indeks dipilih dari predicate, join key, ordering, selectivity, dan pola update. | Pencarian target dan beberapa operasi join/order dapat memproses lebih sedikit data. | Indeks menambah ruang dan pekerjaan insert/update/delete. Hasil yang terlalu banyak dapat tetap membuat scan lebih sesuai. | Pilih ketika access path cocok dengan workload; urutan composite key harus mengikuti kebutuhan akses. |

Sumber: 05 Schema and Index Tuning; konsep horizontal, vertical, denormalisasi, MV, dan indeks. Perbandingan struktur indeks ada di tabel Storage dan Indeks.

### Query, Transaksi, dan Evaluasi Tuning

| Teknik | Mekanisme | Kelebihan | Kekurangan / Batasan | Kapan Dipilih |
| --- | --- | --- | --- | --- |
| Query / SQL Tuning | Query atau plan diubah agar hasil diperoleh dengan pekerjaan yang lebih sedikit. | Input, hasil antara, dan data yang dikirim dapat berkurang tanpa harus menambah hardware. | Rewrite harus menjaga duplikat, NULL, dan kebutuhan hasil. Bentuk SQL yang berbeda belum tentu memperoleh plan yang berbeda. | Pilih ketika plan menunjukkan scan, lookup, join, atau hasil antara yang tidak sesuai kebutuhan. |
| Transaction Tuning | Pekerjaan dalam transaksi dan durasi lock dikurangi; minibatch digunakan jika aturan bisnis mengizinkan. | Contention, kebutuhan log/lock, serta biaya rollback per batch dapat berkurang. | Memecah commit mengubah batas atomicity. Kegagalan antar-batch memerlukan checkpoint atau mekanisme kelanjutan yang benar. | Pilih untuk transaksi panjang dan pekerjaan massal yang dapat dibagi secara sah. |
| Simulation dan Benchmark | Model atau workload representatif dipakai untuk memperkirakan dan mengukur dampak perubahan. | Alternatif dapat dibandingkan dan bottleneck yang baru dapat ditemukan sebelum perubahan diperluas. | Model yang menyederhanakan cache, contention, atau distribusi dapat meleset. Benchmark yang tidak mewakili workload dapat menyesatkan. | Gunakan sebagai cara mengevaluasi keputusan tuning; pengukuran sendiri tidak otomatis mempercepat sistem. |

**Soal terkait:** UTS 2017/2018 no. 1a meminta strategi schema tuning, sedangkan UTS 2019/2020 no. 1a meminta level tuning. UTS 2020/2021 no. 2d(i) membahas buffering dan no. 2d(ii) membandingkan RAID. Gunakan Google Docs, Schema & Index Tuning, kasus SUPPLIER untuk melatih proposal beserta maintenance-nya.
