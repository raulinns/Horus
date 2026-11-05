# 3. Database Performance Tuning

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

Slide memakai biaya disk per blok = harga disk/(akses per detik × interval akses m), dibanding biaya RAM per blok = harga per MB / blok per MB. Ambang **m** adalah titik keduanya sama. Semakin sering blok dipakai (m kecil), makin masuk akal mempertahankannya.

**Five-minute rule** berasal dari contoh 1987 dengan break-even 400 detik. **One-minute rule** adalah contoh sequential access 1 MB. Slide juga menyatakan ambang random access kemudian berubah menjadi sekitar 1,5 jam pada 2007 dan 4 jam pada 2017: nama aturan bukan konstanta alam atau rekomendasi hardware masa kini.

### Contoh dan Maknanya

Pada contoh historis slide, mempertahankan satu blok di RAM berbiaya $5. Jika blok diakses setiap 2 detik, menyediakan bagian kapasitas disk untuk frekuensi tersebut diperkirakan berbiaya $1.000 per blok. Dengan asumsi harga itu, menyimpan blok di buffer lebih masuk akal secara ekonomi. Namun, blok yang sangat jarang dibaca mungkin tidak layak memakai ruang RAM yang dapat dimanfaatkan blok lain. Yang dipelajari adalah cara membandingkan biaya, sementara angka ambangnya mengikuti hardware dan harga.**Jebakan:** 400 detik bukan aturan universal untuk 2026. Bedakan soal yang meminta prinsip dengan soal yang secara eksplisit memberi angka historis.

Sumber: 02 slide 27–31. Soal terkait: Five-Minute Rule.

## RAID 0, 1, 5, dan 10

RAID menggabungkan beberapa disk untuk memperoleh paralelisme, ketahanan kegagalan, atau keduanya. **Striping** membagi blok antardisk agar pekerjaan dapat berjalan paralel, mirroring menyimpan salinan, dan parity menyimpan informasi untuk merekonstruksi data ketika disk gagal. Setiap mekanisme mempunyai konsekuensi terhadap kapasitas terpakai dan pekerjaan write. Karena itu, memilih RAID perlu dimulai dari kebutuhan workload dan toleransi kegagalan. Perbandingan berikut memakai N disk identik yang masing-masing berkapasitas S.

| RAID | Data Efektif | Failure dan Trade-off |
| --- | --- | --- |
| 0: stripe | N×S | Tidak tahan kegagalan satu disk; kapasitas dan paralelisme tinggi |
| 1: mirror pasangan | N×S/2 | Tahan satu disk per pasangan; write dua salinan |
| 5: distributed parity | (N−1)×S | Tahan satu disk; small random write membayar parity |
| 10: stripe atas mirror | N×S/2 | Minimal 4 disk; beberapa failure aman hanya jika tidak menghabiskan satu pasangan |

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

## Soal dan Pembahasan Database Performance Tuning

### Soal Asli dan Pola M3

5 Soal Bundel · 11 Soal atau Kelompok Soal Google Docs

Tuning muncul pada ketiga UTS, tetapi jenis tugasnya berbeda. UTS 2017/2018 menekankan strategi dan kasus schema tuning, UTS 2019/2020 meminta tiga level tuning, dan UTS 2020/2021 menanyakan buffering serta RAID. Kuasai satu pola alasan: jelaskan workload, perubahan yang diusulkan, manfaat, dan biaya maintenance. Kasus SUPPLIER dari Google Docs menggabungkan semua keputusan desain tersebut.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UTS 2020/2021 · No. 2d(i)Buffering dan Penambahan Memori**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2d(i) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Melakukan buffering data di memori akan menurunkan kebutuhan I/O, akan tetapi dengan batasan sumberdaya yang ada, tidak semua data bisa dibuffer. Berikan landasan: data yang seperti apa yang disarankan untuk dibuffer? Pada situasi seperti apa disarankan untuk membeli memori (menambah kapasitas memori) sehingga dapat menambah kapasitas untuk melakukan buffering data?**Yang Dilatih.** Fokus soal adalah alasan memilih blok untuk buffer dan keputusan menambah RAM. Jelaskan reuse, bottleneck I/O, serta perbandingan biaya menyimpan blok dengan biaya akses berulang.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Buffer data yang diakses ulang cukup sering sehingga penghematan I/O melebihi biaya RAM: upper-level index page, page data panas, dan working set transaksi berulang merupakan kandidat. Besarnya data saja bukan alasan; satu scan sekuensial besar yang tidak segera diulang dapat mencemari buffer dan mengusir page yang lebih berguna.

Tambah memori ketika working set bermanfaat tidak muat, cache miss menyebabkan bottleneck I/O, dan manfaat penurunan akses disk lebih besar daripada biaya memori serta kebutuhan OS/komponen lain. Gunakan frekuensi reuse, ukuran page, biaya akses storage, dan harga RAM sebagai landasan. Five-minute/one-minute rule di slide adalah model ekonomi historis, bukan ambang abadi untuk semua perangkat.

