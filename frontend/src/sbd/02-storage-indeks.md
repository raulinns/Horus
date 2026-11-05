# 2. Storage and File Structure; Indexing

Bundel UTS 2019 no. 1b–d (PDF 7), UTS 2020 no. 2a–c (PDF 9); Google Docs: Indexing.

## Pikirkan dalam page dan access path.

Kunci materi ini adalah bahwa data dipindahkan per page, sehingga lokasi record dan jalur pencariannya memengaruhi jumlah akses. Clustering mendekatkan record yang sering diambil bersama. B+-tree menjaga urutan untuk equality dan range, hash mengarahkan equality ke bucket, sedangkan bitmap menggabungkan kondisi melalui bit. Setelah alasan pemilihannya jelas, latih perubahan B+-tree melalui split, borrow, dan merge.

## Hierarki Media Penyimpanan

DBMS tidak dapat menaruh seluruh data di media yang paling cepat karena kapasitas dan biaya membatasi pilihan. Karena itu, data dikelola melalui **hierarki penyimpanan** yang menukar kecepatan, kapasitas, harga, dan persistensi. Cache serta RAM cepat, tetapi umumnya kehilangan isi ketika daya terputus; SSD dan HDD mempertahankan data. Pada HDD, head harus mencari posisi, menunggu rotasi, lalu mentransfer data. Gerakan mekanis inilah yang membuat banyak akses acak biasanya lebih mahal daripada membaca blok berurutan.

SSD menghilangkan seek/rotasi tetapi memiliki aturan NAND: tulis halaman baru, tandai halaman lama invalid, ubah pemetaan FTL; garbage collection menyalin halaman valid lalu menghapus satu erase block. ECC menangani error dan wear leveling menyebarkan keausan. DBMS melihat logical block yang stabil walau lokasi fisiknya berubah.

Implikasi: index lookup lebih murah di SSD, tetapi jutaan random request masih memiliki overhead. Sequential transfer tetap mendapat manfaat batching dan parallel channels.

### Ukuran Kinerja Disk

Access time HDD mencakup seek + rotational latency + transfer. Transfer rate mengukur byte per detik setelah aliran berjalan; IOPS mengukur operasi per detik dan dipengaruhi ukuran serta pola akses. MTTF adalah rata-rata statistik waktu menuju failure pada model/populasi, bukan garansi umur satu disk. Contoh slide: MTTF 1,2 juta jam pada disk relatif baru tidak berarti satu disk pasti hidup 136 tahun; pada 1.000 disk, laju failure agregat dapat kira-kira satu per 1.200 jam dalam asumsi model. Nilai dan perilaku berubah dengan usia/hardware.

FTL menyembunyikan pemindahan fisik NAND dari DBMS; garbage collection bekerja pada flash, bukan logika record. 03 slide 51–56

### Contoh dan Maknanya

Misalkan halaman NAND menyimpan A, B, C, dan D. Ketika B diperbarui menjadi B′, SSD menulis B′ pada halaman kosong lalu mengubah pemetaan logical address B agar menunjuk lokasi baru. Halaman B lama ditandai tidak valid. Ketika garbage collection membersihkan erase block yang memuat halaman lama itu, halaman yang masih valid disalin ke tempat lain sebelum block dihapus. Contoh ini menjelaskan pengelolaan flash; satu halaman flash tidak harus sama dengan satu record database.**Jebakan:** SSD bukan RAM nonvolatile yang bebas overwrite. Jangan menyamakan database page, NAND page, dan erase block.

Sumber: 03 slide 5–11,41–56. Soal terkait: Secondary Harus Dense?.

## Blok, Buffer, dan Akses Record

Ketika aplikasi meminta satu record, disk biasanya tidak mengirim record itu sendirian. File dipecah menjadi **blok atau page**, dan satu page menjadi unit transfer antara penyimpanan dan buffer di RAM. Akibatnya, membaca satu record juga membawa record lain pada page yang sama. Buffering mempertahankan page agar akses berikutnya dapat memakai salinan di RAM, sedangkan read-ahead mengambil page berikutnya lebih awal ketika pola akses dapat diprediksi. Inilah alasan locality sangat memengaruhi performa database.

Record identifier dapat berupa pasangan (page,slot). Mengetahui record bukan berarti hanya record itu yang dibaca dari disk: tetangganya ikut dalam page. Untuk record tak melintasi page, blocking factor = floor(ukuran page / ukuran record), setelah memperhitungkan header. File reorganization membersihkan lubang/overflow dan memulihkan locality dengan pekerjaan tambahan.

### Teknik Mengurangi Biaya Akses Blok

Selain buffering/read-ahead, disk-arm scheduling seperti elevator melayani request sambil menyapu track agar gerakan head tidak bolak-balik jauh. File organization menempatkan data terkait berdekatan; fragmentasi dapat merusak locality. Nonvolatile write buffer menyimpan write secara tahan daya lalu menyalurkannya ke disk belakangan; buffer RAM biasa tanpa proteksi tidak memberi jaminan yang sama. Log disk menyerap update sebagai aliran sequential sehingga mengurangi seek; penulisan ulang ke lokasi data dilakukan kemudian sesuai mekanisme yang benar. Reordering write harus tetap menjaga urutan aman/durability.

### Operasi dan Parameter File

| Parameter Slide | Makna | Penentu Utama |
| --- | --- | --- |
| R | Ruang per record | Data + header/pointer/deskripsi |
| TF | Fetch arbitrary record | Temukan posisi lalu baca blok |
| TN | Get-next record | Urutan kriteria dan locality successor |
| TI | Insert | Temukan page, baca, ubah, tulis; shifting bila terurut |
| TU | Update | Gabung perubahan, rewrite; relocation bila membesar |
| TX | Exhaustive scan | Banyak page dan kontinuitas transfer |
| TY | Reorganisasi | Bersihkan invalid/tombstone dan pulihkan clustering |

Contoh: heap mendukung append/insert sederhana tetapi fetch key tanpa indeks mahal. Sequential file membuat get-next menurut search key efisien tetapi insert di tengah dapat memakai overflow. Jadi “organisasi terbaik” harus menyebut operasi yang diprioritaskan, bukan satu angka universal.

### Contoh dan Maknanya

Page 4096 byte dengan header diabaikan dan record 100 byte menampung 40 record, menyisakan 96 byte. Membaca record 17 membawa page yang sama dengan record 1–40. Jika page masih di buffer, baca record 18 tidak memerlukan I/O disk baru.**Jebakan:** Memperbesar buffer tidak membantu banyak jika workload memindai data sekali tanpa reuse atau bottleneck sebenarnya CPU/lock.

Sumber: 03 slide 12–17,25–31,48–49. Soal terkait: Secondary Harus Dense?.

## Fixed-Length Record

Jika semua record memiliki panjang yang sama, DBMS dapat menyediakan slot berukuran tetap untuk masing-masing record. Organisasi ini disebut **fixed-length record**. Posisi record ke-i dapat dihitung dari posisi awal dan ukuran record, sehingga pencarian posisi tidak perlu menelusuri panjang semua record sebelumnya. Saat menghitung kebutuhan ruang, ukuran nilai atribut saja belum cukup: header, informasi deskriptif, dan pointer akses juga mengambil tempat di dalam penyimpanan.

Penghapusan dapat menggeser record berikutnya, memindah record terakhir, atau membiarkan slot kosong dan memasukkannya ke **free list**. Free list memungkinkan insert memakai ulang slot tanpa scan semua slot. Pilihan memengaruhi kestabilan alamat dan biaya memperbarui pointer dari indeks.

### Contoh dan Maknanya

Misalkan lima slot berisi [A,B,C,D,E], lalu B dihapus. Jika sistem memakai free list, slot kedua dicatat sebagai ruang yang dapat dipakai kembali. Insert F kemudian menghasilkan [A,F,C,D,E] tanpa perlu memindahkan record lain. Jika sistem memilih memindahkan E ke slot kedua sebagai gantinya, referensi yang menunjuk posisi fisik E mungkin perlu disesuaikan. Jadi, pilihan penghapusan memengaruhi pekerjaan pemeliharaan pointer.**Jebakan:** Slot kosong bukan otomatis mengecilkan ukuran file; reclaim/reorganisasi ruang adalah operasi terpisah.

Sumber: 03 slide 19–22,26. Soal terkait: Secondary Harus Dense?.

## Variable-Length Record dan Slotted Page

Nama dan alamat tidak selalu mempunyai panjang yang sama, sehingga memaksa semua record memakai ruang maksimum dapat membuang kapasitas. **Variable-length record** mengizinkan ukuran berubah sesuai panjang atribut, tipe record, atau jumlah field. DBMS kemudian memerlukan informasi offset dan length untuk menemukan field variabel, serta penanda tersendiri untuk NULL. Karena record dapat bergeser ketika page dirapikan, slotted page memisahkan identitas slot dari posisi fisik record agar referensi tetap dapat digunakan.

**Slotted page** memisahkan directory slot dari area record. Header menyimpan jumlah entry, batas ruang kosong, dan pasangan offset/length. Saat compaction memindahkan record, hanya offset pada directory yang diubah. Identitas (page,slot) tetap, sehingga indeks tidak harus diperbarui hanya karena pergeseran di page.

Directory slot memisahkan identitas record dari posisinya di dalam page. Angka offset adalah ilustrasi baru. 03 slide 23–24

### Contoh dan Maknanya

Misalkan slot 3 pada page P menunjuk record sepanjang 80 byte di offset 300. Setelah compaction, record bergeser ke offset 220. DBMS cukup mengubah entry directory slot 3 menjadi offset 220 dengan panjang 80; identitas record tetap (P,3). Contoh ini memperlihatkan mengapa perpindahan di dalam page tidak harus mengubah referensi pada indeks. Jika record membesar hingga tidak muat di page, perpindahan lintas page membutuhkan kebijakan tambahan.**Jebakan:** Slotted page mempertahankan slot, bukan menjamin record tidak pernah pindah lintas page.

Sumber: 03 slide 23–24. Soal terkait: Secondary Harus Dense?.

## Organisasi Heap

Pada **heap file**, DBMS tidak harus menempatkan record sesuai urutan suatu search key. Ketika ada record baru, sistem mencari page yang masih mempunyai ruang melalui informasi ruang kosong atau directory, lalu menaruh record di sana. Kebebasan penempatan ini membuat insert relatif sederhana. Konsekuensinya, susunan file itu sendiri tidak memberi petunjuk lokasi untuk pencarian berdasarkan nilai atribut; DBMS membutuhkan scan atau indeks tambahan untuk menemukan record yang diminta.