**UTS 2020/2021 · No. 2d(ii)RAID 5 dan RAID 10**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2d(ii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Jelaskan apa kelebihan dan kekurangan RAID 5 jika dibandingkan dengan RAID 10?**Yang Dilatih.** Bandingkan kapasitas efektif, toleransi kegagalan, dan pekerjaan write parity atau mirror. Kaitkan kesimpulan dengan workload agar jawaban tidak berhenti pada hafalan definisi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Dengan empat disk identik, RAID 5 menyediakan kapasitas efektif tiga disk dan menoleransi satu disk gagal. Small write memerlukan pembaruan parity, sehingga ada pekerjaan tambahan untuk write. RAID 10 menyediakan kapasitas efektif dua disk melalui mirroring dan striping, tanpa read-modify-parity. RAID 10 menoleransi sedikitnya satu disk gagal dan dapat bertahan dari dua kegagalan jika berasal dari pasangan mirror berbeda, tetapi gagal jika kedua anggota satu pasangan hilang. Karena itu, RAID 5 dapat menarik ketika kapasitas dan read dominan, sedangkan RAID 10 dapat lebih sesuai untuk beban write dan kebutuhan latency. Alasan ini mengikuti model slide; pilihan perangkat nyata tetap perlu dikaitkan dengan workload serta hasil pengukuran.

**UTS 2019/2020 · No. 1aTiga Level Performance Tuning**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 1a · halaman fisik PDF 7 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Sebutkan, jelaskan, dan berikan contoh 3 level performance tuning pada sistem basisdata.**Yang Dilatih.** Soal ini menanyakan level tuning, bukan tiga strategi schema tuning. Bedakan lingkup keputusan desain/aplikasi, pengaturan DBMS, dan sumber daya hardware sesuai pembagian slide.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Higher-level database design:** ubah skema, indeks, query, atau transaksi agar pekerjaan yang dilakukan lebih sedikit; contohnya memisahkan pesanan aktif, membuat indeks key pencarian, dan mendorong selection sebelum join.

**Database system parameters:** sesuaikan konfigurasi dengan workload dan kapasitas; contohnya memperbesar buffer pool jika page panas sering terbuang, tanpa membuat OS kehabisan RAM.

**Hardware:** tambah atau ubah CPU, memori, storage, serta susunan disk untuk bottleneck yang terbukti; contohnya menambah RAM untuk working set yang sering dibaca ulang. Identifikasi bottleneck, ubah satu faktor, lalu ukur ulang; hardware tidak otomatis memperbaiki query yang bekerja terlalu banyak.

**UTS 2017/2018 · No. 1aStrategi Schema Tuning**

Buka bundel · PDF 3

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 1a · halaman fisik PDF 3 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Sebutkan, jelaskan, dan berikan contoh 3 strategi untuk melakukan schema tuning.**Yang Dilatih.** Tiga strategi perlu dijelaskan melalui perubahan struktur dan dampaknya pada workload. Horizontal splitting, vertical splitting, dan denormalisasi memberi kerangka jawaban, dengan konsekuensi maintenance masing-masing.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Vertical splitting** memisahkan kolom yang sering dibaca dari kolom besar/jarang dibaca, misalnya MahasiswaInti(nim,nama,kode_prodi) dan MahasiswaDetail(nim,alamat,data_orang_tua). Simpan key penghubung agar tabel dapat digabung kembali.

**Horizontal splitting** membagi baris berdasarkan predicate workload, misalnya PesananAktif dan PesananSelesai. Jaga partisi disjoint serta cakupan seluruh data; pemindahan status harus atomik.

**Denormalisasi/redundansi terkontrol** menyalin nama kategori ke tabel produk atau menyimpan ringkasan IPK untuk menghindari join/perhitungan berulang. Trigger/program/refresh harus menjaga salinan saat data sumber berubah. Tiga strategi mengurangi pekerjaan read dengan tambahan kompleksitas write, sehingga pilihan harus mengikuti workload.

**UTS 2017/2018 · No. 1bTuning Sistem Akademik**

Buka bundel · PDF 3

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2017/2018 · No. 1b · halaman fisik PDF 3 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Perhatikan skema basisdata untuk sebuah sistem akademik sbb. (yang digarisbawahi berarti merupakan primary key): Jelaskan minimal 2 strategi untuk melakukan perfomance tuning terkait basisdata tersebut di atas.**Yang Dilatih.** Kasus memberikan pola akses IPK/capaian akademik yang sering dan biodata rinci yang jarang. Gunakan frekuensi tersebut untuk menjelaskan pemisahan kolom serta pengurangan komputasi berulang.

Seluruh skema, foreign key, jumlah data, dan situasi operasi ada dalam cuplikan asli. Ejaan perfomance dipertahankan dari bundel.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**1. Vertical splitting Mahasiswa.** Pisahkan MahasiswaInti(nim,nama,kode_prodi) dari MahasiswaDetail(nim,alamat,tgl_lahir,tempat_lahir,jenis_kelamin,alamat_rumah,nama_ayah,nama_ibu,nama_sma,penghasilan_ortu,pekerjaan_ortu). Karena biodata jarang dicetak, query capaian akademik tidak perlu membawa kolom-kolom lebar tersebut. nim menjadi PK/FK penghubung; insert/delete kedua bagian harus konsisten.

**2. Materialized summary IPK per nim.** Simpan total bobot nilai×SKS dan total SKS yang dihitung menurut aturan pengulangan mata kuliah yang berlaku, lalu IPK = total bobot/total SKS. Update saat RencanaStudi.nilai, keanggotaan kelas, atau SKS yang relevan berubah; jangan menghitung rata-rata nilai tanpa bobot. Indeks RencanaStudi(nim,id_kelas) mendukung transkrip per mahasiswa.

**Alternatif tambahan.** Partisi data akademik per kode_prodi dapat memanfaatkan fakta mahasiswa hanya mengambil mata kuliah prodinya, asalkan aturan itu benar-benar dijaga. Prodi hanya berisi 20 baris yang jarang berubah, sehingga caching atau menyalin nama_prodi dapat dipertimbangkan; manfaatnya harus dibandingkan biaya menjaga salinan.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Pengantar Database + Performance Tuning · No. 7Tujuan dan Bottleneck Tuning**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah yang tepat terkait database performance tuning: Peningkatan kinerja basis data dilakukan menyesuaikan berbagai parameter and pilihan desain basis data Peningkatan kinerja basis data ditujukan untuk menurunkan throughput dan meningkatkan contention Prosedur umum dalam database performance tuning adalah dengan mengidentifikasi bottleneck pada sistem dan menghapusnya Peningkatan kinerja basis data ditargetkan untuk meminimalkan I/O disk karena biasanya I/O mendominasi potensi terjadinya bottleneck pada sistem.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Peningkatan kinerja basis data dilakukan menyesuaikan berbagai parameter and pilihan desain basis data2. Peningkatan kinerja basis data ditujukan untuk menurunkan throughput dan meningkatkan contention3. Prosedur umum dalam database performance tuning adalah dengan mengidentifikasi bottleneck pada sistem dan menghapusnya4. Peningkatan kinerja basis data ditargetkan untuk meminimalkan I/O disk karena biasanya I/O mendominasi potensi terjadinya bottleneck pada sistem

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Tuning menyesuaikan desain dan parameter dengan workload. |
| 2 | Jangan pilih | Tujuannya meningkatkan throughput dan mengurangi contention/latency. |
| 3 | Pilih | Bottleneck harus ditemukan sebelum memilih perubahan. |
| 4 | Pilih | Sesuai konteks slide yang menekankan mahalnya disk I/O; pada sistem tertentu bottleneck dapat bergeser ke CPU atau locking. |

**Google Docs · Pengantar Database + Performance Tuning · No. 8Level Tuning**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Basis data dapat diperbaiki pada berbagai level, yaitu: Higher level database design Database system parameter Database user Hardware**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Higher level database design2. Database system parameter3. Database user4. Hardware

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Mencakup skema, indeks, dan query/transaksi. |
| 2 | Pilih | Mencakup parameter buffer dan konfigurasi sistem. |
| 3 | Jangan pilih | Bukan salah satu dari tiga level tuning pada slide. |
| 4 | Pilih | Mencakup memori, CPU, dan storage. |

**Google Docs · Pengantar Database + Performance Tuning · No. 9Higher-Level Database Design**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah yang termasuk teknik perbaikan kinerja basis data pada higher level database design. Menambahkan indeks di suatu kolom di sebuah tabel Mengubah setting parameter DBMS Melakukan perubahan skema dengan cara mendekomposisi tabel secara vertikal maupun horizontal. Mengganti CPU dengan CPU berkinerja lebih tinggi.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Menambahkan indeks di suatu kolom di sebuah tabel2. Mengubah setting parameter DBMS3. Melakukan perubahan skema dengan cara mendekomposisi tabel secara vertikal maupun horizontal4. Mengganti CPU dengan CPU berkinerja lebih tinggi

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Index tuning termasuk higher-level design. |
| 2 | Jangan pilih | Masuk level database system parameter. |
| 3 | Pilih | Schema tuning termasuk higher-level design. |
| 4 | Jangan pilih | Masuk level hardware. |

**Google Docs · Pengantar Database + Performance Tuning · No. 10Faktor Kinerja Database**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut dapat mempengaruhi kinerja basis data, kecuali: Kinerja CPU Penentuan autorisasi pengguna Query ke basis data yang digunakan pada aplikasi Skema basis data**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Kinerja CPU2. Penentuan autorisasi pengguna3. Query ke basis data yang digunakan pada aplikasi4. Skema basis data

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Memengaruhi kemampuan komputasi. |
| 2 | Pilih | Jawaban kecuali pada klasifikasi faktor tuning kuliah. Pemeriksaan otorisasi nyata tetap dapat mempunyai overhead, sehingga jangan membacanya sebagai hukum universal. |
| 3 | Jangan pilih | Pilihan query menentukan pekerjaan sistem. |
| 4 | Jangan pilih | Skema menentukan akses dan join yang diperlukan. |

**Google Docs · Pengantar Database + Performance Tuning · No. 11Manfaat dan Beban Indeks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tepat terkait meningkatkan kinerja basis data dengan indeks adalah Indeks mendukung operasi join, sorting, searching data Indeks tidak memengaruhi operasi perubahan (insert/update/delete) data Indeks sebaiknya diterapkan pada semua kolom di sebuah tabel Sebaiknya sebuah tabel hanya punya 1 indeks karena jika ada lebih dari 1 indeks pada sebuah tabel, kinerja basis data akan menurun**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Indeks mendukung operasi join, sorting, searching data2. Indeks tidak memengaruhi operasi perubahan (insert/update/delete) data3. Indeks sebaiknya diterapkan pada semua kolom di sebuah tabel4. Sebaiknya sebuah tabel hanya punya 1 indeks karena jika ada lebih dari 1 indeks pada sebuah tabel, kinerja basis data akan menurun

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Bergantung jenis dan key, indeks dapat mempercepat operasi tersebut. |
| 2 | Jangan pilih | Setiap indeks perlu dipelihara saat data terkait berubah. |
| 3 | Jangan pilih | Indeks dipilih berdasarkan workload dan manfaat dibanding biaya. |
| 4 | Jangan pilih | Tidak ada batas universal satu indeks; beberapa indeks dapat melayani pola akses berbeda. |

**Google Docs · Pengantar Database + Performance Tuning · No. 12Teknik Schema Tuning**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 3, 4. Tahun ujian tidak dicantumkan pada latihan ini.

Perbaikan kinerja basis data dengan cara memperbaiki skema dapat dilakukan dengan teknik yang mana saja? Horizontal/vertical splitting sebuah tabel Denormalisasi sebuah tabel dari skema BCNF menjadi 2NF Melakukan duplikasi sebuah tabel untuk kolom-kolom tertentu Menambahkan indeks pada kolom tertentu di sebuah tabel**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Horizontal/vertical splitting sebuah tabel2. Denormalisasi sebuah tabel dari skema BCNF menjadi 2NF3. Melakukan duplikasi sebuah tabel untuk kolom-kolom tertentu4. Menambahkan indeks pada kolom tertentu di sebuah tabel

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Mengubah pembagian baris/kolom pada skema. |
| 2 | Pilih | Denormalisasi dapat mengurangi join, dengan risiko anomali dan maintenance. Tidak setiap penurunan normal form otomatis menguntungkan. |
| 3 | Pilih | Redundansi kolom/relasi terpilih merupakan strategi schema tuning. |
| 4 | Jangan pilih | Pada pembedaan slide, ini index tuning, bukan perubahan struktur logis tabel. Bila istilah schema-and-index tuning dipakai bersama, teknik ini juga sah dalam kelompok yang lebih luas. |

**Google Docs · Pengantar Database + Performance Tuning · No. 13Query, Transaksi, dan Benchmark**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4. Tahun ujian tidak dicantumkan pada latihan ini.

Mana sajakah pernyataan yang tepat terkait perbaikan kinerja basis data berikut. Memperbaiki kinerja basis data dapat dilakukan dengan menulis query SQL yang memiliki kinerja lebih baik dari yang lain. Optimizer hints adalah salah satu teknik yang digunakan oleh DBMS untuk melakukan optimisasi query basis data. Tuning terhadap transaksi dapat dilakukan dengan cara mengubah single transaction menjadi mini-batch transactions yang masing-masing menjalankan bagian update tertentu. Database performance benchmarks dapat digunakan untuk membandingkan kinerja berbagai sistem basis data dalam pemenuhan terhadap standar.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Memperbaiki kinerja basis data dapat dilakukan dengan menulis query SQL yang memiliki kinerja lebih baik dari yang lain2. Optimizer hints adalah salah satu teknik yang digunakan oleh DBMS untuk melakukan optimisasi query basis data3. Tuning terhadap transaksi dapat dilakukan dengan cara mengubah single transaction menjadi mini-batch transactions yang masing-masing menjalankan bagian update tertentu4. Database performance benchmarks dapat digunakan untuk membandingkan kinerja berbagai sistem basis data dalam pemenuhan terhadap standar

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Rewrite yang mempertahankan hasil dapat mengurangi pekerjaan. |
| 2 | Pilih | Hints mengarahkan optimizer; efektivitasnya harus diuji. |
| 3 | Pilih | Mini-batch dapat mempersingkat lock/log, tetapi perubahan batas atomicity hanya sah bila kebutuhan aplikasi mengizinkannya. |
| 4 | Pilih | Benchmark memberi workload/metode pembandingan terstandar, bukan jaminan kinerja untuk semua aplikasi. |

**Google Docs · Pengantar Database + Performance Tuning · No. 14Aturan Buffering Historis**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tidak tepat terkait hardware tuning adalah: Banyaknya operasi I/O per transaksi dapat dikurangi dengan menambah data yang di-buffer di memori. Menurut five-minute rule, data yang diakses setiap 400 detik atau kurang layak utk di-buffer di memory. Pada one-minute rule, data yang diakses secara sekuensial sekali atau lebih dalam 1 menit seharusnya di-buffer di memory Five-minute rule tidak berubah, misalnya menjadi 1 hour rule atau 1 second rule, untuk random access, bahkan sampai pada tahun 2017**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. Banyaknya operasi I/O per transaksi dapat dikurangi dengan menambah data yang di-buffer di memori2. Menurut five-minute rule, data yang diakses setiap 400 detik atau kurang layak utk di-buffer di memory3. Pada one-minute rule, data yang diakses secara sekuensial sekali atau lebih dalam 1 menit seharusnya di-buffer di memory4. Five-minute rule tidak berubah, misalnya menjadi 1 hour rule atau 1 second rule, untuk random access, bahkan sampai pada tahun 2017

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Pernyataan ini tepat bila buffer menyimpan data yang akan dipakai ulang. |
| 2 | Pilih | Tidak tepat: lima menit adalah 300 detik; 400 detik tidak seluruhnya berada dalam batas itu. |
| 3 | Jangan pilih | Tepat sebagai aturan historis yang diajarkan. |
| 4 | Pilih | Tidak tepat: ambang ekonomi berubah mengikuti harga memori dan karakteristik storage. Soal meminta pernyataan yang tidak tepat. |

**Google Docs · Pengantar Database + Performance Tuning · No. 15Mekanisme RAID**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tepat terkait RAID adalah: RAID terdiri atas sejumlah disk yang masing-masing akan mengandung data yang sama sehingga dapat menyediakan view dari sebuah single-disk. Bit-level stripping atau block-level stripping digunakan untuk membagi data pada berbagai disk dalam RAID sehingga dapat meningkatkan kecepatan transfer. Model RAID yang saat ini tersedia di pasaran antara lain adalah RAID 0, 1, 2, 3, 4, 5, 10. RAID memungkinkan kehandalan sistem yang tinggi karena dimungkinkan menyimpan data secara redundan di lebih dari 1 disk, sehingga jika 1 disk fail, disk lain masih dapat menggantikan perannya.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. RAID terdiri atas sejumlah disk yang masing-masing akan mengandung data yang sama sehingga dapat menyediakan view dari sebuah single-disk2. Bit-level stripping atau block-level stripping digunakan untuk membagi data pada berbagai disk dalam RAID sehingga dapat meningkatkan kecepatan transfer3. Model RAID yang saat ini tersedia di pasaran antara lain adalah RAID 0, 1, 2, 3, 4, 5, 104. RAID memungkinkan kehandalan sistem yang tinggi karena dimungkinkan menyimpan data secara redundan di lebih dari 1 disk, sehingga jika 1 disk fail, disk lain masih dapat menggantikan perannya

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Semua disk berisi data sama hanya menggambarkan mirroring, bukan seluruh RAID. |
| 2 | Pilih | Striping membagi data agar disk dapat bekerja paralel; ejaan stripping pada sumber dibaca sebagai striping. |
| 3 | Jangan pilih | Daftar level RAID tidak sama dengan klaim semuanya tersedia/umum di pasar. Level 2–4 bersifat historis; tidak dipilih sebagai klaim pasar pada soal ini. |
| 4 | Pilih | Redundansi memungkinkan toleransi kegagalan sesuai level; RAID 0 sendiri tidak menyediakan redundansi. |

**Google Docs · Pengantar Database + Performance Tuning · No. 16RAID 1 dan RAID 5**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 4, 5. Tahun ujian tidak dicantumkan pada latihan ini.

Pernyataan yang tepat terkait RAID 1 dan RAID 5 adalah: RAID 5 lebih disarankan digunakan jika jarang ada operasi write dan jumlah data sangat besar. RAID 5 lebih disarankan jika banyak operasi write dengan jumlah data tidak terlalu besar. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+2w per detik. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+4w per detik.**Yang Dilatih.** Hubungkan setiap pilihan dengan pekerjaan yang dikurangi, sumber daya yang dipakai, atau maintenance yang bertambah. Pernyataan historis tentang hardware perlu dibaca dalam konteks angka dan asumsi slide.

Pernyataan dan opsi disalin dari dokumen latihan, termasuk opsi yang salah. Pernyataan itu bukan otomatis merupakan fakta yang dibenarkan catatan.

Pilih Semua Jawaban yang Tepat1. RAID 5 lebih disarankan digunakan jika jarang ada operasi write dan jumlah data sangat besar2. RAID 5 lebih disarankan jika banyak operasi write dengan jumlah data tidak terlalu besar3. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+2w per detik4. Jika suatu aplikasi membutuhkan operasi read sebanyak r per detik dan operasi write sebanyak w per detik, maka RAID 1 membutuhkan operasi I/O sebanyak r+4w per detik

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 3.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Parity lebih hemat kapasitas untuk banyak data, tetapi small write lebih mahal. |
| 2 | Jangan pilih | Beban write tinggi cenderung cocok dengan mirroring/RAID 10. |
| 3 | Pilih | Satu read dilayani satu copy; setiap write harus memperbarui dua copy. |
| 4 | Jangan pilih | r+4w merupakan model small random write read-modify-write RAID 5 pada slide, bukan RAID 1. |

**Google Docs · Schema & Index Tuning · tanpa nomorKasus SUPPLIER–PRODUCT–SUPPLY**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 12. Tahun ujian tidak dicantumkan pada latihan ini.

Berdasarkan hasil analisis terhadap workload sistem yang telah berjalan dan data yang ada di basis data, diperoleh fakta berikut ini. * Terdapat 10.000 record pada SUPPLIER, 12.000 pada PRODUCT, 1.500.000 pada SUPPLY, dan 100 pada PRODUCT_CATEGORY. * 90% akses terhadap produk selalu membutuhkan nama kategori dari produk tersebut. * 80% akses terhadap supply hanya mengakses data pesanan dari supplier yang belum diterima saja. Setiap saat, rata-rata hanya ada 20.000 hingga 30.000 pesanan dari supplier yang belum diterima. Pesanan yang belum diterima ditandai dengan atribut RECEIVEDATE pada suatu baris data pesanan di tabel SUPPLY bernilai NULL. * Atribut Alamat, Kota, dan Rating dari supplier hanya diakses setiap awal bulan, pada saat akan membuat laporan kegiatan pada bulan sebelumnya. Atribut Balance sering sekali berubah, yaitu setiap kali ada pesanan ke supplier tersebut. * Pencarian data supplier dan product sangat sering dilakukan berdasarkan nama. * Untuk memenuhi kebutuhan dari pihak eksekutif, query untuk mendapatkan total harga terhutang dari seluruh pesanan yang belum diterima, baik per supplier maupun per tanggal pesanan, sering dijalankan. Tugas Anda: Berikan usulan schema tuning untuk meningkatkan kinerja sistem basis data di atas, termasuk kemungkinan untuk memanfaatkan materialized view dan kebutuhan akan indeks. Indeks yang tidak perlu dituliskan adalah indeks yang berkaitan dengan primary key. Untuk setiap usulan: * Tuliskan jenis tuning-nya dan jelaskan. * Tuliskan skema baru yang dihasilkan (jika ada). * Tuliskan kebutuhan proses tambahan di basis data untuk tetap menjaga konsistensi data (jika ada). * Jika perlu index, tuliskan dengan jelas relasi dan atribut indeks dan jenis indeks yang dibutuhkan. * Untuk setiap materialized view yang Anda usulkan, tuliskan perintah create view untuk mendapatkannya. Di akhir jawaban, tuliskan kembali seluruh skema basis data final yang Anda usulkan, termasuk skema materialized view (jika ada).**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Schema & Index Tuning · halaman fisik PDF 12 · potongan 1**Yang Dilatih.** Ini latihan terpadu untuk workload, vertical dan horizontal splitting, pemilihan indeks, serta MV dan maintenance. Sajikan desain final yang konsisten, bukan daftar usulan yang saling bertentangan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

1. Pisahkan SUPPLIER menjadi SUPPLIER_MAIN(SID,SNAME,BALANCE) dan SUPPLIER_DETAIL(SID,SADDRESS,SCITY,RATING). Gunakan SID sebagai key penghubung dengan hubungan 1:1, sehingga akses harian dapat membaca bagian yang lebih ramping tanpa membawa detail yang jarang dipakai.
2. Karena nama kategori sering diminta bersama produk, pertimbangkan MV join PRODUCT_CATEGORY atau kolom CNAME yang redundan. Pilih salah satu sesuai kebutuhan, lalu pastikan perubahan produk dan kategori memperbarui hasil atau salinan secara konsisten.
3. Pisahkan SUPPLY_PENDING(ORDERDATE,PID,SID,QUANTITY,PRICE) dari SUPPLY_RECEIVED yang juga mempunyai RECEIVEDATE. Pemindahan pesanan dari pending ke received harus atomik dan tetap memenuhi constraint serta foreign key, agar data tidak hilang atau muncul di kedua tempat secara tidak sah.
4. Usulkan secondary B+-tree pada SNAME, pada PNAME di sumber atau MV yang benar-benar dipakai aplikasi, dan indeks komposit pending(SID,ORDERDATE). Hubungkan masing-masing indeks dengan predicate pencarian yang disebut dalam workload.
5. Untuk agregat outstanding, gunakan MV per SID dan per ORDERDATE dengan SUM(QUANTITY*PRICE), dengan asumsi PRICE merupakan harga satuan. Perbarui kontribusi agregat saat ada insert, delete, penerimaan, perubahan quantity atau price, serta perpindahan group.

Setiap usulan perlu menjelaskan akses yang dipercepat dan pekerjaan write yang bertambah. Menulis kata denormalisasi saja belum menjawab mekanisme perbaikannya, dan seluruh alternatif tidak harus diterapkan sekaligus.

### Skema Final Satu Alternatif

NotasiSUPPLIER_MAIN(SID PK, SNAME, BALANCE) SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING) PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT) PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION) SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE; PK=(ORDERDATE,PID,SID)) SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE, RECEIVEDATE NOT NULL; PK=(ORDERDATE,PID,SID))**Lihat Teks dan LaTeX**

```
SUPPLIER_MAIN(SID PK, SNAME, BALANCE)
SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING)
PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT)
PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION)
SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
               QUANTITY, PRICE; PK=(ORDERDATE,PID,SID))
SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
                QUANTITY, PRICE, RECEIVEDATE NOT NULL;
                PK=(ORDERDATE,PID,SID))
```

```

```

Pending tidak menyimpan RECEIVEDATE karena statusnya selalu belum diterima; view gabungan dapat menambahkan NULL bertipe sesuai untuk merekonstruksi kolom itu. Jaga disjointness antarpartisi melalui pemindahan atomik dan mekanisme constraint/aplikasi yang sesuai. DETAIL wajib ada jika desain mengharuskan supplier lengkap; FK saja tidak menjamin semua MAIN punya DETAIL.

SQL-- Sintaks konseptual MV: sesuaikan produk DBMS. CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY SID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY ORDERDATE; CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME); CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME); CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);**Lihat Teks dan LaTeX**

```
-- Sintaks konseptual MV: sesuaikan produk DBMS.
CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS
SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT
FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS
SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY SID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS
SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY ORDERDATE;

CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME);
CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME);
CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);
```

```

```

Ketiga indeks diusulkan sebagai secondary B+-tree/ordered index pada model kuliah. SQL default access method harus diperiksa pada DBMS. Indeks nama pada MV berguna jika aplikasi benar-benar mencari melalui MV; jika aplikasi tetap mencari PRODUCT, indeks di relasi itulah yang diperlukan. Tidak menambahkan indeks PK sesuai soal.