Pencarian tanpa indeks harus memeriksa record sampai ditemukan; pencarian semua kecocokan mungkin membaca seluruh file. Heap tetap dapat memiliki secondary index: organisasi file dan access path adalah keputusan berbeda.

### Contoh dan Maknanya

Insert pesanan baru dapat memakai page berongga tanpa menjaga urutan tanggal. Query semua pesanan pelanggan 7 harus scan jika tidak ada indeks; indeks customer_id dapat menyediakan jalur pencarian tambahan.**Jebakan:** “Heap tidak terurut” tidak berarti tidak bisa diindeks atau hasil SELECT pasti acak; tanpa ORDER BY, urutan memang tidak dijamin.

Sumber: 03 slide 32–34. Soal terkait: Secondary Harus Dense?.

## Organisasi Sequential

Pada **sequential file organization**, record disimpan mengikuti urutan search key. Jika query meminta data dalam suatu rentang, DBMS dapat menemukan titik awal lalu membaca record berikutnya yang berdekatan. Keuntungan utamanya berasal dari locality: record yang berdekatan menurut kebutuhan query juga berdekatan dalam penyimpanan. Search key tersebut tidak harus unik. Harga yang harus dibayar muncul ketika record baru perlu disisipkan di antara record lama, karena posisi fisik yang sesuai mungkin sudah penuh.

Insert di tengah sulit jika tidak ada ruang. Overflow block/pointer dapat menampung tambahan sementara; semakin banyak overflow, locality menurun. Reorganization menyusun ulang file sehingga akses kembali mendekati sequential. Delete dapat memakai pointer chain atau slot kosong.

### Contoh dan Maknanya

Misalkan record tanggal [1,3,5] sudah terurut, lalu datang record tanggal 4. Sistem dapat menaruh 4 pada overflow agar tidak perlu langsung menggeser seluruh file. Namun, scan dari 3 menuju 5 sekarang harus mengikuti pointer melalui 4, sehingga kedekatan fisiknya berkurang. Setelah reorganisasi, record dapat disusun kembali menjadi [1,3,4,5]. Penyisipan menjadi lebih mudah untuk sementara, dengan pekerjaan penataan ulang pada waktu lain.**Jebakan:** File sequential bukan berarti hanya boleh diakses berurutan; indeks dapat membantu mencari titik awal.

Sumber: 03 slide 35–36. Soal terkait: Secondary Harus Dense?.

## Multitable Clustering

Jika aplikasi sering mengambil suatu departemen beserta pegawainya, menyimpan kedua kelompok record berjauhan dapat menambah pembacaan page. **Multitable clustering** menempatkan record dari beberapa relasi yang sering di-join pada lokasi yang berdekatan. Tujuannya adalah membuat satu akses membawa lebih banyak data yang memang dibutuhkan bersama. Keputusan ini mengubah penempatan fisik, sehingga manfaatnya harus dinilai dari pola query yang dominan; clustering tidak dengan sendirinya mengubah normalisasi atau menambahkan salinan data.

Keuntungannya bergantung workload: akses departemen beserta pegawainya mendapat locality, tetapi scan seluruh pegawai saja bisa harus melewati ruang milik departemen. Insert atau perubahan kelompok juga lebih rumit jika ruang berdekatan habis.

### Contoh dan Maknanya

Misalkan satu page menampung Departemen IF bersama pegawai IF. Query yang meminta departemen tersebut beserta pegawainya mungkin mendapat data yang diperlukan dalam satu pembacaan page. Namun, query yang hanya memindai seluruh departemen juga membawa ruang yang ditempati pegawai. Akibatnya, jumlah page yang dibaca dapat lebih banyak dibandingkan file departemen yang disimpan rapat sendiri. Manfaat clustering mengikuti kelompok data yang sering diminta bersama.**Jebakan:** Clustering beberapa tabel berbeda dari composite index atas beberapa kolom satu tabel.

Sumber: 03 slide 37. Soal terkait: Secondary Harus Dense?.

## Data Dictionary

Sebelum menjalankan query, DBMS perlu mengetahui apakah tabel dan kolom yang disebut benar-benar ada, bagaimana tipenya, dan akses apa yang tersedia. Informasi tentang data ini disimpan dalam **data dictionary atau system catalog**. Isinya mencakup definisi relasi, atribut, constraint, otorisasi, organisasi file, indeks, dan statistik. Catalog menghubungkan struktur dengan pelaksanaan query: compiler memakainya untuk memahami perintah, sedangkan optimizer memakainya untuk menilai alternatif cara mengambil data.

Catalog dapat direpresentasikan sebagai relasi yang juga dikelola DBMS. Statistik jumlah baris dan distinct values adalah perkiraan yang perlu dipelihara; metadata bukan salinan seluruh data pengguna.

### Contoh dan Maknanya

Optimizer melihat Buku memiliki indeks pada penulis dan statistik 500 penulis berbeda. DML compiler juga memakai catalog untuk memastikan kolom penulis memang ada. Statistik usang dapat membuat plan buruk walaupun indeksnya benar.**Jebakan:** Data dictionary bukan indeks pencarian isi setiap atribut; fungsinya mendeskripsikan database.

Sumber: 03 slide 38–39. Soal terkait: Secondary Harus Dense?.

## Search Key dan Metrik Indeks

Indeks membantu DBMS menemukan data melalui nilai yang dicari tanpa selalu memindai seluruh file. Sebuah **index entry** menghubungkan nilai search key dengan pointer menuju record atau bucket yang relevan. Search key dapat berupa satu atribut atau gabungan atribut; istilah ini tidak berarti bahwa nilainya harus unik atau menjadi primary key. Karena indeks menyimpan struktur tambahan, percepatan pencarian selalu disertai kebutuhan ruang dan pekerjaan pemeliharaan ketika data berubah.

Evaluasi indeks mencakup jenis akses yang didukung, waktu akses, insert, delete, dan space overhead. Indeks biasanya lebih kecil daripada data karena menyimpan key/pointer, tetapi bukan ruang gratis. Setiap perubahan pada key/keanggotaan record dapat membutuhkan maintenance.

### Contoh dan Maknanya

Indeks penulis dapat mempunyai satu key “Andrea Hirata” dengan daftar banyak RID. Query berdasarkan penulis terbantu meskipun penulis bukan primary key Buku. Update penulis memerlukan penghapusan entry lama dan penambahan entry baru.**Jebakan:** Jangan menganggap indeks hanya membantu SELECT: ia bisa mempercepat pencarian target UPDATE tetapi juga menambah pekerjaan update.

Sumber: 04 slide 3–6. Soal terkait: Secondary Harus Dense?.

## Clustering dan Secondary Index

Indeks dapat mengikuti urutan fisik file data atau menyediakan jalur pencarian dengan urutan lain. Dalam terminologi slide, **clustering atau primary index** memakai search key yang sejalan dengan urutan file, sedangkan secondary index memakai urutan yang berbeda. Hubungan dengan posisi fisik inilah yang menentukan locality saat banyak record diambil. Satu file tidak dapat sekaligus mengikuti beberapa urutan key yang saling berbeda, sehingga pilihan clustering perlu mengikuti akses yang paling diuntungkan oleh kedekatan record.

Untuk secondary key nonunik, entry dapat menunjuk bucket berisi banyak pointer record. Record yang cocok mungkin tersebar di banyak page, sehingga range yang besar tetap mahal. Clustering index dengan search key bukan primary key dimungkinkan pada konvensi slide; istilah implementasi vendor bisa berbeda.

### Contoh dan Maknanya

Misalkan file pegawai diurutkan berdasarkan dept_name. Dalam terminologi slide, indeks dept_name menjadi clustering index, sedangkan indeks salary menjadi secondary index. Query satu departemen mendapat keuntungan karena record yang cocok berdekatan. Query berdasarkan salary masih dapat menemukan pointer dengan indeks, tetapi record yang ditunjuk mungkin tersebar di banyak page. Jadi, menemukan key dengan cepat belum selalu berarti mengambil seluruh hasil dengan sedikit I/O.**Jebakan:** Primary index pada slide tidak identik dengan constraint PRIMARY KEY.

Sumber: 04 slide 7–8,13; 05 slide 25–26. Soal terkait: Secondary Harus Dense?.

## Dense dan Sparse Index

Tidak semua indeks harus mencatat setiap nilai key. **Dense index** mencakup setiap nilai search key yang muncul, dengan daftar pointer jika banyak record mempunyai nilai sama. Sebaliknya, sparse index hanya mencatat sebagian nilai, misalnya key pertama pada setiap blok. Penghematan sparse index bekerja karena entry yang ditemukan menjadi titik awal untuk menelusuri data terurut di bawahnya. Jadi, perbedaan keduanya perlu dipahami bersama urutan file yang ditunjuk, bukan hanya jumlah entry.

Sparse lookup mencari key indeks terbesar yang ≤ target, lalu menelusuri data dari titik itu. Cara ini bergantung pada file terurut menurut key tersebut. Karena secondary index tidak sejalan dengan urutan data, ia harus dense dalam model slide: kalau sebuah key hilang, tidak ada interval fisik terurut yang dapat di-scan secara aman.

Sparse index memerlukan keterurutan data untuk menelusuri interval setelah predecessor; contoh key disederhanakan. 04 slide 9–13

### Contoh dan Maknanya

Misalkan P1 berisi [2,4,6] dan P2 berisi [8,10,12]. Sparse index cukup menyimpan entry 2 yang menunjuk P1 serta 8 yang menunjuk P2. Untuk mencari 10, DBMS memilih predecessor 8 lalu menelusuri P2 sampai menemukan 10. Cara ini berhasil karena urutan data menjamin lokasi calon hasil. Pada heap yang tidak terurut menurut key tersebut, predecessor 8 tidak memberi jaminan yang sama.**Jebakan:** Dense bukan harus satu entry terpisah per record ketika key berulang; perhatikan representasi pointer bucket.

Sumber: 04 slide 9–13. Soal terkait: Secondary Harus Dense?.

## Multilevel Index

Ketika sebuah indeks membesar, mencari entry di dalam indeks itu sendiri dapat memerlukan banyak pembacaan. **Multilevel index** mengatasinya dengan membuat indeks yang menunjuk blok-blok indeks pada tingkat di bawahnya. Pencarian bergerak dari tingkat atas ke tingkat bawah sampai mencapai pointer data. Karena satu blok indeks dapat menunjuk banyak blok lain, sedikit tingkat dapat menjangkau file yang besar. Prinsip ini menjadi dasar untuk memahami mengapa B+-tree dapat menjaga jalur pencarian tetap pendek.

Insert/delete dapat mengubah batas blok sehingga entry level atas harus ikut dipelihara. Indeks sekuensial statis dapat mengalami overflow; B+-tree mengatasi pertumbuhan dengan split/merge yang mempertahankan keseimbangan.