### Maintenance

MV produk berubah saat insert/delete/update produk atau kategori, terutama PNAME/CID/CNAME/WEIGHT. MV outstanding berubah saat pending masuk/keluar atau SID/ORDERDATE/QUANTITY/PRICE berubah. Refresh sinkron menjaga hasil segera benar tetapi membebani write; refresh tertunda membutuhkan toleransi stale yang eksplisit. Pemindahan pending→received dan pengurangan kontribusi aggregate harus konsisten terhadap tingkat freshness yang dipilih. PRICE diasumsikan harga per unit; bila PRICE total baris, gunakan SUM(PRICE).

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Jawaban Tuning Berbasis Workload

Google Docs · Schema & Index Tuning · PDF 12–19

Usulkan tuning untuk SUPPLIER/PRODUCT/SUPPLY. Lengkapi skema, indeks, maintenance dan asumsi total harga.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Usulan 1

Pisahkan SUPPLIER menjadi SUPPLIER_MAIN(SID,SNAME,BALANCE) dan SUPPLIER_DETAIL(SID,SADDRESS,SCITY,RATING). Gunakan SID sebagai key penghubung dengan hubungan 1:1, sehingga akses harian dapat membaca bagian yang lebih ramping tanpa membawa detail yang jarang dipakai.

#### Usulan 2