### Contoh dan Maknanya

Misalkan root menunjuk 100 blok indeks, dan setiap blok indeks menunjuk 100 blok data. Pencarian mengikuti satu jalur melalui root, satu blok indeks, lalu satu blok data, sehingga tidak perlu memindai seluruh 10.000 blok data. Jika root sudah ada di buffer, tahap mengakses root tidak menambah pembacaan disk. Contoh ini membedakan jumlah tingkat yang dilalui dari jumlah I/O fisik yang benar-benar terjadi.**Jebakan:** Jumlah level/node yang dilewati berbeda dari jumlah I/O fisik ketika cache dipertimbangkan.

Sumber: 04 slide 14–15. Soal terkait: Secondary Harus Dense?.

## Struktur dan Pencarian B+-Tree

**B+-tree** mempertahankan jalur pencarian yang teratur ketika data bertambah atau berkurang. Semua leaf berada pada kedalaman yang sama; internal node mengarahkan pencarian, sedangkan leaf menyimpan key dan pointer data. Dengan maksimum n pointer, internal nonroot mempunyai ceil(n/2) sampai n anak dan paling banyak n−1 separator. Leaf nonroot memuat ceil((n−1)/2) sampai n−1 nilai. Root internal sedikitnya mempunyai dua anak, sedangkan root yang sekaligus leaf boleh memuat 0 sampai n−1 nilai.

Dalam contoh unik di buku ini, separator adalah nilai minimum subtree kanan: key yang sama dengan separator turun ke kanan. Range lookup turun sekali ke leaf awal, lalu mengikuti next-leaf sampai batas atas terlewati. Biaya pertumbuhan kedalaman logaritmik karena fanout besar.

Hasil insert contoh latihan dengan maksimum 5 pointer: separator memandu descent, leaf memuat seluruh key. 04 slide 17–23; latihan Indexing:6

### Contoh dan Maknanya

Dengan n=5, sebuah leaf memuat paling banyak 4 nilai dan internal node mempunyai paling banyak 5 anak. Misalkan root [17] memisahkan leaf [2,3,7,11] dari [17,19,23]. Untuk mencari key ≥7 dan <19, pencarian turun ke leaf kiri dan mengambil 7 serta 11, lalu mengikuti link ke leaf kanan untuk mengambil 17. Pencarian berhenti sebelum 19 karena batas atas tidak inklusif. Tidak perlu kembali ke root untuk berpindah leaf.**Jebakan:** Jangan menghitung semua node dalam tree sebagai node yang dikunjungi satu pencarian. Konvensi separator/split harus dinyatakan. Separator internal tidak harus masih ada di leaf; textbook mengizinkan batas pemisah lama yang tetap valid setelah delete. Contoh dan simulator ini memilih memperbarui ke minimum kanan agar mudah ditelusuri.

Sumber: 04 slide 16–21. Soal terkait: B+-Tree dari Pohon Kosong, Range Scan pada Gambar Latihan.

## Penyisipan B+-Tree

Penyisipan pada B+-tree dimulai dengan mencari leaf yang seharusnya memuat key baru, kemudian menyisipkannya sesuai urutan. Jika leaf penuh, **split** membagi isinya menjadi dua leaf dan menyalin key pertama leaf kanan ke parent sebagai separator. Key tersebut tetap berada di leaf karena leaf menyimpan entry data. Jika parent ikut penuh, pemecahan berlanjut ke atas dengan meneruskan separator internal. Tinggi pohon baru bertambah ketika root harus dipecah dan dibuatkan root baru.

Simulator memakai maksimum n pointer, leaf split dengan ceil(n/2) dari n key overflow di kiri. Untuk internal overflow n+1 anak, bagi anak, lalu hitung separator. Key duplikat ditolak di simulator agar fokus pada struktur; indeks nyata dapat menyimpan bucket/RID untuk duplicate.

### Contoh dan Maknanya

Dengan n=5, leaf [2,3,11,17] sudah penuh. Insert 19 membuatnya overflow, sehingga simulator membaginya menjadi [2,3,11] dan [17,19], lalu membuat separator 17 pada root. Setelah urutan insert dilanjutkan dengan 7,29,23,31,5, root menjadi [7,17,29] dan leaf berurutan menjadi [2,3,5], [7,11], [17,19,23], serta [29,31]. Perhatikan bahwa separator pada root tetap mempunyai salinan nilai pada leaf.**Jebakan:** Leaf split menyalin separator; internal split memindahkan batas pemisah. Jangan menghilangkan key data dari leaf.

Sumber: 04 slide 22–23; textbook lokal Bab 14. Soal terkait: B+-Tree dari Pohon Kosong.

## Penghapusan B+-Tree

Penghapusan pada B+-tree harus menjaga agar node tidak terlalu kosong. Setelah entry dihapus dari leaf, periksa kapasitas minimumnya dan separator yang mungkin berubah. Jika terjadi **underflow**, coba meminjam entry dari sibling yang mempunyai parent sama dan masih memiliki surplus, lalu sesuaikan separator parent. Jika sibling juga hanya memenuhi minimum, kedua node digabung melalui merge. Penggabungan mengurangi jumlah anak parent, sehingga pemeriksaan dapat berlanjut ke tingkat atas.

Root dengan satu anak digantikan anak itu sehingga tinggi turun; root leaf kosong sah. Borrow menjaga jumlah node, merge menguranginya. Mengubah batas leaf tanpa memperbarui separator bisa membuat lookup menuju subtree salah.

### Contoh dan Maknanya

Dengan n=4, leaf nonroot minimal memuat 2 nilai. Misalkan root [5] mempunyai leaf [1,2] dan [5,6,7]. Menghapus 2 meninggalkan [1], sehingga leaf kiri underflow. Karena leaf kanan mempunyai surplus, nilai 5 dipinjam dan hasilnya menjadi [1,5] serta [6,7], dengan separator root berubah menjadi 6. Jika leaf kanan sejak awal hanya [5,6], keduanya perlu digabung menjadi [1,5,6] dan root dapat disusutkan.**Jebakan:** Tidak semua delete menyebabkan merge. Tentukan minimum occupancy sebelum memilih tindakan.

Sumber: 04 slide 24–25; textbook lokal Bab 14. Soal terkait: Borrow atau Merge?.

## B+-Tree File Organization

B+-tree dapat dipakai sebagai indeks di atas file data atau sebagai organisasi file data itu sendiri. Pada **B+-tree index**, leaf menyimpan key dan pointer menuju record yang berada di tempat lain. Pada B+-tree file organization, record justru disimpan langsung di leaf. Perbedaan ini memengaruhi akses dan ukuran node: urutan leaf sekaligus menjadi urutan data, tetapi record yang lebih lebar membuat jumlah entry yang muat pada satu leaf lebih sedikit.

Keduanya memakai split/merge, tetapi file organization membayar pemindahan record saat leaf berubah. Secondary index di atas file ini harus memakai identitas record yang tetap valid atau diperbarui sesuai desain.

### Contoh dan Maknanya

Jika record buku 200 byte sedangkan key+RID 20 byte, leaf file organization menampung jauh lebih sedikit entri daripada leaf index pada ukuran page sama. Pencarian file organization langsung mencapai data di leaf; indeks terpisah masih perlu menuju page record.**Jebakan:** Jangan memakai kapasitas leaf pointer-only untuk menghitung leaf yang menyimpan record penuh.

Sumber: 04 slide 26–27. Soal terkait: Secondary Harus Dense?.

## Hash Index dan Hash File

Hashing memilih bucket dengan menghitung **h(key)**, sehingga pencarian equality dapat langsung menuju kelompok lokasi yang relevan. Pada hash index, bucket berisi entry atau pointer; pada hash file, bucket berisi record datanya. Beberapa key dapat menghasilkan bucket yang sama, dan keadaan ini disebut collision. Collision masih wajar selama ada ruang, tetapi bucket yang penuh memerlukan overflow chain atau mekanisme penyesuaian. Karena hasil hash tidak menjaga urutan key, mekanisme ini tidak memberi jalur rentang seperti B+-tree.

Static hashing mempertahankan jumlah bucket; dynamic hashing menyesuaikan struktur ketika data tumbuh. Distribusi hash yang merata menurunkan panjang chain, tetapi key popular/duplikat dapat tetap menimbulkan skew. Hash cocok untuk equality, tidak mempertahankan urutan bagi range atau ORDER BY.

### Contoh dan Maknanya

Misalkan fungsi hash adalah x mod 8 dan setiap bucket menampung 3 entry. Key 3,11,19 semuanya masuk bucket 3 dan masih tepat memenuhi kapasitas. Ketika 27 datang, hasil hash-nya juga 3, tetapi bucket tersebut sudah penuh sehingga diperlukan penanganan overflow. Sebaliknya, 17 masuk bucket 1. Perhitungan ini menunjukkan mengapa collision belum tentu menimbulkan overflow, dan mengapa kedekatan nilai key tidak dipertahankan oleh hash.**Jebakan:** “O(1) rata-rata” bukan jaminan satu I/O atau bebas overflow.

Sumber: 04 slide 28–35. Soal terkait: Hash Bucket dan Overflow.

## Bitmap Index

**Bitmap index** merepresentasikan keanggotaan record melalui deretan bit. Untuk setiap nilai atribut, bit pada posisi suatu record bernilai 1 jika record tersebut mempunyai nilai itu. Ketika query menggabungkan beberapa kondisi, DBMS dapat melakukan operasi AND atau OR pada bitmap sebelum mengambil record hasil. Posisi bit harus selalu mengacu pada record yang sama agar kombinasi tersebut bermakna. Cara ini memudahkan pemahaman filter analitik yang menggabungkan beberapa kategori.

Sangat berguna untuk atribut sedikit nilai berbeda dalam workload analitik. Cardinality tinggi menghasilkan banyak bitmap; update konkuren juga dapat menambah contention/maintenance tergantung implementasi. Karena itu, “nilai sedikit” saja belum cukup tanpa memperhatikan read/write workload.

### Contoh dan Maknanya

Misalkan bitmap untuk departemen IF adalah 1010 dan bitmap status aktif adalah 1100, dengan setiap posisi mewakili record yang sama. Kondisi IF AND aktif menghasilkan 1000, sehingga hanya record pertama memenuhi keduanya. Jika kondisinya IF OR aktif, hasilnya 1110, sehingga tiga record pertama memenuhi sedikitnya satu kondisi. DBMS kemudian mengambil record pada posisi bit 1 dari bitmap hasil.**Jebakan:** Bitmap bukan selalu pilihan terbaik bagi kolom jenis kelamin pada OLTP dengan update sangat sering.

Sumber: 04 slide 36–37. Soal terkait: Secondary Harus Dense?.

## Definisi Indeks SQL

Perintah **CREATE INDEX** meminta DBMS menyediakan jalur akses tambahan pada kolom yang dipilih, sedangkan CREATE UNIQUE INDEX juga membatasi duplikasi menurut aturan DBMS. Untuk indeks komposit, urutan atribut membentuk urutan leksikografis, sehingga pemilihan posisi kolom memengaruhi pencarian yang terbantu. Jangan berhenti pada hafalan sintaks: hubungkan indeks yang dibuat dengan predicate query yang akan memakainya. Access method bawaan dan hubungan PRIMARY KEY dengan indeks dapat berbeda antarproduk DBMS.

Pada B-tree (sid,tanggal), nilai sid yang sama dikelompokkan dan tanggal terurut di dalamnya. Ini cocok untuk sid equality lalu tanggal range. Predicate tanggal saja tidak memanfaatkan prefix sid dengan cara yang sama; optimizer tertentu mempunyai teknik tambahan, tetapi jangan menganggap semua kombinasi otomatis efisien.

### Contoh dan Maknanya

SQLCREATE INDEX idx_pending_sid_date ON SUPPLY_PENDING(SID, ORDERDATE);**Lihat Teks dan LaTeX**

```
CREATE INDEX idx_pending_sid_date
ON SUPPLY_PENDING(SID, ORDERDATE);
```

```

```

Indeks ini mengurutkan entry berdasarkan SID lebih dahulu, lalu ORDERDATE di dalam SID yang sama. Karena itu, query dengan SID=7 dan ORDERDATE pada rentang tertentu dapat menelusuri satu rentang key yang berdekatan. Jika query hanya membatasi tanggal tanpa SID, susunan tersebut belum tentu menyediakan jalur yang sama efektifnya.

**Jebakan:** Indeks pada (A,B) tidak sama dengan dua indeks terpisah A dan B, dan urutan key memengaruhi akses.

Sumber: 04 slide 38; 05 slide 27–35. Soal terkait: Secondary Harus Dense?.

## Tabel Perbandingan Storage dan Indeks

Untuk memilih penyimpanan dan indeks, mulailah dari tiga pertanyaan: di media apa data disimpan, bagaimana record ditata, dan melalui jalur apa record dicari. Ketiga keputusan ini saling melengkapi. Sebuah tabel dapat berada di SSD, memakai organisasi heap, dan mempunyai secondary B+-tree index sekaligus. Tabel berikut mencakup jenis serta klasifikasi yang dibahas dalam materi kelas.

### Inti Pareto untuk Memilih

Pertahankan data yang sering dipakai di memori jika bermanfaat; dekatkan record yang sering dibaca bersama; gunakan B+-tree ketika membutuhkan equality sekaligus range, hash ketika akses utamanya equality, dan bitmap ketika banyak filter kategori perlu digabung. Setiap percepatan read perlu dibandingkan dengan ruang tambahan dan pekerjaan write yang ditimbulkannya.

Geser tabel ke samping jika seluruh kolom belum terlihat. Kolom penggunaan membantu menghubungkan kelebihan dan kekurangan dengan workload.

### Media Penyimpanan Fisik

Urutan pada hierarki slide bergerak dari cache yang sangat cepat dan kecil menuju media arsip berkapasitas besar dengan akses lebih lambat. Volatile berarti isi hilang ketika daya terputus; nonvolatile berarti isi dapat bertahan tanpa daya. Ketahanan terhadap kehilangan daya berbeda dari ketahanan terhadap kerusakan perangkat.

| Jenis | Karakter Utama | Kelebihan | Kekurangan | Penggunaan yang Sesuai |
| --- | --- | --- | --- | --- |
| Cache | Cache berada dekat dengan prosesor dan bersifat volatile. | Cache mempercepat akses ke data atau instruksi yang berulang kali dibutuhkan CPU. | Kapasitasnya kecil dan biaya per byte relatif tinggi. Isinya tidak menjadi penyimpanan permanen database. | Cache mendukung pekerjaan prosesor pada data yang sedang aktif digunakan. |
| Main Memory / RAM | RAM menampung buffer page dan state operator selama eksekusi; RAM biasa bersifat volatile. | Akses jauh lebih cepat daripada disk. Page yang masih di buffer dapat dipakai ulang tanpa I/O disk baru. | Kapasitas terbatas dan lebih mahal per byte dibanding penyimpanan sekunder. Perubahan yang hanya berada di RAM belum otomatis durable. | RAM sesuai untuk buffer data yang sering diakses, hash table join, sorting, dan state transaksi. |
| Flash Memory / SSD | SSD memakai flash nonvolatile tanpa head dan platter yang bergerak. | SSD tidak membayar seek time atau rotational latency, sehingga random read dan lookup indeks lebih murah daripada pada HDD. | Flash memerlukan erase-before-rewrite, pemetaan FTL, garbage collection, dan pengelolaan keausan. Random I/O tetap mempunyai overhead. | SSD sesuai untuk database persisten dengan banyak akses acak dan kebutuhan latency rendah. |
| Magnetic Disk / HDD | HDD menyimpan data secara nonvolatile pada platter dengan akses mekanis. | HDD menyediakan kapasitas besar dengan biaya per byte relatif rendah. Transfer berurutan memanfaatkan posisi head dengan baik. | Random I/O membayar seek dan rotational latency. Banyak lookup ke page yang berjauhan dapat menjadi bottleneck. | HDD sesuai untuk penyimpanan persisten besar dan workload yang mendapat manfaat dari scan berurutan atau locality. |
| Optical Disk | Media optik berada pada lapisan penyimpanan sekunder/tersier dalam hierarki slide. | Data bertahan tanpa daya dan media dapat dilepas untuk penyimpanan atau distribusi arsip. | Akses dan pembaruan kurang sesuai untuk transaksi intensif. Kemampuan menulis ulang bergantung pada jenis media optik. | Media optik lebih sesuai untuk arsip atau distribusi data yang jarang diperbarui daripada untuk buffer transaksi aktif. |
| Magnetic Tape | Tape menyimpan data nonvolatile dengan pola akses yang terutama berurutan. | Tape menyediakan kapasitas arsip besar dan mendukung transfer berurutan untuk backup dalam jumlah besar. | Menemukan bagian data tertentu memerlukan waktu memosisikan tape. Akses acak kecil kurang sesuai untuk query interaktif. | Tape sesuai untuk backup dan arsip yang jarang diakses serta dapat dipulihkan secara berurutan. |

Sumber: 03 slide 6–11 dan 03 slide 41–56. Perbandingan merupakan sintesis karakter media; hierarki bukan daftar harga atau benchmark hardware terkini. Lihat Hierarki Media Penyimpanan dan Blok dan Buffer.

### Format Record dan Organisasi File

Format record mengatur isi di dalam page, sedangkan organisasi file mengatur penempatan record antarpages. Fixed-length dan slotted page karena itu tidak berkompetisi pada tingkat yang sama dengan heap atau sequential file. Keuntungan utama organisasi file biasanya berasal dari operasi yang dibuat lebih sederhana atau record terkait yang dibuat lebih berdekatan.

| Jenis | Cara Menyimpan | Kelebihan | Kekurangan | Penggunaan yang Sesuai |
| --- | --- | --- | --- | --- |
| Fixed-Length Record | Setiap record menempati slot dengan ukuran yang sama. | Posisi record dapat dihitung langsung. Free list memungkinkan slot hasil delete dipakai ulang tanpa memindahkan semua record. | Slot tetap dapat membuang ruang untuk data yang panjangnya bervariasi. Pemindahan record saat delete dapat memerlukan pembaruan pointer. | Format ini sesuai ketika ukuran record tetap dan kesederhanaan pengalamatan diutamakan. |
| Variable-Length Record / Slotted Page | Record dapat berbeda panjang; directory slot menyimpan offset dan length. | Ruang mengikuti kebutuhan data. Compaction di dalam page cukup mengubah offset slot sehingga identitas page–slot dapat tetap. | Directory dan metadata memakan ruang. Record yang membesar dapat memerlukan compaction atau mekanisme perpindahan lintas page. | Format ini sesuai untuk atribut panjang variabel dan page yang perlu dirapikan tanpa mengubah semua referensi record. |
| Heap File | Record ditempatkan pada page yang mempunyai ruang tanpa menjaga urutan search key. | Insert relatif sederhana karena sistem tidak perlu menyediakan posisi terurut di tengah file. | Pencarian berdasarkan key memerlukan scan jika tidak ada indeks. Susunan file tidak memberi ordering untuk range. | Heap sesuai untuk insert yang sering dan akses melalui scan atau secondary index. |
| Sequential File | Record mengikuti urutan search key, dengan overflow jika penyisipan tidak muat pada posisi yang sesuai. | Scan terurut dan range memperoleh locality yang baik karena record terkait berdekatan. | Insert di tengah dapat menambah overflow. Pertumbuhan overflow menurunkan locality sehingga reorganisasi berkala mungkin diperlukan. | Organisasi ini sesuai untuk pembacaan berurutan atau rentang pada satu key yang dominan. |
| Multitable Clustering | Record dari beberapa tabel yang berkaitan ditempatkan berdekatan. | Join pada kelompok yang sama dapat membutuhkan lebih sedikit page karena data yang diminta bersama ikut terbaca. | Scan satu tabel saja dapat membawa ruang milik tabel lain. Insert dan perubahan kelompok lebih sulit ketika ruang berdekatan habis. | Organisasi ini sesuai ketika aplikasi sering mengambil parent beserta record child-nya. |
| B+-Tree File Organization | Leaf pohon menyimpan record data secara langsung dan mengikuti urutan key. | Data tetap terkelompok saat insert/delete melalui perubahan lokal. Equality dan range langsung mencapai record pada leaf. | Record lebih lebar daripada key–pointer sehingga kapasitas leaf berkurang. Split, merge, dan ruang kosong minimum menambah overhead. | Organisasi ini sesuai ketika akses terurut pada key dominan perlu dipertahankan pada data yang berubah. |
| Hash File Organization | Fungsi hash menentukan bucket yang langsung menyimpan record data. | Pencarian, insert, dan delete berdasarkan equality dapat langsung menuju bucket yang relevan. | Collision dan overflow menambah penelusuran. Hash tidak menjaga urutan sehingga tidak menyediakan jalur range yang efisien. | Organisasi ini sesuai ketika akses berdasarkan nilai key persis mendominasi. |

Sumber: 03 slide 19–24 dan 32–37; 04 slide 26–27 dan 33–35. Penjelasan terperinci tersedia pada format record, heap, sequential, multitable clustering, dan B+-tree file organization.

### Jenis dan Klasifikasi Indeks