Karena nama kategori sering diminta bersama produk, pertimbangkan MV join PRODUCT_CATEGORY atau kolom CNAME yang redundan. Pilih salah satu sesuai kebutuhan, lalu pastikan perubahan produk dan kategori memperbarui hasil atau salinan secara konsisten.

#### Usulan 3

Pisahkan SUPPLY_PENDING(ORDERDATE,PID,SID,QUANTITY,PRICE) dari SUPPLY_RECEIVED yang juga mempunyai RECEIVEDATE. Pemindahan pesanan dari pending ke received harus atomik dan tetap memenuhi constraint serta foreign key, agar data tidak hilang atau muncul di kedua tempat secara tidak sah.

#### Usulan 4

Usulkan secondary B+-tree pada SNAME, pada PNAME di sumber atau MV yang benar-benar dipakai aplikasi, dan indeks komposit pending(SID,ORDERDATE). Hubungkan masing-masing indeks dengan predicate pencarian yang disebut dalam workload.

#### Usulan 5

Untuk agregat outstanding, gunakan MV per SID dan per ORDERDATE dengan SUM(QUANTITY*PRICE), dengan asumsi PRICE merupakan harga satuan. Perbarui kontribusi agregat saat ada insert, delete, penerimaan, perubahan quantity atau price, serta perpindahan group.