Klasifikasi berikut dapat berlaku bersamaan pada satu indeks. B+-tree menjelaskan struktur; secondary menjelaskan hubungannya dengan urutan data; dense menjelaskan cakupan entry; composite menjelaskan jumlah atribut key; unique menjelaskan pembatasan duplikasi. Karena itu, sebuah indeks dapat berupa secondary B+-tree yang dense, composite, dan unique sekaligus. Primary index pada terminologi slide berarti clustering index, sehingga search key-nya tidak harus PRIMARY KEY.

Contoh berikut adalah skenario database realistis yang disusun untuk menjelaskan mekanisme pada slide, bukan hasil benchmark. Tidak sesuai berarti syarat struktur tidak terpenuhi, hasil yang dibutuhkan tidak didukung, atau biaya indeks tidak sebanding dengan workload; kondisi dan asumsi masing-masing dijelaskan pada barisnya.

| Jenis / Klasifikasi | Prinsip Utama | Kelebihan | Kekurangan | Contoh Penggunaan yang Sesuai | Contoh Penggunaan yang Tidak Sesuai |
| --- | --- | --- | --- | --- | --- |
| Ordered Index / Indexed-Sequential | Entry indeks terurut menurut search key; indexed-sequential menggabungkan file sequential dengan primary index. | Ordering mendukung equality dan pencarian rentang, serta membantu menemukan awal scan berurutan. | Pada indexed-sequential yang tumbuh, overflow dapat merusak locality dan memerlukan reorganisasi seluruh file. | Pada database keuangan, file MutasiRekening diurutkan berdasarkan tanggal. Indeks terurut membantu mengambil mutasi satu bulan dan menampilkannya berurutan tanpa mencari setiap record secara terpisah. | Pada varian indexed-sequential, database log menerima banyak kejadian terlambat yang tanggalnya berada di tengah file. Insert terus-menerus membentuk overflow; jika reorganisasi sulit dijadwalkan, B+-tree lebih sesuai untuk mempertahankan akses terurut. |
| Primary / Clustering Index | Search key indeks mengikuti urutan fisik/sequential file data pada model slide. | Banyak record yang cocok dapat diambil dari page berdekatan. Sparse index dapat dipakai jika syarat keterurutan terpenuhi. | File hanya mempunyai satu urutan fisik utama. Memelihara urutan itu dapat menambah pekerjaan insert dan update. | Pada database toko, Pesanan ditata menurut pasangan pelanggan_id dan tanggal. Halaman riwayat yang mengambil banyak pesanan seorang pelanggan dalam rentang tanggal memperoleh record yang berdekatan. | Menjadikan UUID acak sebagai urutan clustering pada Pesanan kurang sesuai jika hampir semua laporan membaca pesanan per tanggal. UUID tidak mengelompokkan rentang tanggal; pilih urutan fisik yang mengikuti akses dominan, lalu pertimbangkan indeks tambahan untuk UUID. |
| Secondary / Non-Clustering Index | Indeks menyediakan urutan pencarian yang berbeda dari urutan file data. | Query memperoleh access path tambahan tanpa perlu mengubah satu urutan fisik utama tabel. | Dalam model slide, indeks harus dense. Pointer hasil dapat menuju banyak page acak, dan setiap indeks menambah maintenance. | Pada database pelanggan yang file datanya mengikuti id_pelanggan, secondary index pada email membantu halaman login menemukan satu pelanggan tanpa mengubah urutan file utama. | Pada tabel Pelanggan yang sangat besar, mengambil alamat lengkap semua pelanggan berstatus aktif, ketika 95% pelanggan aktif, dapat memicu lookup ke hampir semua page. Secondary index status tidak otomatis mengalahkan scan tabel untuk permintaan ini. |
| Dense Index | Setiap nilai search key yang muncul tercakup dalam entry, dengan daftar pointer jika key berulang. | Lokasi record untuk setiap key yang ada dapat ditemukan melalui entry yang tersedia. | Entry dan pointer mengambil lebih banyak ruang daripada sparse index serta menambah pekerjaan insert/delete. | Pada database kampus, file Mahasiswa ditata menurut program studi, tetapi pencarian administrasi memakai NIM. Dense secondary index harus mencakup setiap NIM agar mahasiswa mana pun dapat ditemukan meskipun record-nya tersebar. | Pada arsip Mutasi yang sudah terurut menurut id_mutasi, membuat dense index pada setiap nilai ID hanya untuk laporan yang selalu membaca seluruh arsip menambah ruang dan maintenance tanpa mengurangi scan. Sparse index dapat cukup untuk akses rentang sesekali; scan penuh bahkan dapat tidak memerlukan indeks. |
| Sparse Index | Hanya sebagian nilai key dicatat, misalnya key pertama setiap blok; pencarian dilanjutkan dari predecessor. | Ruang indeks dan maintenance entry biasanya lebih kecil daripada dense index. | File harus terurut menurut key yang sama. Setelah menemukan entry, sistem masih perlu menelusuri sebagian data. | Pada arsip Faktur yang terurut menurut nomor_faktur, simpan nomor terkecil setiap blok. Untuk mencari faktur 1057, cari entry pendahulunya lalu telusuri blok yang ditunjuk sampai record ditemukan. | Pada heap Pelanggan yang tidak terurut menurut nama, mencatat hanya satu nama per blok tidak menjamin pelanggan bernama tertentu ditemukan. Sparse index model slide memerlukan file terurut menurut search key yang sama; untuk pencarian alternatif ini gunakan dense secondary index. |
| Multilevel Index | Indeks tingkat atas menunjuk blok indeks di bawahnya sampai mencapai data. | Indeks besar dapat dicari melalui sedikit tingkat tanpa memindai seluruh entry. Tingkat atas yang di-buffer mengurangi I/O fisik. | Setiap tingkat mengambil ruang dan ikut dipelihara ketika batas blok berubah. Model statis masih dapat mengalami overflow. | Pada database kependudukan dengan puluhan juta entry NIK, indeks tingkat bawah terlalu besar untuk RAM. Tingkat atas yang lebih kecil mengarahkan pencarian ke blok indeks yang relevan sehingga tidak perlu memindai seluruh indeks. | Pada tabel KodeStatus yang hanya memuat lima baris dan muat dalam satu page, membangun beberapa tingkat indeks menambah struktur dan maintenance tanpa kebutuhan pencarian bertingkat. Scan satu page atau indeks sederhana sudah memadai. |
| B+-Tree Index | Pohon seimbang menyimpan key–pointer pada leaf yang saling terhubung dan separator pada internal node. | Equality dan range didukung; split, borrow, serta merge menyesuaikan pertumbuhan secara lokal tanpa reorganisasi seluruh file. | Pointer, node yang tidak penuh, dan perubahan struktur menambah ruang serta biaya write. Mengambil record tetap dapat memerlukan akses ke file data. | Pada database e-commerce, B+-tree Pesanan(pelanggan_id,tanggal) melayani riwayat pelanggan pada rentang tanggal serta keluaran terurut. Data tetap dapat bertambah melalui split lokal. | Menambahkan B+-tree pada kolom payload log berukuran besar yang tidak pernah dipakai filter, join, atau pengurutan tidak membantu query yang ada. Setiap insert log justru ikut memelihara key yang lebar dan menghabiskan ruang. |
| Hash Index | Fungsi hash memetakan key ke bucket berisi entry dan pointer record. | Equality dapat langsung menuju bucket relevan tanpa menelusuri urutan key. | Collision dan overflow memperpanjang pencarian. Struktur tidak menyediakan ordering untuk range atau ORDER BY. | Pada database kepegawaian, pencarian Perjalanan_dinas.timestamp selalu meminta waktu yang persis sama. Hash index dapat mengarahkan equality lookup langsung ke bucket timestamp itu, termasuk beberapa record dengan timestamp yang sama. | Pada database yang sering meminta perjalanan selama satu minggu atau mengurutkannya dari tanggal paling baru, hash timestamp tidak menyediakan urutan key. Gunakan ordered index seperti B+-tree jika range dan ordering tersebut dominan. |
| Static Hashing | Jumlah bucket ditetapkan ketika struktur dibuat. | Pengelolaan bucket sederhana jika ukuran data dapat diperkirakan dan relatif stabil. | Pertumbuhan dapat membentuk overflow chain; alokasi berlebihan membuang ruang. Perubahan besar mungkin memerlukan pembangunan ulang. | Pada database referensi kurs tetap yang jumlah kode mata uangnya kecil dan relatif stabil, pencarian berdasarkan kode dapat memakai bucket yang jumlahnya ditetapkan sejak awal. Kapasitas dan distribusi bucket dapat diperkirakan. | Pada database aktivitas pengguna yang bertambah dari ribuan menjadi ratusan juta key, jumlah bucket awal yang tetap dapat menimbulkan overflow chain panjang. Static hashing kurang sesuai bila pertumbuhan sebesar itu tidak diikuti pembangunan ulang atau kapasitas yang memadai. |
| Dynamic Hashing | Struktur hashing menyesuaikan jumlah bucket ketika data bertambah. | Penyesuaian bucket mengurangi ketergantungan pada perkiraan ukuran awal dan dapat mengurangi overflow berkepanjangan. | Penambahan bucket memerlukan redistribusi key dan pengelolaan struktur tambahan; range tetap tidak mendapat ordering. | Pada database registrasi perangkat IoT, jumlah device_id terus bertambah dan sulit diprediksi, sedangkan akses utama mencari satu device_id persis. Dynamic hashing dapat menambah bucket dan mendistribusikan ulang key ketika struktur berkembang. | Pada database sensor yang kebutuhan utamanya mengambil pembacaan berdasarkan rentang waktu, dynamic hash pada waktu tetap tidak menyediakan ordering. Kemampuan menambah bucket mengatasi pertumbuhan, tetapi tidak mengubah hash menjadi jalur range; B+-tree pada waktu lebih sesuai. |
| Bitmap Index | Setiap nilai kategori mempunyai vektor bit; posisi bit mengacu pada record yang sama. | AND, OR, dan NOT menggabungkan banyak kondisi dengan operasi bit. Penghitungan hasil dapat dilakukan melalui bitmap. | Banyak distinct values menambah bitmap. Perubahan data menuntut pemeliharaan bit, sehingga pola analitik dan pola write perlu dipertimbangkan. | Pada data warehouse Penjualan dengan atribut wilayah dan kanal_penjualan yang nilainya terbatas, laporan menggabungkan filter wilayah Jawa Barat dan kanal online. Bitmap dapat menggabungkan kedua himpunan record dengan operasi AND, terutama jika pembaruan dilakukan secara batch. | Pada tabel Pesanan operasional yang statusnya berubah terus oleh banyak transaksi konkuren, bitmap pada status dapat menambah maintenance dan kontensi, bergantung implementasi. Low cardinality saja belum cukup untuk membenarkan bitmap; evaluasi pola write dan alternatif B+-tree. |
| Composite Index | Satu search key terdiri atas beberapa atribut; pada ordered index urutannya leksikografis. | Filter gabungan dapat memakai satu jalur pencarian, dan urutan key dapat membantu kebutuhan ordering yang sesuai. | Urutan kolom memengaruhi manfaat. Indeks (SID,ORDERDATE) belum tentu sama efektifnya untuk ORDERDATE saja; key lebih lebar juga menambah ruang. | Pada database pengadaan, ordered composite index SUPPLY(SID,ORDERDATE) cocok untuk permintaan pesanan satu supplier pada rentang tanggal. Equality pada SID mempersempit bagian indeks, lalu ORDERDATE membatasi rentangnya. | Mengandalkan indeks (SID,ORDERDATE) saja untuk laporan semua supplier pada satu rentang ORDERDATE kurang sesuai untuk pencarian range langsung karena kolom pertama tidak dibatasi. Indeks dengan ORDERDATE di depan lebih cocok untuk pola ini; optimizer tertentu mungkin tetap memakai scan atau skip-scan pada indeks lama. |
| Unique Index | Indeks juga menegakkan pembatasan duplikasi key sesuai aturan DBMS. | Pencarian didukung sekaligus menjaga keunikan kombinasi nilai yang didefinisikan. | Write perlu memeriksa keunikan dan memperbarui indeks. Jenis struktur serta aturan NULL bergantung pada DBMS. | Pada database akun, aturan bisnis menyatakan satu alamat email hanya boleh dimiliki satu akun. Unique index pada email yang diwajibkan terisi membantu lookup sekaligus menolak dua akun dengan email sama; aturan normalisasi huruf email harus ditetapkan. | Pada database toko, memberi UNIQUE pada Pesanan.pelanggan_id akan menolak pesanan kedua dari pelanggan yang sama. Yang unik semestinya id_pesanan atau kombinasi yang benar-benar unik menurut aturan bisnis; foreign key pelanggan tidak otomatis unik. |