#### Penalaran

Setiap usulan perlu menjelaskan akses yang dipercepat dan pekerjaan write yang bertambah. Menulis kata denormalisasi saja belum menjawab mekanisme perbaikannya, dan seluruh alternatif tidak harus diterapkan sekaligus.

#### Skema Final Satu Alternatif

NotasiSUPPLIER_MAIN(SID PK, SNAME, BALANCE) SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING) PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT) PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION) SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE; PK=(ORDERDATE,PID,SID)) SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN, QUANTITY, PRICE, RECEIVEDATE NOT NULL; PK=(ORDERDATE,PID,SID))**Lihat Teks dan LaTeX**

```
SUPPLIER_MAIN(SID PK, SNAME, BALANCE)
SUPPLIER_DETAIL(SID PK/FK → SUPPLIER_MAIN, SADDRESS, SCITY, RATING)
PRODUCT(PID PK, PNAME, CID FK → PRODUCT_CATEGORY, WEIGHT)
PRODUCT_CATEGORY(CID PK, CNAME, DESCRIPTION)
SUPPLY_PENDING(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
               QUANTITY, PRICE; PK=(ORDERDATE,PID,SID))
SUPPLY_RECEIVED(ORDERDATE, PID FK → PRODUCT, SID FK → SUPPLIER_MAIN,
                QUANTITY, PRICE, RECEIVEDATE NOT NULL;
                PK=(ORDERDATE,PID,SID))
```

```

```

#### Penalaran

Pending tidak menyimpan RECEIVEDATE karena statusnya selalu belum diterima; view gabungan dapat menambahkan NULL bertipe sesuai untuk merekonstruksi kolom itu. Jaga disjointness antarpartisi melalui pemindahan atomik dan mekanisme constraint/aplikasi yang sesuai.

#### Penalaran

DETAIL wajib ada jika desain mengharuskan supplier lengkap; FK saja tidak menjamin semua MAIN punya DETAIL.

#### Notasi dan Hasil

SQL-- Sintaks konseptual MV: sesuaikan produk DBMS. CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY SID; CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING FROM SUPPLY_PENDING GROUP BY ORDERDATE; CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME); CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME); CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);**Lihat Teks dan LaTeX**

```
-- Sintaks konseptual MV: sesuaikan produk DBMS.
CREATE MATERIALIZED VIEW MV_PRODUCT_CATEGORY AS
SELECT p.PID,p.PNAME,p.CID,c.CNAME,p.WEIGHT
FROM PRODUCT p JOIN PRODUCT_CATEGORY c ON c.CID=p.CID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_SUPPLIER AS
SELECT SID,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY SID;

CREATE MATERIALIZED VIEW MV_OUTSTANDING_DATE AS
SELECT ORDERDATE,SUM(QUANTITY*PRICE) AS TOTAL_OUTSTANDING
FROM SUPPLY_PENDING GROUP BY ORDERDATE;

CREATE INDEX idx_supplier_name ON SUPPLIER_MAIN(SNAME);
CREATE INDEX idx_product_name ON MV_PRODUCT_CATEGORY(PNAME);
CREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID,ORDERDATE);
```