Sumber: 04 slide 3–16, 04 slide 18–38, dan materi Definisi Indeks SQL. Rincian pilihan composite dan biaya maintenance juga dibahas pada Pemilihan dan Pemeliharaan Indeks. Kelebihan dan kekurangan disimpulkan dari mekanisme pada slide; tidak ada satu struktur yang selalu menang untuk semua workload.

### Contoh Memakai Tabel untuk Menjawab Soal

Jika query meminta pesanan milik SID tertentu dalam rentang ORDERDATE, ordered composite index (SID,ORDERDATE) menjadi kandidat karena equality pada SID diikuti range tanggal. Hash pada SID saja dapat mempersempit supplier, tetapi tanggal masih harus disaring dan hasil belum terurut. Jika query menggabungkan kategori dengan sedikit nilai berbeda, bitmap dapat lebih relevan. Pada setiap pilihan, sebutkan juga banyaknya hasil dan frekuensi update agar alasan Anda lengkap.

**Soal terkait:** UTS 2020/2021 no. 2b(i–iii) meminta memilih indeks untuk nama_departemen, besaran_gaji, dan timestamp; UTS 2019/2020 no. 1b membandingkan situasi B+-tree dan bitmap; UTS 2020/2021 no. 2a menanyakan secondary dense dan bitmap; Google Docs, Indexing no. 6 membandingkan konstruksi B+-tree dengan hash. Untuk media dan buffer, gunakan UTS 2020/2021 no. 2d(i).

## Soal dan Pembahasan Storage and File Structure; Indexing

### Soal Asli dan Pola M2

5 Soal Bundel · 7 Soal atau Kelompok Soal Google Docs