```

```

#### Penalaran

Ketiga indeks diusulkan sebagai secondary B+-tree/ordered index pada model kuliah. SQL default access method harus diperiksa pada DBMS.

#### Penalaran

Indeks nama pada MV berguna jika aplikasi benar-benar mencari melalui MV; jika aplikasi tetap mencari PRODUCT, indeks di relasi itulah yang diperlukan. Tidak menambahkan indeks PK sesuai soal.

#### Maintenance

MV produk berubah saat insert/delete/update produk atau kategori, terutama PNAME/CID/CNAME/WEIGHT. MV outstanding berubah saat pending masuk/keluar atau SID/ORDERDATE/QUANTITY/PRICE berubah.

#### Penalaran

Refresh sinkron menjaga hasil segera benar tetapi membebani write; refresh tertunda membutuhkan toleransi stale yang eksplisit. Pemindahan pending→received dan pengurangan kontribusi aggregate harus konsisten terhadap tingkat freshness yang dipilih.

#### Penalaran

PRICE diasumsikan harga per unit; bila PRICE total baris, gunakan SUM(PRICE).

### RAID 5 atau RAID 10?

Bundel · UTS 2020/2021 no. 2d · PDF 9

Bandingkan kapasitas, failure tolerance, dan beban write pada RAID 5 dan RAID 10 untuk 4 disk identik.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Dengan empat disk identik, RAID 5 menyediakan kapasitas efektif tiga disk dan menoleransi satu disk gagal. Small write memerlukan pembaruan parity, sehingga ada pekerjaan tambahan untuk write.

#### Penalaran

RAID 10 menyediakan kapasitas efektif dua disk melalui mirroring dan striping, tanpa read-modify-parity. RAID 10 menoleransi sedikitnya satu disk gagal dan dapat bertahan dari dua kegagalan jika berasal dari pasangan mirror berbeda, tetapi gagal jika kedua anggota satu pasangan hilang.

#### Penalaran

Karena itu, RAID 5 dapat menarik ketika kapasitas dan read dominan, sedangkan RAID 10 dapat lebih sesuai untuk beban write dan kebutuhan latency. Alasan ini mengikuti model slide; pilihan perangkat nyata tetap perlu dikaitkan dengan workload serta hasil pengukuran.

### Five-Minute Rule

Google Docs · Pengantar no. 14; Bundel 2020 no. 2d

Apakah semua blok yang dipakai setiap 400 detik wajib di-buffer pada semua hardware?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Tidak semua blok yang diakses setiap 400 detik wajib disimpan di buffer. Angka tersebut merupakan titik break-even dari harga RAM, kemampuan I/O, dan asumsi hardware pada contoh tahun 1987.

#### Penalaran

Prinsip yang berlaku adalah membandingkan biaya mempertahankan blok di RAM dengan biaya menyediakan kapasitas disk untuk membaca blok berulang. Ketika harga, ukuran blok, pola random atau sequential, dan karakteristik perangkat berubah, titik break-even ikut berubah.

#### Penalaran

Slide sendiri menunjukkan perubahan setelah 1997, sehingga jawaban ujian perlu membedakan prinsip ekonomi dari angka historisnya.