Pemilihan indeks muncul pada ketiga UTS, sedangkan perubahan B+-tree muncul pada dua UTS. Mulailah dari alasan pemilihan ordered index, hash, dan bitmap, lalu latih insert/delete dengan kapasitas node yang dinyatakan. Lima soal pilihan mencakup pertimbangan penggunaan, desain indeks dari workload, dense/secondary, dan perubahan pohon.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UTS 2020/2021 · No. 2a(i–ii)Secondary Dense dan Bitmap**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2a(i–ii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tipe index tuning. i. Apa yang dimaksud dengan secondary index, dan kenapa harus dense? ii. Jelaskan pada situasi data/tabel/field seperti apa Bitmap index digunakan?**Yang Dilatih.** Soal menggabungkan alasan struktural secondary index harus dense pada model slide dengan pemilihan bitmap berdasarkan karakter data. Ini melanjutkan pola pemilihan indeks pada dua UTS terdahulu.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Sparse index mengandalkan file yang terurut menurut search key indeks tersebut. DBMS mencari predecessor dari target, lalu menelusuri interval fisik yang dimulai dari entry itu untuk menemukan hasil. Pada secondary index, urutan key indeks berbeda dari urutan file data, sehingga key yang tidak memiliki entry tidak mempunyai titik scan terurut yang menjamin semua record ditemukan. Karena itu, setiap nilai key perlu tercakup dalam model slide, misalnya melalui satu entry dengan bucket seluruh RID untuk nilai duplikat.

**ii. Bitmap:** pilih untuk atribut berkardinalitas rendah yang sering difilter bersama pada analitik read-heavy, misalnya status dan kategori. AND/OR pada bitset mempermudah penggabungan predicate. Banyak write konkuren memperbesar maintenance dan kontensi.

**UTS 2020/2021 · No. 2b(i–iii)Indeks pada Basis Data Kepegawaian**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2b(i–iii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diberikan cuplikan relasi basisdata kepegawaian dari perusahaan BukaPedia. Karyawan = (id_karyawan, nama, tanggal_bergabung, nama_departemen) Departemen = (nama_departemen, no_ruangan, anggaran) Gaji = (id_karyawan, tanggal_gaji, besaran_gaji) Perjalanan_dinas = (id_karyawan, timestamp, kota_tujuan, keperluan) Asumsi: • Perusahaan tersebut memiliki jumlah karyawan yang sangat banyak, sehingga penggunaan indeks pada basisdatanya menjadi penting. • Sering dilakukan query dengan kondisi pada atribut Perjalanan_dinas.timestamp sama dengan waktu tertentu. Tentukan jenis indeks yang cocok untuk atribut-atribut berikut, dan berikan alasannya. i. Karyawan.nama_departemen ii. Gaji.besaran_gaji iii. Perjalanan_dinas.timestamp**Yang Dilatih.** UTS terbaru dalam bundel: latih alasan pemilihan indeks serta hasil perubahan state pohon. Soal 2019/2020 melengkapi variasi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i. Karyawan.nama_departemen.** Bitmap layak jika jumlah departemen sedikit dibanding jumlah karyawan dan atribut jarang berubah, terutama untuk analitik. Jika workload OLTP mempunyai banyak update konkuren atau jumlah departemen tinggi, secondary B+-tree lebih aman sebagai alternatif. Sumber tidak memberi cardinality departemen atau frekuensi update, sehingga jawaban harus menyatakan asumsi ini.

**ii. Gaji.besaran_gaji.** Pilih secondary B+-tree untuk pencarian range, misalnya gaji antara dua batas atau gaji di atas nilai tertentu. Nilainya tidak menentukan urutan fisik tabel pada skema yang diberikan. Jika hanya equality yang dibutuhkan, hash juga mungkin, tetapi workload range adalah alasan kuat memilih ordered index.

**iii. Perjalanan_dinas.timestamp.** Hash index cocok karena sumber secara eksplisit menyebut equality pada timestamp tertentu. Search key timestamp tidak harus unik; bucket dapat menunjuk beberapa record dengan waktu sama. Jika aplikasi juga sering memakai rentang waktu atau ORDER BY timestamp, pertimbangkan B+-tree sebagai pengganti. Setiap pilihan harus dikaitkan dengan predicate, cardinality, dan maintenance.

**UTS 2020/2021 · No. 2c(i–iii)Insert dan Delete B+-Tree Terbaru**

Buka bundel · PDF 9

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 2c(i–iii) · halaman fisik PDF 9 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diberikan sebuah B⁺Tree indeks dengan maximum degree = 3. Pada awalnya, B⁺Tree merupakan sebuah tree yang kosong. Selanjutnya, dilakukan insert data dalam sekuens S1 dan kemudian S2. Insert data suatu sekuens dilakukan secara terurut dari elemen pertama ke elemen terakhir. S1 = { a, f, j, m, r, t, v, x, z } S2 = { g, n, w, y } i. Gambarkan B⁺Tree ketika data pada sekuens S1 selesai di-insert. ii. Gambarkan B⁺Tree jika setelah penyisipan data pada S1, dilakukan penyisipan data pada S2. iii. Gambarkan B⁺Tree setelah “x” dihapus.**Yang Dilatih.** UTS terbaru dalam bundel: latih alasan pemilihan indeks serta hasil perubahan state pohon. Soal 2019/2020 melengkapi variasi.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan maksimum tiga pointer internal dan dua key leaf, separator minimum subtree kanan, serta split tiga key leaf menjadi dua key di kiri dan satu di kanan. Ini satu hasil sah di bawah konvensi tersebut.

### i. Setelah S1

NotasiRoot [r] Level 1: [j] | [v,z] Leaf: [a,f] -> [j,m] -> [r,t] -> [v,x] -> [z]**Lihat Teks dan LaTeX**

```
Root [r]
Level 1: [j] | [v,z]
Leaf: [a,f] -> [j,m] -> [r,t] -> [v,x] -> [z]
```

```

```

Subtree kiri root mempunyai dua leaf pertama; subtree kanan tiga leaf sisanya.

### ii. Setelah S2

NotasiRoot [r] Level 1: [j] | [x] Level 2: [g] | [n] | [v] | [z] Leaf: [a,f] -> [g] -> [j,m] -> [n] -> [r,t] -> [v,w] -> [x,y] -> [z]**Lihat Teks dan LaTeX**

```
Root [r]
Level 1: [j] | [x]
Level 2: [g] | [n] | [v] | [z]
Leaf: [a,f] -> [g] -> [j,m] -> [n] -> [r,t] -> [v,w]
      -> [x,y] -> [z]
```

```

```

Setiap node level 2 mempunyai dua leaf berurutan. Node [j] menaungi [g],[n]; node [x] menaungi [v],[z]. Insert w memecah leaf [v,x], kemudian internal yang penuh, lalu root lama; tinggi pohon bertambah satu. Insert y kemudian mengisi leaf [x] menjadi [x,y].

### iii. Setelah x Dihapus

NotasiRoot [r] Level 1: [j] | [y] Level 2: [g] | [n] | [v] | [z] Leaf: [a,f] -> [g] -> [j,m] -> [n] -> [r,t] -> [v,w] -> [y] -> [z]**Lihat Teks dan LaTeX**

```
Root [r]
Level 1: [j] | [y]
Level 2: [g] | [n] | [v] | [z]
Leaf: [a,f] -> [g] -> [j,m] -> [n] -> [r,t] -> [v,w]
      -> [y] -> [z]
```

```

```

Leaf [x,y] menjadi [y], masih memenuhi minimum satu key untuk degree 3. Karena itu tidak perlu borrow/merge. Separator pada ancestor yang tadinya x diperbarui menjadi y. Bila separator dibiarkan sebagai batas lama yang tetap valid menurut konvensi lain, nyatakan konvensi tersebut; pembahasan ini memilih minimum subtree kanan secara konsisten.

**UTS 2019/2020 · No. 1bB+-Tree dan Bitmap**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 1b · halaman fisik PDF 7 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Jelaskan pada situasi data/tabel/field seperti apa indeks berikut cocok digunakan. i. Indeks B⁺Tree ii. Bitmap**Yang Dilatih.** Pasangan ini menguji perbedaan struktur terurut dan representasi bit. Bandingkan jenis predicate, cardinality, dan intensitas update berdasarkan workload.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i. B+-tree.** Cocok untuk search key yang sering dipakai untuk equality, range, MIN/MAX, atau urutan. Banyak nilai berbeda dan pertumbuhan data masih ditangani dengan tinggi pohon yang rendah; update memerlukan split/merge serta maintenance. Contohnya transaksi berdasarkan tanggal atau pelanggan dan tanggal.

**ii. Bitmap.** Cocok untuk atribut dengan sedikit nilai berbeda pada workload analitik yang banyak menggabungkan predicate, misalnya status, wilayah, dan kategori. Bitset dapat dikombinasikan dengan AND/OR. Update sering dan konkurensi tinggi dapat menambah biaya serta kontensi; indeks bukan dipilih hanya dari cardinality tanpa memperhatikan workload.

**UTS 2019/2020 · No. 1dInsert dan Delete B+-Tree**

Buka bundel · PDF 7

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2019/2020 · No. 1d · halaman fisik PDF 7 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Diberikan sebuah B⁺Tree indeks dengan maximum degree = 3. Pada awalnya, B⁺Tree merupakan sebuah tree yang kosong. Selanjutnya, dilakukan insert data dalam sekuens S1 dan kemudian S2. Insert data suatu sekuens dilakukan secara terurut dari elemen pertama ke elemen terakhir. S1 = { a, b, c, d, c, f, g, h, i, j } S2 = { f1, d1, h1 } i. Gambarkan B⁺Tree ketika data pada sekuens S1 selesai di-insert. ii. Gambarkan B⁺Tree jika setelah penyisipan data pada S1, dilakukan penyisipan data pada S2. iii. Gambarkan B⁺Tree setelah “j” dihapus.**Yang Dilatih.** Pola perubahan pohon berulang pada UTS 2020/2021 no. 2c. Tunjukkan occupancy, split, separator, dan penanganan underflow, bukan hanya gambar akhirnya.

S1 pada hasil pindai terbaca memuat c dua kali. Cuplikan asli menjadi acuan; nyatakan kebijakan duplicate sebelum mengerjakan. Simulator contoh sebelumnya menolak duplicate sehingga tidak langsung merepresentasikan asumsi soal ini.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Nyatakan maximum degree 3 sebagai maksimum tiga pointer internal dan dua key leaf. Gunakan separator minimum subtree kanan, split leaf tiga key menjadi dua di kiri dan satu di kanan, serta c duplikat disimpan sebagai daftar RID pada satu entry. Anggap urutan leksikografis d < d1 < f < f1 dan h < h1 < i. Huruf e memang tidak ada pada input; jangan memperbaiki input sumber diam-diam.

### i. Setelah S1

NotasiRoot [f] Level 1: [c] | [h,j] Leaf: [a,b] -> [c,d] -> [f,g] -> [h,i] -> [j]**Lihat Teks dan LaTeX**

```
Root [f]
Level 1: [c] | [h,j]
Leaf: [a,b] -> [c,d] -> [f,g] -> [h,i] -> [j]
```

```

```

Subtree kiri root mempunyai dua leaf pertama; subtree kanan mempunyai tiga leaf berikutnya. Entry c menunjuk dua record karena c muncul dua kali.

### ii. Setelah S2

NotasiRoot [f,h] Level 1: [c,d1] | [g] | [i,j] Leaf: [a,b] -> [c,d] -> [d1] -> [f,f1] -> [g] -> [h,h1] -> [i] -> [j]**Lihat Teks dan LaTeX**

```
Root [f,h]
Level 1: [c,d1] | [g] | [i,j]
Leaf: [a,b] -> [c,d] -> [d1] -> [f,f1] -> [g]
      -> [h,h1] -> [i] -> [j]
```

```

```

Tiga subtree root masing-masing mempunyai tiga, dua, dan tiga leaf. Insert f1 memecah leaf [f,g], membuat internal kanan overflow, dan menambah separator h pada root. Insert d1 dan h1 kemudian memecah leaf yang dituju tanpa menambah tinggi pohon.

### iii. Setelah j Dihapus

NotasiRoot [f,h] Level 1: [c,d1] | [g] | [i] Leaf: [a,b] -> [c,d] -> [d1] -> [f,f1] -> [g] -> [h,h1] -> [i]**Lihat Teks dan LaTeX**

```
Root [f,h]
Level 1: [c,d1] | [g] | [i]
Leaf: [a,b] -> [c,d] -> [d1] -> [f,f1] -> [g]
      -> [h,h1] -> [i]
```

```

```

Leaf j menjadi kosong. Sibling i hanya memiliki satu key minimum, sehingga kedua leaf digabung; parent kanan menyusut menjadi dua anak dan tetap sah. Bentuk lain dapat benar jika konvensi pembagian dan duplikat dijelaskan serta seluruh invariant terpenuhi.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Indexing · No. 1Makna Search Key dan Index File**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Yang mana sajakah pernyataan yang benar: Search key pada primary index selalu merupakan primary key. Index file adalah file berisi record index yang terdiri atas search key dan pointer. Kegunaan index adalah untuk mendukung akses yang efisien ke data. Jika data pada suatu atribut tabel yang diberi index diubah, maka index file tidak akan berubah. File index biasanya berukuran lebih kecil dari file data yang di-index.**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Search key pada primary index selalu merupakan primary key2. Index file adalah file berisi record index yang terdiri atas search key dan pointer3. Kegunaan index adalah untuk mendukung akses yang efisien ke data4. Jika data pada suatu atribut tabel yang diberi index diubah, maka index file tidak akan berubah5. File index biasanya berukuran lebih kecil dari file data yang di-index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 3, 5.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Pada konvensi slide, primary/clustering index mengikuti urutan fisik; search key tidak harus primary key. |
| 2 | Pilih | Entry memetakan key ke record, blok, atau bucket pointer. |
| 3 | Pilih | Indeks menyediakan access path yang lebih efisien untuk workload yang cocok. |
| 4 | Jangan pilih | Perubahan indexed key memerlukan maintenance entry indeks. |
| 5 | Pilih | Biasanya entry indeks lebih kecil daripada record penuh; ini bukan jaminan untuk semua desain. |

**Google Docs · Indexing · No. 2Primary dan Secondary Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Primary index dan secondary index adalah tipe dari… Ordered index Unordered index Linear index Relative search index Multi table clustering index**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Ordered index2. Unordered index3. Linear index4. Relative search index5. Multi table clustering index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Primary dan secondary merupakan klasifikasi ordered index pada slide. |
| 2 | Jangan pilih | Bukan klasifikasi yang diminta. |
| 3 | Jangan pilih | Bukan kategori tersebut. |
| 4 | Jangan pilih | Bukan kategori tersebut. |
| 5 | Jangan pilih | Ini organisasi penyimpanan lain. |

**Google Docs · Indexing · No. 3Metrik Kinerja Indeks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Parameter yang dapat digunakan untuk mengevaluasi kinerja index adalah… Waktu yang dibutuhkan untuk pengaksesan data Waktu yang dibutuhkan untuk menambahkan data Waktu yang dibutuhkan untuk menghapus data Space overhead Jumlah record yang disimpan**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Waktu yang dibutuhkan untuk pengaksesan data2. Waktu yang dibutuhkan untuk menambahkan data3. Waktu yang dibutuhkan untuk menghapus data4. Space overhead5. Jumlah record yang disimpan

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 3, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Mengukur efisiensi akses. |
| 2 | Pilih | Mengukur biaya insert/maintenance. |
| 3 | Pilih | Mengukur biaya delete/maintenance. |
| 4 | Pilih | Mengukur tambahan ruang. |
| 5 | Jangan pilih | Jumlah record memengaruhi hasil evaluasi, tetapi bukan metrik kualitas indeks dalam daftar access time, insertion time, deletion time, dan space overhead pada slide. |

**Google Docs · Indexing · No. 4Dense dan Sparse Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Manakah dari pernyataan berikut ini yang benar... Sparse index files memiliki maintenance overhead untuk proses insert dan delete yang lebih sedikit dibanding dengan dense index Sparse index files membutuhkan space yang lebih sedikit dibanding dengan dense index Sparse indkasi records dibandingkan dengan dense index Sparse index files membutuhkan waktu yang relative lebih banyak dalam menemukan lokasi records dibandingkan dengan dense index Tidak ada kelebihan dari sparse index files dibandingkan dengan dense index**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Teks sumber mengandung fragmen yang rusak pada no. 4. Fragmen itu dipertahankan; jangan menjadikannya dasar jawaban tanpa makna yang dapat ditentukan.

Pilih Semua Jawaban yang Tepat1. Sparse index files memiliki maintenance overhead untuk proses insert dan delete yang lebih sedikit dibanding dengan dense index2. Sparse index files membutuhkan space yang lebih sedikit dibanding dengan dense index3. Sparse indkasi records dibandingkan dengan dense index4. Sparse index files membutuhkan waktu yang relative lebih banyak dalam menemukan lokasi records dibandingkan dengan dense index5. Tidak ada kelebihan dari sparse index files dibandingkan dengan dense index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 1, 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Pilih | Lebih sedikit entry perlu dipelihara pada model perbandingan kuliah. |
| 2 | Pilih | Sparse hanya menyimpan sebagian search key. |
| 3 | Tidak dapat dinilai | Teks opsi ini terpotong/rusak pada sumber. Opsi dinonaktifkan dan tidak masuk penilaian; jangan menebak kalimat yang hilang. |
| 4 | Pilih | Setelah mencari entry pendahulu, pencarian masih perlu menelusuri file data yang terurut. |
| 5 | Jangan pilih | Sparse memiliki keuntungan ruang dan maintenance. |

**Google Docs · Indexing · No. 5Secondary dan Non-Clustered Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 7. Tahun ujian tidak dicantumkan pada latihan ini.

Index dengan search key terurut dengan cara yang berbeda dengan urutan sekuensial fisik dari file adalah… Ternary index Secondary index Primary index Non-clustered index Unary index**Yang Dilatih.** Gunakan definisi indeks dalam terminologi slide, lalu periksa apakah pilihan membahas urutan fisik, kelengkapan entry, manfaat akses, atau biaya pemeliharaan.

Pilih Semua Jawaban yang Tepat1. Ternary index2. Secondary index3. Primary index4. Non-clustered index5. Unary index

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Jawaban: 2, 4.** Nomor di sini mengikuti urutan opsi pada soal sumber. Pilih seluruh opsi yang tepat.

| Opsi | Keputusan | Alasan |
| --- | --- | --- |
| 1 | Jangan pilih | Bukan istilah klasifikasi tersebut. |
| 2 | Pilih | Secondary memakai urutan berbeda dari file data. |
| 3 | Jangan pilih | Primary/clustering mengikuti urutan file pada konvensi slide. |
| 4 | Pilih | Non-clustered menyebut sifat urutan fisik yang sama dengan maksud soal. |
| 5 | Jangan pilih | Bukan istilah klasifikasi tersebut. |

**Google Docs · Indexing · tanpa nomor (sebelum no. 6)Range Scan B+-Tree**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 8. Tahun ujian tidak dicantumkan pada latihan ini.

Diketahui B+-tree index sebagai berikut: Berapa banyak jumlah nodes minimum (termasuk root node ) yang perlu dilewati untuk menjawab query “Carilah semua record yang memiliki search key lebih besar atau sama dengan 75 dan kurang dari 105”.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Indexing · halaman fisik PDF 8 · potongan 1**Yang Dilatih.** Cari leaf awal sekali, lalu ikuti next-leaf sampai batas atas. Jumlah node yang dilewati tidak sama dengan jumlah I/O jika cache diperhitungkan.

Soal range tidak mempunyai nomor eksplisit pada dokumen. Jangan menamainya no. 5 atau no. 6.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Pencarian pertama mengikuti root [78], internal [60], internal [69], lalu leaf [69,74]. Leaf awal belum mempunyai nilai yang memenuhi batas bawah, sehingga pencarian diteruskan melalui linked leaves [78], [83,88], [90], dan [96,105]. Hasil yang diambil adalah 78,83,88,90,96; nilai 105 tidak diambil karena batas atas bersifat eksklusif. Dengan struktur pada gambar, kunjungan mencakup 3 internal node dan 5 leaf, sehingga totalnya 8 node. Jumlah kunjungan node ini berbeda dari I/O fisik karena beberapa node mungkin sudah di-cache. Perpindahan antar-leaf mengikuti link secara langsung dan tidak memerlukan perjalanan ulang ke root; catatan jalur dalam dokumen latihan menyingkat bagian ini secara membingungkan.

**Google Docs · Indexing · No. 6Membangun B+-Tree dan Hash Index**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 8, 9. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah nilai search-key dari sebuah file. (17, 3, 2, 11, 19, 7, 29, 23, 31, 5) Buatlah B+-tree indeks untuk file di atas dengan jumlah pointer dalam 1 node adalah 5. Asumsikan bahwa awalnya pohon kosong. Buatlah struktur hash index untuk file tersebut jika fungsi hash h(x) = x mod 8, dan bucket dapat menyimpan 3 records.**Yang Dilatih.** Kedua tugas memakai data yang sama tetapi mempertahankan struktur berbeda. Telusuri split B+-tree dan pemetaan bucket hash, lalu bandingkan dukungan range masing-masing.

Pembahasan dinamis B+-Tree dari Pohon Kosong dan Hash Bucket dan Overflow tersedia di bawah. Tambahan key 27 pada pembahasan overflow merupakan pengayaan, bukan bagian dari soal asli ini.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Dengan maksimum 5 pointer, sebuah leaf memuat paling banyak 4 key dan sedikitnya 2 key. Saat 19 dimasukkan, leaf [2,3,11,17,19] overflow dan dibagi menjadi [2,3,11] serta [17,19], lalu 17 disalin sebagai separator root. Penyisipan 31 kemudian memecah leaf kanan menjadi [17,19,23] dan [29,31], sehingga separator 29 ditambahkan. Penyisipan 5 memecah leaf kiri menjadi [2,3,5] dan [7,11], sehingga separator 7 ditambahkan. Hasil akhirnya mempunyai root [7,17,29] dan empat leaf berurutan [2,3,5], [7,11], [17,19,23], serta [29,31]. Jalankan simulator untuk memeriksa keadaan setelah setiap insert, terutama key yang tetap berada di leaf ketika disalin ke parent.

### Struktur Hash

NotasiB0=[]; B1=[17]; B2=[2]; B3=[3,11,19]; B4=[]; B5=[29,5]; B6=[]; B7=[7,23,31].**Lihat Teks dan LaTeX**

```
B0=[]; B1=[17]; B2=[2]; B3=[3,11,19];
B4=[]; B5=[29,5]; B6=[]; B7=[7,23,31].
```

```

```

Setiap key masuk ke bucket x mod 8. Kapasitas tiap bucket adalah tiga record, sehingga seluruh input awal tertampung tanpa overflow. Contoh tambahan 27 pada pembahasan terpandu bukan bagian input soal asli.

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Secondary Harus Dense?

Bundel · UTS 2020/2021 no. 2a · PDF 9

Jelaskan mengapa sparse index umumnya tidak dapat dipakai sebagai secondary index pada model slide.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Sparse index mengandalkan file yang terurut menurut search key indeks tersebut. DBMS mencari predecessor dari target, lalu menelusuri interval fisik yang dimulai dari entry itu untuk menemukan hasil.

#### Penalaran

Pada secondary index, urutan key indeks berbeda dari urutan file data, sehingga key yang tidak memiliki entry tidak mempunyai titik scan terurut yang menjamin semua record ditemukan. Karena itu, setiap nilai key perlu tercakup dalam model slide, misalnya melalui satu entry dengan bucket seluruh RID untuk nilai duplikat.

### B+-Tree dari Pohon Kosong

Google Docs · Indexing no. 6; terkait Bundel PDF 7 dan 9

Masukkan 17,3,2,11,19,7,29,23,31,5 dengan maksimum 5 pointer per node. Tuliskan split dan hasil akhir.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Dengan maksimum 5 pointer, sebuah leaf memuat paling banyak 4 key dan sedikitnya 2 key. Saat 19 dimasukkan, leaf [2,3,11,17,19] overflow dan dibagi menjadi [2,3,11] serta [17,19], lalu 17 disalin sebagai separator root.

#### Penalaran

Penyisipan 31 kemudian memecah leaf kanan menjadi [17,19,23] dan [29,31], sehingga separator 29 ditambahkan. Penyisipan 5 memecah leaf kiri menjadi [2,3,5] dan [7,11], sehingga separator 7 ditambahkan.

#### Penalaran

Hasil akhirnya mempunyai root [7,17,29] dan empat leaf berurutan [2,3,5], [7,11], [17,19,23], serta [29,31]. Jalankan simulator untuk memeriksa keadaan setelah setiap insert, terutama key yang tetap berada di leaf ketika disalin ke parent.

### Range Scan pada Gambar Latihan

Google Docs · PDF ekspor 8, soal sebelum no. 6

Pada pohon latihan, cari key ≥75 dan <105. Mengapa traversal tidak perlu naik ke root setiap pindah leaf?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Pencarian pertama mengikuti root [78], internal [60], internal [69], lalu leaf [69,74]. Leaf awal belum mempunyai nilai yang memenuhi batas bawah, sehingga pencarian diteruskan melalui linked leaves [78], [83,88], [90], dan [96,105].

#### Penalaran

Hasil yang diambil adalah 78,83,88,90,96; nilai 105 tidak diambil karena batas atas bersifat eksklusif. Dengan struktur pada gambar, kunjungan mencakup 3 internal node dan 5 leaf, sehingga totalnya 8 node.

#### Penalaran

Jumlah kunjungan node ini berbeda dari I/O fisik karena beberapa node mungkin sudah di-cache. Perpindahan antar-leaf mengikuti link secara langsung dan tidak memerlukan perjalanan ulang ke root; catatan jalur dalam dokumen latihan menyingkat bagian ini secara membingungkan.

### Hash Bucket dan Overflow

Google Docs · Indexing no. 6

Gunakan key 17,3,2,11,19,7,29,23,31,5, h=x mod 8 dan kapasitas bucket 3. Lalu tambahkan 27.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Hitung x mod 8 untuk menentukan bucket setiap key. Hasilnya adalah B1=[17], B2=[2], B3=[3,11,19], B5=[29,5], dan B7=[7,23,31], sedangkan B0, B4, dan B6 kosong.

#### Penalaran

Semua bucket awal masih memenuhi kapasitas 3 entry. Ketika 27 ditambahkan, 27 mod 8 menghasilkan 3, sehingga entry baru menuju B3 yang sudah penuh.

#### Penalaran

Sistem memerlukan overflow chain atau strategi penanganan lain untuk menyimpannya. Perhatikan bahwa anggota bucket ditentukan oleh hasil hash, sehingga key yang berdekatan dalam urutan angka belum tentu berdekatan dalam penyimpanan.

### Borrow atau Merge?

Adaptasi mekanisme slide 04 halaman 24–25; pola Bundel 2019 no. 1d

n=4. Root [5], leaf [1,2] dan [5,6,7]. Hapus 2. Bagaimana jika leaf kanan mula-mula hanya [5,6]?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Untuk n=4, leaf nonroot minimal memuat ceil((4−1)/2), yaitu 2 key. Penghapusan 2 membuat leaf kiri hanya berisi [1], sehingga terjadi underflow.

#### Penalaran

Jika leaf kanan [5,6,7], ia mempunyai surplus dan dapat meminjamkan 5, sehingga leaf menjadi [1,5] dan [6,7] dengan separator 6. Jika leaf kanan hanya [5,6], peminjaman justru akan membuatnya kekurangan, sehingga kedua leaf digabung menjadi [1,5,6].

#### Penalaran

Root yang kini hanya mempunyai satu anak disusutkan menjadi leaf tersebut. Simulator mencoba borrow sebelum merge; variasi penyelesaian tetap sah jika memenuhi occupancy dan aturan separator yang dinyatakan.
