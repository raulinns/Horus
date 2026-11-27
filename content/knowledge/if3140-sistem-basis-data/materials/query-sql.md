---
title: Query Processing, Optimization, dan SQL Tuning
---

Bundel UTS 2017 no. 2 (PDF 4–5), UTS 2019 no. 2 (PDF 7–8), UTS 2020 no. 3 (PDF 10); Google Docs: Query Processing, Query Optimization, SQL Tuning. Subsoal cost tidak dikerjakan.

## Kurangi input sebelum pekerjaan besar.

Selection mengurangi jumlah baris, projection mengurangi lebar record, dan urutan join mengendalikan ukuran hasil antara. Ketiga ide ini menjelaskan banyak keputusan optimasi tanpa perlu menghitung cost numerik. Setelah input diperkecil secara sah, pilih algoritme berdasarkan predicate, ordering, indeks, dan memory. Setiap rewrite tetap harus mempertahankan hasil, termasuk duplikat dan NULL.

## Tahapan Query Processing

Sebelum data muncul di layar, DBMS harus mengubah SQL menjadi pekerjaan yang bisa dilaksanakan. Query mula-mula di-parse dan diterjemahkan, kemudian dioptimasi, lalu dievaluasi. **Logical plan** menyatakan operasi yang diperlukan, seperti selection dan join. Physical plan menambahkan cara melaksanakannya, termasuk metode scan, algoritme join, urutan operasi, serta penyaluran hasil. Pembedaan ini penting karena dua plan dapat meminta hasil yang sama, tetapi melakukan pekerjaan fisik yang sangat berbeda.

Satu hasil logis dapat dicapai beberapa plan. Optimizer menggunakan statistik dan model sumber daya; biaya estimasi adalah alat pemilihan, bukan lama aktual yang dijamin. Di catatan ini yang dipelajari adalah alasan memilih plan dan mekanismenya, tanpa menjumlahkan cost I/O query.

### Contoh dan Maknanya

Misalkan query meminta hasil Product yang berkategori 1 dan di-join dengan Supply. Logical plan dapat menyatakan selection kategori serta join, tetapi physical plan masih harus memilih scan atau indeks pada Product dan algoritme join yang sesuai. Nested-loop, merge, atau hash join dapat menjadi alternatif bergantung pada data dan akses yang tersedia. Semua alternatif tersebut harus menghasilkan jawaban yang sama; yang berubah adalah pekerjaan untuk memperolehnya.**Jebakan:** Tree aljabar tanpa algoritme/access path belum menjadi evaluation plan fisik yang lengkap.

Sumber: 06 slide 5–11; 07 slide 3–9. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Algoritme Selection

Selection mencari record yang memenuhi predicate, dan cara terbaiknya bergantung pada susunan data serta banyaknya hasil. **Linear scan** memeriksa record satu per satu dan tetap masuk akal jika banyak baris diperlukan. Binary search membutuhkan file terurut untuk menemukan titik awal, sedangkan index scan menelusuri key lalu mengambil data yang ditunjuk. Clustering membantu ketika banyak hasil berdekatan; secondary index dapat kehilangan keunggulannya jika hasil tersebar dan memerlukan banyak pembacaan page acak.

Untuk AND, dapat gunakan satu indeks paling selektif lalu uji sisa predicate, composite index, atau irisan RID beberapa indeks. Untuk OR, union RID efisien bila semua cabang memiliki jalur memadai; satu cabang tanpa indeks dapat tetap memaksa scan. Duplikat RID harus ditangani.

### Contoh dan Maknanya

Misalkan predicate adalah SID=7 AND PRICE>100, dan indeks SID menghasilkan 20 kandidat. DBMS dapat mengambil kandidat tersebut lalu menguji PRICE, karena setiap hasil akhir harus memenuhi SID=7. Pada SID=7 OR STATUS='pending', jalur SID saja tidak cukup: record pending milik supplier lain juga harus ditemukan. Jika status tidak mempunyai access path, cabang itu memerlukan cara lain, misalnya scan. Perbedaan AND dan OR menentukan apakah satu indeks telah mencakup seluruh calon hasil.**Jebakan:** Indeks tersedia belum berarti optimizer wajib memakainya; scan bisa lebih sesuai untuk hasil besar.

Sumber: 06 slide 13–18,60. Soal terkait: Pilih Algoritme Join.

## External Sort-Merge

Pengurutan menjadi berbeda ketika seluruh data tidak muat di RAM. **External sort-merge** terlebih dahulu membaca potongan yang muat, mengurutkannya, lalu menulis setiap potongan sebagai sorted run. Setelah itu, beberapa run digabung sambil selalu mengambil nilai terkecil dari input yang tersedia. Dalam merge dengan M buffer, biasanya satu buffer dipakai untuk output dan paling banyak M−1 buffer untuk input. Ide yang perlu diingat adalah mengubah masalah besar menjadi pengurutan lokal dan penggabungan berurutan.

Pada tahap awal, DBMS membaca paling banyak M page, mengurutkannya di RAM, lalu menyimpan hasil sebagai satu run. Saat menggabungkan run, sistem mengambil nilai terkecil dari bagian depan input yang tersedia, menuliskannya ke output, dan mengisi ulang buffer input ketika habis. Jika semua run belum dapat digabung dalam satu putaran, sistem menggabungkan beberapa kelompok terlebih dahulu lalu mengulang tahap merge. Proses berakhir ketika tersisa satu run terurut yang mencakup seluruh data.

Pengurutan umum bersifat blocking: output final terurut tidak bisa dipastikan sebelum input yang relevan diperiksa. Putaran merge terakhir dapat dialirkan ke operator berikut jika plan memungkinkan.

### Contoh dan Maknanya

Misalkan tersedia 3 buffer dan input diilustrasikan sebagai `[8,2,7 | 1,6,3 | 9,4]`, dengan satu nilai mewakili satu unit penyimpanan. Tahap awal menghasilkan run terurut `[2,7,8]`, `[1,3,6]`, dan `[4,9]`. Pada tahap merge, satu buffer dipakai untuk output sehingga hanya dua run dapat menjadi input sekaligus. Dua run digabung lebih dahulu, lalu hasilnya digabung dengan run ketiga. Yang perlu ditelusuri adalah pembentukan run dan keterbatasan input merge.**Jebakan:** M buffer bukan berarti M input run sekaligus jika output juga membutuhkan buffer.

Sumber: 06 slide 19–25. Soal terkait: Pilih Algoritme Join.

## Nested-Loop Join

Cara paling langsung untuk melakukan join adalah mengambil satu record dari relasi pertama lalu membandingkannya dengan semua record relasi kedua. Mekanisme ini disebut **tuple nested-loop join**; relasi pertama menjadi outer dan relasi kedua menjadi inner. Keunggulannya adalah keluwesan, karena berbagai predicate termasuk pertidaksamaan dapat diuji langsung. Kelemahannya muncul saat outer besar: pekerjaan memeriksa inner diulang untuk banyak record, sehingga pilihan sisi outer dan bentuk pemrosesan sangat berpengaruh.

**Block nested-loop** membandingkan satu blok/kelompok blok outer dengan blok inner sehingga satu pembacaan inner dipakai oleh banyak tuple outer. Buffer tambahan dapat memperbesar kelompok outer. Memilih outer kecil sering mengurangi pengulangan, tetapi ukuran byte/blok dan memory sama pentingnya dengan jumlah tuple.

### Contoh dan Maknanya

Misalkan R memuat `[1,2]`, S memuat `[2,3]`, dan predicate join adalah R.x<S.x. Tuple nested-loop menguji pasangan (1,2), (1,3), (2,2), dan (2,3). Tiga pasangan lolos, sedangkan (2,2) gagal karena nilainya sama. Block nested-loop tetap menguji pasangan logis yang sama, tetapi membawa beberapa tuple outer di buffer agar pembacaan inner dapat dimanfaatkan bersama. Perubahan algoritme mengurangi pengulangan akses tanpa mengubah hasil join.**Jebakan:** Menukar outer/inner tidak mengubah hasil inner join yang sesuai, tetapi dapat mengubah pekerjaan fisik. Hash/merge equality tidak langsung menggantikan join <.

Sumber: 06 slide 26–30. Soal terkait: Pilih Algoritme Join.

## Indexed Nested-Loop Join

Nested-loop tidak selalu harus membaca seluruh inner untuk setiap record outer. Jika inner mempunyai indeks yang sesuai, **indexed nested-loop join** memakai nilai join dari record outer untuk langsung mencari pasangan melalui indeks tersebut. Pendekatan ini menarik ketika outer sudah kecil setelah filter dan setiap lookup tidak menghasilkan terlalu banyak record. Mekanismenya menjelaskan dua syarat penting sekaligus: harus ada access path yang mendukung predicate, dan jumlah lookup perlu masuk akal bagi workload.

Biaya nyata dipengaruhi jumlah kecocokan dan page data yang dikunjungi, bukan hanya tinggi indeks. Lookup berulang ke key sama dapat terbantu cache; outer sangat besar tetap bisa membuat scan/hash lebih baik.

### Contoh dan Maknanya

Misalkan filter Buku menyisakan dua buku. Untuk setiap bid dari hasil filter, indexed nested-loop melakukan probe pada indeks Peminjaman(bid) lalu mengeluarkan semua peminjaman yang cocok. Jika sebuah buku dipinjam seratus kali, buku itu tetap menyumbang seratus pasangan join. Jadi, outer yang kecil membantu membatasi jumlah lookup, tetapi tidak menjamin hasil akhir juga kecil. Banyaknya pasangan per key tetap perlu dipertimbangkan.**Jebakan:** Indeks harus berada pada sisi yang di-probe. Indeks outer tidak otomatis membuat inner lookup efisien.

Sumber: 06 slide 31–32. Soal terkait: Pilih Algoritme Join, Rewrite Tanpa Menghilangkan Key.

## Merge Join

Jika dua input sudah terurut pada join key, DBMS dapat mencocokkannya sambil bergerak maju tanpa mengulang scan dari awal. Pada **merge join**, key kiri dan kanan dibandingkan; pointer pada sisi dengan key lebih kecil dimajukan, sedangkan key yang sama menghasilkan pasangan yang cocok. Jika nilai key berulang, semua kombinasi yang memenuhi join tetap harus dikeluarkan. Manfaat ordering ini perlu dibandingkan dengan pekerjaan sort jika input awal belum terurut.

Ketika key berulang di kedua input, seluruh kombinasi group yang sama harus dihasilkan. Sorting tambahan dapat dibutuhkan jika input belum terurut. Urutan output yang sudah ada dapat berguna bagi GROUP BY/ORDER BY berikutnya.

### Contoh dan Maknanya

Misalkan R memuat (2,a) dan (2,b), sedangkan S memuat (2,x) dan (2,y). Karena semua record mempunyai join key 2, hasilnya terdiri atas empat pasangan, yaitu a dengan x, a dengan y, b dengan x, dan b dengan y. Jika implementasi hanya memasangkan record pertama lalu langsung memajukan kedua pointer, sebagian hasil akan hilang. Merge join perlu menangani kelompok key duplikat sebagai semua kombinasi yang memenuhi kondisi.**Jebakan:** Pada algoritme slide, merge join dipakai untuk equi/natural join; jangan menganggap sort gratis jika tidak ada urutan input yang sesuai.

Sumber: 06 slide 33–34. Soal terkait: Pilih Algoritme Join.

## Hash Join

Untuk join dengan kondisi equality, dua nilai yang sama akan masuk ke bucket yang sama jika memakai fungsi hash yang sama. **Hash join** memakai sifat tersebut untuk mempersempit pencarian pasangan. DBMS membangun hash table dari sisi build lalu memeriksa record sisi probe pada bucket yang sesuai, sambil tetap membandingkan key sebenarnya. Jika data terlalu besar untuk RAM, kedua relasi dipartisi ke disk lebih dahulu dan setiap pasangan partisi diproses secara bergantian.

Build input yang cukup kecil menghemat RAM. Skew dapat membuat satu partisi terlalu besar meski rata-rata partisi kecil; recursive partitioning atau penanganan overflow dibutuhkan. Hybrid hash mempertahankan partisi tertentu di RAM sambil mempartisi yang lain. Hash join tidak memerlukan input terurut dan tidak menjamin output terurut.

### Join dengan Kondisi Kompleks

Untuk $\theta_1$ AND $\theta_2$, gunakan nested-loop umum atau jalankan satu join yang didukung access path lalu uji kondisi sisanya. Contoh R.id=S.id AND R.harga<S.batas: hash equality id menghasilkan calon, kemudian filter harga. Untuk $\theta_1$ OR $\theta_2$, dapat jalankan join tiap cabang lalu union pasangan hasil; pasangan yang memenuhi keduanya tidak boleh terhitung dua kali jika semantics menghendaki satu pasangan. Perhatikan SQL bag sebelum mengganti OR dengan UNION ALL.

Partisi mengisolasi calon pasangan; equality asli masih diuji saat probe sehingga collision tidak menghasilkan match palsu. 06 slide 35–39

### Contoh dan Maknanya

Misalkan key R adalah `[1,2,5]`, key S adalah `[2,5,7]`, dan fungsi partisi adalah x mod 2. Key 2 masuk partisi genap, sedangkan 1,5,7 masuk partisi ganjil. Setelah hash table dibangun dari R dan S dipakai sebagai probe, pasangan yang cocok mempunyai key 2 dan 5. Walaupun 1 dan 5 masuk bucket yang sama, keduanya tidak dianggap cocok karena key sebenarnya tetap dibandingkan. Hash membatasi kandidat; equality menentukan hasil.**Jebakan:** Hash collision bukan join match; nilai key asli masih harus dibandingkan.

Sumber: 06 slide 35–44. Soal terkait: Pilih Algoritme Join.

## Operasi Relasional Lain

Operasi relasional tidak berhenti pada pemilihan baris dan join. **Projection** memilih kolom yang diperlukan; dalam aljabar himpunan, hasilnya juga tidak memuat tuple duplikat. SQL SELECT biasa berbeda karena mempertahankan duplikat kecuali memakai DISTINCT. Penghapusan duplikat dan grouping dapat dilaksanakan melalui sorting atau hashing. Pembedaan himpunan dan bag ini perlu dipahami sebelum melakukan optimasi, sebab membuang duplikat pada tempat yang salah dapat mengubah hasil walaupun query terlihat serupa.

**Aggregation** mengelompokkan key lalu menyimpan state seperti sum/count. Union/intersection/difference dapat diimplementasikan dengan merge atau hash partition. Outer join harus mengeluarkan unmatched row dengan NULL pada sisi yang tidak cocok; algoritme perlu mencatat apakah setiap tuple sudah mempunyai match.

Implementasi hash set operation: bangun himpunan/hash atas partisi R; union menambahkan tuple S yang belum ada, intersection mengeluarkan tuple S yang ditemukan, difference menghapus tuple R yang ditemukan di S lalu mengeluarkan sisanya. Untuk agregasi, partial sum/count/min/max dapat digabung saat run generation/merge; AVG menggabungkan SUM dan COUNT, bukan AVG tanpa bobot. Hash outer join: jika sisi yang dipertahankan adalah probe, keluarkan unmatched probe dengan NULL; jika ia build, tandai record build yang pernah match lalu keluarkan sisanya setelah probe selesai.

### Contoh dan Maknanya

Misalkan R={1,2} dan S={2,3}. Union menghasilkan {1,2,3}, intersection menghasilkan {2}, dan difference R−S menghasilkan {1}. Jika R di-left-join dengan S pada equality, record 1 tetap muncul sebagai (1,NULL), sedangkan record 2 menjadi (2,2). Selain itu, pada input `[A,A]`, SELECT biasa menghasilkan dua A tetapi SELECT DISTINCT hanya satu. Contoh ini membantu memeriksa apakah suatu rewrite mempertahankan record tanpa pasangan dan jumlah duplikat.**Jebakan:** Rewrite yang benar pada aljabar set belum tentu mempertahankan jumlah baris SQL bag; outer join juga tidak bebas diperlakukan sebagai inner join.

Sumber: 06 slide 45,55–59; 07 slide 51–52. Soal terkait: Counterexample Equivalence.

## Materialization

Operator query sering menghasilkan data yang akan dipakai operator lain. Dengan **materialization**, satu operator diselesaikan terlebih dahulu dan seluruh hasil antaranya disimpan sebelum operator berikutnya menggunakannya. Cara ini membuat batas pekerjaan jelas dan memungkinkan hasil dipakai ulang. Namun, menyimpan serta membaca hasil antara menambah pekerjaan, terutama jika hasil besar. Karena itu, materialization perlu dipahami sebagai pilihan aliran data yang mempunyai manfaat sekaligus kebutuhan ruang, bukan sekadar tahap yang selalu harus dilakukan.

Kelemahannya ialah ruang temporary, tulis/baca ulang, serta waktu tunggu sebelum hasil berikutnya. Temporary buffer dapat menyerap sebagian output, tetapi jika tidak muat memori akan spill ke disk. Materialization hasil antara berbeda dari materialized view yang dipelihara antarpemanggilan query.

### Contoh dan Maknanya

Sort hasil join untuk dipakai dua cabang laporan dapat disimpan sekali lalu dibaca dua kali. Jika hasil antara hanya dipakai satu filter yang dapat langsung menerima tuple, penyimpanan seluruh hasil mungkin tidak perlu.**Jebakan:** Tidak semua materialization buruk; reuse dan operator blocking dapat menjadikannya pilihan masuk akal.

Sumber: 06 slide 47–49. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Pipelining

Jika operator berikutnya dapat bekerja sebelum seluruh input tersedia, hasil tidak selalu perlu ditumpuk dahulu. **Pipelining** meneruskan tuple yang baru dihasilkan langsung ke operator berikutnya, sehingga beberapa tahap dapat berlangsung saling menyambung. Mekanisme ini mengurangi penyimpanan hasil antara dan dapat mempercepat keluarnya hasil pertama. Batasnya berasal dari sifat operator: tahap yang harus melihat seluruh input sebelum menghasilkan output tetap dapat menghentikan aliran sementara.

Dalam demand-driven/lazy evaluation, parent memanggil next() child ketika memerlukan tuple; state iterator dipertahankan antarpanggilan. Producer-driven mendorong hasil ketika tersedia. Tidak semua operator dapat langsung menghasilkan output: sort umum menunggu seluruh input; hash join umumnya memerlukan build sebelum probe menghasilkan match.

Slide juga menampilkan **double-pipelined join**: simpan partisi in-memory dari kedua input; setiap tuple baru R0 dicocokkan dengan S0 yang sudah tiba lalu disimpan, dan simetris untuk tuple S0. Contoh R0 key=2 tiba setelah S0 key=2 langsung menghasilkan match tanpa menunggu semua input. Varian ini menambah state/koordinasi; ia tidak menghapus kebutuhan partition/materialization untuk bagian yang tidak muat.

### Contoh dan Maknanya

Misalkan plan melakukan scan, lalu filter, kemudian projection. Begitu satu record lolos filter, kolom yang diperlukan dapat langsung diteruskan sebagai hasil tanpa menunggu seluruh scan selesai. Jika sort global ditambahkan di ujung, keluaran terurut harus menunggu tahap yang membutuhkan seluruh input. Tahap sebelum sort masih dapat dipipeline, tetapi hasil pertama pada ujung plan tetap tertahan. Jadi, satu operator blocking dapat menentukan kapan pengguna mulai menerima hasil.**Jebakan:** Pipeline bukan berarti tidak memakai buffer sama sekali dan bukan berarti semua operator nonblocking.

Sumber: 06 slide 50–53. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Equivalence Rules

Optimizer hanya boleh mempercepat query melalui perubahan yang tetap menghasilkan jawaban yang sama. **Equivalence rules** memberikan dasar untuk perubahan tersebut. Selection dengan AND dapat dipecah dan ditukar, dan filter yang hanya memakai atribut satu relasi dapat didorong ke relasi itu sebelum inner join. Inner atau natural join juga dapat ditukar dan diasosiasikan selama kondisi tetap benar. Projection dini dapat mengurangi lebar record, tetapi atribut untuk filter, join, dan output harus tetap tersedia.

Projection berantai dapat disederhanakan bila atribut yang diperlukan masih tersedia. Selection terdistribusi atas union/intersection/difference sesuai kondisi; projection terdistribusi atas union, tetapi tidak umumnya atas difference/intersection. Difference tidak commutative. Outer join dan aggregate membutuhkan kehati-hatian khusus.

Predicate yang hanya memakai satu relasi dapat didorong sebelum inner join; pertahankan seluruh key yang dibutuhkan. 07 slide 12,17–23

### Contoh dan Maknanya

Misalkan R={(1,a),(1,b)} dan S={(1,b)}. Jika difference dilakukan dahulu, tersisa (1,a), lalu proyeksi A menghasilkan {1}. Jika proyeksi A dilakukan pada kedua relasi terlebih dahulu, keduanya menjadi {1}, sehingga difference menghasilkan himpunan kosong. Menghapus B terlalu dini menghilangkan informasi pembeda. Satu contoh ini sudah membantah kesetaraan universal $\pi_A(R-S)=\pi_A(R)-\pi_A(S)$. Dengan alasan serupa, filter nilai agregat tidak boleh sembarang dipindah menjadi filter baris.**Jebakan:** Selection pushdown harus memakai atribut yang tersedia dan mempertahankan semantics; “dorong semua filter ke paling bawah” bukan aturan tanpa syarat.

Sumber: 07 slide 10–23. Soal terkait: Counterexample Equivalence.

## Pemilihan Join Order

Pada query dengan beberapa join, urutan pengerjaan menentukan data antara yang harus dibawa ke tahap berikutnya. **Join order** yang baik berusaha menghindari hasil antara yang besar tanpa kebutuhan. Filter selektif sedini mungkin sering membantu karena mengurangi input, tetapi ukuran relasi saja tidak cukup untuk menentukan urutan terbaik. Indeks, ordering, memory, algoritme yang tersedia, dan jumlah pasangan per key juga memengaruhi pilihan. Fokus belajarnya adalah menjelaskan bagaimana suatu urutan mengurangi pekerjaan.

**Left-deep tree** selalu memakai relasi dasar di sisi kanan, sehingga mudah digabung dengan pipeline. Bushy tree menggabungkan dua hasil antara. **Interesting sort order** adalah urutan hasil yang berguna bagi operasi berikutnya: plan lokal sedikit lebih mahal dapat menghemat sort berikutnya.

### Contoh dan Maknanya

Misalkan join A dengan B menghasilkan 100 ribu baris, sedangkan B yang difilter lalu di-join dengan C hanya menghasilkan 50 baris. Memulai dari hasil kecil B-filter ⋈ C dapat menghindari membawa hasil antara besar ke tahap selanjutnya. Namun, semua predicate dan key yang diperlukan untuk menggabungkan A harus tetap dipertahankan. Angka hasil antara membantu menjelaskan alasan memilih urutan, tanpa perlu menghitung cost numerik query.**Jebakan:** Asosiativitas menjamin hasil logis inner join, bukan kesamaan performa fisiknya.

Sumber: 07 slide 22–37. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Statistik dan Cardinality

Optimizer memilih plan sebelum mengetahui hasil nyata setiap operator, sehingga ia perlu memperkirakan banyaknya data yang akan lewat. **Statistik** menyediakan jumlah tuple n, jumlah blok b, ukuran tuple l, kapasitas tuple per blok f, dan banyak nilai berbeda V(A,R). Selectivity menyatakan fraksi tuple yang lolos suatu kondisi, sedangkan histogram membantu ketika nilai tidak tersebar merata. Perkiraan yang keliru dapat membuat optimizer memilih algoritme atau urutan join yang kurang sesuai meskipun indeks tersedia.

Dengan uniformity, equality A=v diperkirakan n/V(A,R); pada key unik maksimal satu. Dengan independensi, dua predicate AND mempunyai selectivity $s_1 \times s_2$; OR $s_1+s_2-s_1 \times s_2$. Equality join satu atribut sering diperkirakan $n_R \times n_S/\max(V_R,V_S)$ dengan asumsi distribusi/containment. PK–FK valid tanpa filter memberi satu match parent per child.

Projection distinct pada A berukuran V(A,R); group count dibatasi distinct group key. Estimasi distinct setelah selection tidak boleh melebihi jumlah tuple hasil. Korelasi, skew, range diskret dan NULL memerlukan penyesuaian.

### Estimasi Rentang, Distinct, dan Operasi Lain

Untuk atribut kontinu uniform dengan batas min/max, fraksi $A \le v$ dapat didekati (v−min)/(max−min), dijepit ke 0…1; equality/diskret perlu penyesuaian endpoint. Tanpa statistik slide memakai perkiraan kasar setengah data. Histogram memperbaiki perkiraan ketika data tidak merata. Jika V(A,R)=100 dan filter memaksa A menjadi salah satu dari tiga nilai yang ada, V hasil paling banyak 3; jangan menganggap nilai yang tidak ada pasti menghasilkan tuple.

Distinct setelah join dari satu sisi dibatasi min(Vasal, jumlah tuple join). Untuk gabungan atribut kedua sisi, perkiraan produk distinct yang relevan juga dibatasi tuple hasil. Projection mempertahankan distinct atribut yang diproyeksikan; jumlah group diperkirakan distinct kombinasi grouping key. Untuk aggregate MIN/MAX, distinct hasil dibatasi distinct atribut asal dan banyak group.

Union dua relasi paling banyak nR+nS, intersection paling banyak min(nR,nS), difference paling banyak nR. Ini batas kasar, bukan prediksi presisi. Ukuran left outer join yang tepat adalah jumlah match + jumlah tuple kiri yang tidak match; angka match+nR di slide merupakan perkiraan/batas longgar, bukan identitas karena tuple kiri yang sudah match tidak ditambah lagi. Contoh dua record kiri keduanya punya satu match memberi 2, bukan 4.

### Contoh dan Maknanya

Misalkan ada 10.000 buku dan 500 penulis dengan distribusi seragam. Equality pada satu penulis diperkirakan menghasilkan 10.000/500, yaitu 20 buku. Jika dua filter independen masing-masing meloloskan 10% dan 20% data, gabungannya diperkirakan meloloskan 200 buku. Perkiraan kedua bergantung pada independensi; jika kedua kondisi berkorelasi, perkalian fraksi tersebut dapat meleset. Nyatakan asumsi sebelum memakai statistik untuk menjelaskan pilihan plan.**Jebakan:** Cardinality estimation menghitung banyak hasil, bukan cost query. Nilai s=0,1 berbeda dari 1.000 tuple hasil.

Sumber: 07 slide 38–53. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Cost-Based dan Heuristic Optimization

Ada banyak cara menjalankan query yang sama, sehingga optimizer perlu memilih tanpa mencoba semuanya pada data sesungguhnya. **Cost-based optimization** membandingkan alternatif berdasarkan perkiraan hasil dan penggunaan sumber daya. Dynamic programming dapat menyimpan plan terbaik untuk subset join agar pencarian tidak mengulang pekerjaan, sambil mempertahankan beberapa kandidat jika ordering yang berguna berbeda. Heuristic optimization memakai aturan praktis untuk membatasi pilihan. Dalam cakupan ujian ini, pahami alasan pemilihannya tanpa menghitung cost numerik query.

**Heuristic optimization** memakai aturan seperti selection/projection pushdown untuk mengurangi ruang pencarian. Sistem dapat menggabungkan heuristik dan pencarian berbasis estimasi. Optimasi sendiri memerlukan waktu: membandingkan semua kemungkinan bisa lebih mahal daripada keuntungan query pendek.

### Contoh dan Maknanya

Untuk query yang menggabungkan A, B, dan C, optimizer dapat menyimpan kandidat plan bagi A⋈B, A⋈C, dan B⋈C, lalu menggabungkan tiap kandidat dengan relasi yang tersisa. Namun, satu subset tidak selalu cukup diwakili oleh satu plan termurah. Plan A⋈B yang sudah terurut dapat tetap berguna untuk merge join berikutnya, walaupun ada plan lain yang lebih murah tetapi tidak terurut. Inilah alasan interesting order ikut memengaruhi kandidat yang dipertahankan.**Jebakan:** “Optimizer memilih minimum” berarti minimum di antara kandidat/model yang diperiksa, bukan bukti global tercepat pada semua kondisi aktual.

Sumber: 07 slide 24–37. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Nested Subquery dan Decorrelation

Pada **correlated subquery**, nilai dari record outer dipakai di dalam query inner. Secara konseptual, inner perlu dievaluasi sesuai setiap record outer, sehingga pengulangan dapat menjadi besar. Decorrelation berusaha menulis ulang hubungan itu sebagai join, semijoin, atau agregasi yang dapat diproses bersama. Transformasi hanya sah jika hasil tetap sama, termasuk jumlah duplikat dan perilaku NULL. Optimizer dapat melakukannya sendiri, sehingga bentuk SQL yang lebih panjang atau lebih pendek belum langsung menunjukkan kecepatan.

EXISTS hanya memeriksa ada/tidak; inner join biasa dapat menduplikasi baris outer jika banyak match. NOT IN dengan NULL dapat menghasilkan UNKNOWN, sehingga tidak selalu sama dengan NOT EXISTS. Query yang tampak lebih datar belum tentu ekuivalen atau lebih cepat.

### Contoh dan Maknanya

Misalkan kebutuhan query adalah mencari pelanggan yang pernah meminjam. WHERE EXISTS cukup menguji apakah sedikitnya satu peminjaman tersedia, sehingga setiap record pelanggan dikeluarkan sekali. JOIN biasa dapat mengeluarkan pelanggan yang sama sebanyak jumlah peminjamannya. Jika ingin mengubah bentuk query, gunakan semijoin atau penanganan DISTINCT yang tepat sesuai kebutuhan agar jumlah hasil tetap benar. Menghilangkan correlated subquery tidak boleh mengabaikan perbedaan multiplicity ini.**Jebakan:** Jangan mengganti EXISTS menjadi JOIN tanpa mengecek duplicate; jangan menganggap CTE selalu dimaterialisasi atau selalu di-inline.

Sumber: 07 slide 55–58; 08 slide 21. Soal terkait: Audit SQL Andrea Hirata.

## Optimasi Tambahan dalam Slide

Optimasi lanjutan tetap berangkat dari ide Pareto yang sama: kurangi pekerjaan berulang dan hindari menghasilkan data yang tidak diperlukan, sambil menjaga hasil tetap benar. Materialized view dapat menggantikan perhitungan yang sering diulang, Top-K dapat membatasi kandidat, dan beberapa query dapat berbagi pekerjaan. Namun, update, duplikat, dan parameter query memberi batas pada transformasi tersebut. Bagian berikut menjelaskan mekanisme tambahan dalam slide sebagai penerapan ide utama itu, sehingga Anda tidak perlu menghafalnya sebagai daftar teknik yang terpisah.

### Pemeliharaan dan Pemilihan View

Untuk insert $\Delta R$, delta inner join dapat dihitung $\Delta R \bowtie S$; delete menghapus kontribusinya dengan memperhatikan multiplicity. Selection menyaring delta; projection perlu count jika duplicate asal dapat mendukung hasil sama. AVG menyimpan SUM+COUNT; delete MIN/MAX mungkin scan group ulang. Pemilihan MV mempertimbangkan query yang terbantu, ruang, dan biaya update; optimizer dapat menulis ulang query memakai MV yang cocok.

### Top-K

ORDER BY…LIMIT k dapat memakai indeks berurutan atau struktur yang menyimpan k kandidat terbaik. Contoh 10 harga terendah tidak selalu membutuhkan sort penuh; tanpa indeks, semua calon tetap harus diperiksa. Tie handling harus mengikuti kebutuhan.

### Halloween Problem

UPDATE salary=salary*1.1 yang scan indeks salary dapat menjumpai ulang record yang berpindah dalam indeks. Pisahkan identifikasi target dari perubahan, misalnya materialisasi RID, agar satu target tidak di-update berkali-kali.

### Join Minimization

Join redundan dapat dihapus jika constraint menjamin hasil tetap. Join child ke parent yang valid, tidak memakai kolom/filter parent, dapat menjadi kandidat; FK nullable atau constraint tidak valid mengubah kesimpulan.

### Multiquery Optimization

Beberapa query dapat berbagi scan atau subexpression. Ini menghemat pekerjaan, tetapi materialisasi/reuse juga memakai ruang dan dapat membatasi optimasi masing-masing.

### Parametric Optimization

Parameter popular dan langka bisa membutuhkan plan berbeda. Filter satu kategori 1% cocok indeks, kategori 90% mungkin scan; satu plan cache belum tentu terbaik untuk semuanya.

### Plan Stability

Perubahan statistik/optimizer dapat memperbaiki atau meregresi plan. Baseline/monitoring dan pengujian workload membantu mengendalikan perubahan; memaksa plan lama selamanya juga dapat menghalangi perbaikan.

### Contoh Mekanisme Optimasi Tambahan

Pada Top-K, kandidat dengan batas nilai $A \le H$ dapat dicoba dahulu; jika hasil kurang dari k, perlu memperbesar H dan mengulang, bukan langsung mengembalikan hasil yang kurang. Untuk MV v=R⋈S, query R⋈S⋈T dapat menjadi v⋈T; sebaliknya filter sangat selektif dengan indeks dasar mungkin lebih baik kembali ke definisi R⋈S daripada membaca MV besar. Delta ekspresi kompleks dihitung bottom-up dari delta subekspresi; intersection menambahkan tuple baru hanya bila tuple ada di kedua sisi, dan membuangnya jika salah satu sisi kehilangan dukungan. Parametric optimization dapat mempersiapkan beberapa plan lalu memilih ketika parameter diketahui, atau melakukan reoptimization saat runtime dengan biaya optimasi tambahan.

### Contoh dan Maknanya

Misalkan dua group mempunyai ukuran 2 dan 100 record. Mengambil rata-rata sederhana dari kedua nilai AVG akan memberi bobot sama pada group kecil dan besar, sehingga hasil gabungannya dapat salah. Simpan SUM dan COUNT setiap group, lalu bagi total SUM dengan total COUNT. Contoh ini menunjukkan mengapa ringkasan yang terlihat cukup untuk ditampilkan belum tentu cukup untuk digabung atau dipelihara secara incremental.**Jebakan:** Subtopik ini ada di slide; dipelajari setelah jalur Pareto inti, bukan dihapus dari scope.

Sumber: 07 slide 59–77. Soal terkait: Rewrite Tanpa Menghilangkan Key.

## Sargability

Indeks hanya membantu jika predicate dapat diterjemahkan menjadi pencarian yang didukung strukturnya. Predicate yang **sargable** dapat dipakai sebagai batas pencarian access path, misalnya rentang nilai pada key yang terurut. Membungkus kolom dalam fungsi, konversi tipe, arithmetic, atau leading wildcard dapat menghalangi pemakaian indeks biasa. Karena itu, tuning sering menulis ulang kondisi agar batas pada nilai asli kolom terlihat langsung. Expression index dan kemampuan rewrite optimizer dapat mengubah hasil analisis pada DBMS tertentu.

Range setengah terbuka tanggal menghindari fungsi YEAR dan tetap mencakup seluruh jam pada hari akhir. B-tree dapat mendukung prefix terikat seperti LIKE 'And%' pada kondisi tipe/collation yang sesuai; '%And%' tidak memberikan prefix. Hash index hanya equality pada key, bukan substring/range.

### Contoh dan Maknanya

SQL-- Kebutuhan: seluruh transaksi tahun 2020 WHERE tanggal >= '2020-01-01' AND tanggal < '2021-01-01'**Lihat Teks dan LaTeX**

```
-- Kebutuhan: seluruh transaksi tahun 2020
WHERE tanggal >= '2020-01-01'
  AND tanggal <  '2021-01-01'
```

```

```

Rentang setengah terbuka ini mencakup seluruh tahun 2020 tanpa membungkus kolom dalam YEAR(tanggal), sehingga batas pencarian pada nilai tanggal terlihat langsung. Batas atas memakai awal tahun berikutnya agar waktu pada hari terakhir tetap tercakup. Pada kasus Andrea Hirata, perubahan substring menjadi equality mempunyai syarat berbeda: kebutuhan bisnis memang harus meminta nama penulis persis, karena kedua predicate tidak setara untuk semua data.

**Jebakan:** Mengurutkan predicate AND di teks SQL tidak menjamin urutan evaluasi; optimizer dapat menatanya ulang.

Sumber: 08 slide 6–16. Soal terkait: Audit SQL Andrea Hirata.

## Formulasi SQL dan Kesetaraan Hasil

Menulis SQL yang efisien dimulai dengan menyatakan kebutuhan hasil secara tepat. Tentukan kolom output, tabel sumber, hubungan join, filter baris atau group, dan ordering yang diperlukan. **Projection eksplisit** dapat mengurangi byte yang dibawa serta membuka peluang covering index. Penulisan INNER JOIN dengan ON membuat hubungan tabel mudah diperiksa, tetapi implicit join yang setara dapat menghasilkan plan yang sama. Jadi, bentuk query perlu dinilai dari kesetaraan hasil dan pekerjaan plan, bukan hanya gaya penulisannya.

WHERE menyaring baris sebelum grouping, HAVING menyaring group. OR dapat ditulis ulang menjadi UNION/UNION ALL hanya jika duplicate semantics tetap benar. Tanpa ORDER BY, urutan tidak dijamin. Jangan menghapus DISTINCT atau mengganti outer join hanya untuk membuat SQL tampak singkat.

### Contoh dan Maknanya

SQLSELECT c.nama, c.alamat, p.tanggal, p.biaya FROM Buku b JOIN Peminjaman p ON p.bid = b.bid JOIN Pelanggan c ON c.pid = p.pid WHERE b.penulis = 'Andrea Hirata' AND ((p.tanggal >= '2010-01-01' AND p.tanggal < '2011-01-01') OR (p.tanggal >= '2020-01-01' AND p.tanggal < '2021-01-01'));**Lihat Teks dan LaTeX**

```
SELECT c.nama, c.alamat, p.tanggal, p.biaya
FROM Buku b
JOIN Peminjaman p ON p.bid = b.bid
JOIN Pelanggan c ON c.pid = p.pid
WHERE b.penulis = 'Andrea Hirata'
AND ((p.tanggal >= '2010-01-01' AND p.tanggal < '2011-01-01')
  OR (p.tanggal >= '2020-01-01' AND p.tanggal < '2021-01-01'));
```

```

```

Query ini mengasumsikan kebutuhan bisnis meminta nama penulis persis Andrea Hirata dan tipe tanggal cocok dengan literal yang digunakan. Join menghubungkan buku, peminjaman, dan pelanggan; filter kemudian membatasi peminjaman pada tahun 2010 atau 2020. Output hanya memuat empat kolom yang diminta. Perubahan bentuk SQL ini tidak menjanjikan jumlah baris tertentu atau percepatan otomatis, karena keduanya tetap bergantung pada data dan plan yang dipilih.

**Jebakan:** Data 2020 lebih padat daripada 2010 pada latihan; estimasi uniform tahun bisa buruk. Indeks tersedia tidak menjamin dipakai kedua rentang.

Sumber: 08 slide 17–21. Soal terkait: Audit SQL Andrea Hirata.

## EXPLAIN dan Optimizer Hints

Dugaan bahwa sebuah indeks akan membantu perlu diperiksa melalui plan yang benar-benar dipilih DBMS. **EXPLAIN** memperlihatkan access path, urutan dan algoritme join, perkiraan baris, serta tahap seperti sort atau materialization. Varian actual execution plan dapat menambahkan actual rows, loops, waktu, dan spill, sehingga perkiraan dapat dibandingkan dengan kenyataan. Fitur dan sintaksnya bergantung pada DBMS, dan beberapa varian menjalankan query. Gunakan informasi ini untuk mencari penyebab pekerjaan berlebih sebelum memaksakan pilihan melalui hint.

Bandingkan estimated dengan actual rows. Selisih besar mengarah ke statistik usang, skew, atau korelasi. Optimizer hint memengaruhi keputusan tertentu, tetapi mengikat query pada fitur engine dan asumsi distribusi. Gunakan setelah memahami penyebab, lalu ukur pada workload representatif.

### Contoh dan Maknanya

Misalkan plan memperkirakan hanya 10 baris, tetapi eksekusi menghasilkan 100 ribu baris. Nested-loop yang semula tampak sesuai kini dapat melakukan lookup berulang jauh lebih banyak daripada perkiraan. Periksa statistik, distribusi data, dan indeks untuk memahami selisih tersebut sebelum memaksa algoritme join. Setelah melakukan rewrite, bandingkan hasilnya juga, termasuk duplikat dan NULL. Plan yang tampak lebih ringan baru berguna jika kebutuhan hasil tetap terpenuhi.**Jebakan:** Full scan tidak otomatis buruk dan index scan tidak otomatis baik. Hint lama dapat menjadi hambatan saat data berubah.

Sumber: 08 slide 22–24; 02 slide 20–21. Soal terkait: Audit SQL Andrea Hirata.

## Tabel Perbandingan Join dan Optimasi Query

Query tuning mempunyai beberapa keputusan yang berbeda. Logical rewrite mengubah susunan operasi dengan menjaga hasil, physical optimization memilih algoritme dan access path, sedangkan SQL tuning membantu menyatakan kebutuhan secara tepat. Karena itu, hash join adalah algoritme eksekusi, selection pushdown adalah transformasi, dan cost-based optimization adalah cara memilih plan. Ketiganya dapat dipakai bersama dalam satu query.

### Inti Pareto untuk Memilih Plan

Kurangi baris dan lebar record sedini mungkin jika kesetaraan hasil tetap terjaga, lalu hindari hasil antara yang membesar tanpa kebutuhan. Setelah itu, pilih join berdasarkan predicate, ukuran input setelah filter, indeks, ordering, dan memori. Anda cukup menjelaskan mengapa pekerjaan berkurang; tabel ini tidak meminta hitung cost numerik.

Geser tabel ke samping jika seluruh kolom belum terlihat. Tidak ada algoritme yang selalu paling cepat; kondisi input menentukan pilihan.

### Algoritme Join

| Algoritme | Cara Kerja / Syarat | Kelebihan | Kekurangan | Kapan Menjadi Kandidat |
| --- | --- | --- | --- | --- |
| Tuple Nested-Loop Join | Satu tuple outer dibandingkan dengan seluruh tuple inner; predicate dapat berupa equality maupun pertidaksamaan. | Algoritmenya sederhana dan mendukung kondisi join umum tanpa indeks atau ordering khusus. | Inner diperiksa berulang untuk setiap tuple outer, sehingga pekerjaan dapat besar jika outer besar. | Gunakan untuk input kecil atau predicate umum yang tidak didukung algoritme equality pada slide. |
| Block Nested-Loop Join | Beberapa tuple/page outer ditampung bersama, lalu satu pembacaan inner dipakai menguji seluruh kelompok itu. | Pengulangan akses inner dapat berkurang dibanding tuple nested-loop, dengan fleksibilitas predicate yang tetap luas. | Inner masih dapat dibaca berulang per kelompok outer. Manfaatnya dibatasi buffer dan ukuran relasi. | Pertimbangkan ketika indeks tidak tersedia dan buffer dapat menampung beberapa blok outer. |
| Indexed Nested-Loop Join | Untuk setiap tuple outer, indeks pada inner dipakai mencari pasangan join yang relevan. | Outer kecil dapat menghasilkan sedikit lookup selektif tanpa memindai seluruh inner berulang. | Memerlukan indeks yang sesuai. Outer besar atau banyak pasangan per key dapat memicu banyak lookup dan random page read. | Pertimbangkan ketika outer sudah kecil setelah filter dan inner memiliki access path yang mendukung predicate. |
| Merge Join | Dua input terurut pada join key dipindai dengan pointer yang bergerak maju; equality mempertemukan kelompok key yang sama. | Ordering yang sudah tersedia dapat dipakai tanpa sort baru, dan input dapat dibaca berurutan. | Input yang belum terurut memerlukan sort. Key duplikat memerlukan semua kombinasi pasangan, yang dapat membesar. | Pertimbangkan untuk equality join dengan input terurut atau ketika ordering juga berguna untuk tahap berikutnya. |
| Hash Join | Pada equality join, hash table dibuat dari sisi build lalu sisi probe mencari pada bucket yang sesuai; data besar dapat dipartisi. | Input tidak perlu terurut dan equality join besar dapat diproses melalui build/probe yang terkelompok. | Memerlukan memori atau penulisan partisi. Skew dan bucket overflow dapat memperburuk pekerjaan; key sebenarnya tetap dibandingkan. | Pertimbangkan untuk equality join besar yang tidak terurut ketika build atau partisinya dapat dikelola. |
| Double-Pipelined Join | State hash dari kedua sisi dipertahankan; tuple yang datang dicocokkan dengan sisi lain yang sudah tersedia. | Sebagian pasangan dapat dihasilkan ketika kedua input masih datang, sehingga tidak selalu menunggu satu sisi selesai seluruhnya. | Memerlukan state dan koordinasi kedua sisi. Bagian yang tidak muat masih memerlukan penanganan partisi atau materialization. | Pertimbangkan ketika kedua input datang bertahap dan keluaran awal bermanfaat; ini varian lanjutan pada slide. |

Istilah inner, left outer, right outer, dan full outer join menjelaskan record apa yang harus muncul pada hasil. Istilah tersebut berbeda dari algoritme fisik di tabel. Misalnya, hash outer join perlu menandai pasangan yang ditemukan lalu mengeluarkan record yang tidak mempunyai pasangan dengan NULL sesuai sisi yang dipertahankan. Algoritme apa pun tetap harus menghasilkan semua kombinasi yang sah ketika join key berulang.

Sumber: 06 Query Processing; lihat nested-loop, indexed nested-loop, merge, hash, dan double-pipelined join.

### Aliran Data dan Operator Pendukung

| Teknik | Cara Kerja | Kelebihan | Kekurangan / Batasan | Kapan Dipakai |
| --- | --- | --- | --- | --- |
| Materialization | Seluruh hasil satu operator disimpan sebelum tahap berikutnya menggunakannya. | Hasil dapat dipakai ulang dan batas pekerjaan jelas; cocok ketika suatu tahap membutuhkan hasil lengkap. | Penyimpanan serta pembacaan hasil antara menambah pekerjaan dan dapat memerlukan disk. | Gunakan ketika reuse, keterbatasan operator, atau kebutuhan penyimpanan hasil antara membenarkannya. |
| Pipelining | Tuple yang baru dihasilkan langsung diteruskan ke operator berikutnya melalui aliran eksekusi. | Hasil pertama dapat keluar lebih awal dan penyimpanan hasil antara dapat berkurang. | Operator blocking, misalnya sort global, tetap dapat menahan keluaran. State dan buffer tetap diperlukan. | Gunakan ketika operator berikutnya dapat bekerja dengan input yang belum lengkap. |
| External Sort-Merge | Potongan yang muat di RAM diurutkan sebagai run, kemudian digabung melalui beberapa putaran merge. | Data yang lebih besar daripada memori tetap dapat diurutkan untuk ORDER BY, merge join, atau operasi lain. | Run sementara dan putaran merge memerlukan pembacaan/penulisan tambahan; buffer membatasi banyaknya input merge. | Gunakan ketika ordering diperlukan dan seluruh data tidak muat RAM. |
| Sorting / Hashing untuk Grouping dan Distinct | Record dikelompokkan menurut key agar agregat atau duplikat dapat diproses bersama. | Operasi set, agregasi, dan duplicate elimination dapat diproses tanpa membandingkan semua pasangan record. | Hash membutuhkan pengelolaan memori/skew; sorting membutuhkan ordering. DISTINCT mengubah multiplicity jika semula duplikat diperlukan. | Pilih sesuai memori, ordering yang tersedia, serta kebutuhan set atau bag semantics. |

Sumber: External Sort-Merge, Operasi Relasional Lain, Materialization, dan Pipelining, berdasarkan deck 06.

### Transformasi dan Pemilihan Plan oleh Optimizer

| Teknik | Mekanisme | Kelebihan | Kekurangan / Syarat | Kapan Dipakai |
| --- | --- | --- | --- | --- |
| Selection Pushdown | Filter dipindah sedekat mungkin ke relasi asal bila aturan equivalence mengizinkan. | Lebih sedikit baris masuk ke join atau operator mahal berikutnya. | Filter agregat atau outer join tidak boleh sembarang dipindah karena hasil dapat berubah. | Gunakan ketika predicate hanya membutuhkan atribut relasi tersebut dan pemindahan menjaga semantics. |
| Projection Pushdown | Kolom yang tidak diperlukan dibuang lebih awal dengan tetap menyimpan atribut output, filter, dan join. | Record antara lebih ramping sehingga transfer, buffer, serta penyimpanan sementara dapat berkurang. | Key yang dibuang terlalu dini membuat join tidak dapat dilakukan. Projection juga dapat berinteraksi dengan duplikat dan operasi set. | Gunakan setelah semua kebutuhan atribut tahap berikutnya diidentifikasi. |
| Join Reordering | Urutan inner join diubah melalui aturan pertukaran dan pengelompokan yang sah. | Plan dapat menghindari hasil antara besar dan memanfaatkan filter atau access path lebih awal. | Relasi terkecil belum tentu pasangan awal terbaik jika fanout besar. Outer join tidak bebas ditukar seperti inner join. | Gunakan pada query multi-join dengan statistik dan predicate yang diketahui. |
| Heuristic Optimization | Aturan praktis seperti pushdown dan pengurangan hasil antara digunakan untuk mengarahkan pencarian plan. | Pencarian lebih sederhana dan cepat tanpa mengevaluasi semua kemungkinan. | Aturan umum dapat melewatkan plan yang lebih baik pada distribusi, indeks, atau ordering tertentu. | Gunakan untuk membatasi alternatif dan memberi alasan awal yang masuk akal. |
| Cost-Based Optimization | Alternatif physical plan dibandingkan memakai estimasi jumlah hasil dan sumber daya. | Beberapa faktor seperti ukuran, access path, algoritme, serta memori dapat dipertimbangkan bersama. | Statistik usang, asumsi uniform/independence yang salah, atau distribusi miring dapat membuat pilihan meleset. | Gunakan untuk memilih di antara alternatif; dalam scope ini cukup pahami alasan keputusan tanpa hitung cost numerik. |
| Dynamic Programming dan Interesting Order | Kandidat plan untuk subset join disimpan; ordering yang berguna dapat membuat beberapa kandidat perlu dipertahankan. | Pencarian tidak mengulang seluruh pekerjaan, dan hasil terurut dapat menguntungkan operator berikutnya. | Jumlah alternatif tetap bertambah bersama jumlah relasi. Plan termurah untuk satu tahap belum tentu terbaik untuk keseluruhan. | Gunakan saat enumerasi join order dan kebutuhan ordering saling memengaruhi. |
| Decorrelation / Semijoin | Subquery berkorelasi diubah menjadi join, semijoin, atau agregasi yang dapat diproses bersama jika setara. | Pengulangan pemrosesan inner per tuple outer dapat dikurangi. | EXISTS berbeda dari join biasa dalam jumlah duplikat. NULL dan agregasi juga membatasi transformasi. | Pertimbangkan ketika subquery memakai nilai outer dan bentuk setara memungkinkan pemrosesan bersama. |
| Materialized-View Rewrite | Bagian query digantikan dengan MV yang menyimpan hasil setara atau dapat diturunkan menjadi hasil yang diminta. | Join atau agregasi berulang dapat memakai hasil siap pakai. | MV memerlukan ruang, maintenance, dan freshness yang sesuai. MV besar belum tentu lebih baik daripada filter selektif pada tabel dasar. | Gunakan ketika query sering mengulang subekspresi yang hasilnya dapat dipelihara. |
| Top-K Optimization | Pencarian diarahkan pada kandidat yang berpeluang masuk k hasil terbaik sebelum memproses semuanya. | Pekerjaan dapat berkurang ketika ordering atau batas kandidat memungkinkan penghentian dini yang benar. | Jika kandidat belum menghasilkan cukup k baris, batas harus diperluas atau pencarian dilanjutkan. Hasil terbaik tetap harus terjamin. | Gunakan untuk query yang hanya meminta sedikit hasil teratas dengan aturan ordering jelas. |
| Join Minimization | Join yang terbukti tidak memengaruhi hasil dihilangkan menggunakan sifat skema serta query. | Operator dan akses data yang tidak diperlukan dapat dihapus. | Membuang tabel hanya karena kolomnya tidak ditampilkan dapat salah jika join memfilter atau menggandakan baris. Constraint harus cukup kuat. | Gunakan ketika key, foreign key, predicate, dan semantics membuktikan join dapat dieliminasi. |
| Multiquery Optimization | Beberapa query berbagi scan atau subhasil yang sama. | Pekerjaan yang berulang antarquery dapat dikerjakan bersama. | Koordinasi, penyimpanan hasil bersama, dan kebutuhan filter yang berbeda dapat menambah biaya. | Pertimbangkan ketika sejumlah query mempunyai subekspresi yang banyak bertumpang tindih. |
| Parametric Optimization / Reoptimization | Plan dipilih setelah nilai parameter diketahui atau diperbarui ketika informasi runtime menunjukkan estimasi meleset. | Plan dapat menyesuaikan selectivity parameter dan keadaan data yang berbeda. | Mempertahankan alternatif atau mengoptimasi ulang menambah pekerjaan. Plan stability perlu dipertimbangkan untuk konsistensi perilaku. | Gunakan ketika satu plan tidak sesuai untuk semua nilai parameter atau estimasi awal sering keliru. |

Halloween problem memberi batas kebenaran khusus pada update: perubahan suatu record tidak boleh membuat operator yang sedang memindai indeks mengunjunginya kembali sebagai target baru. Plan dapat memerlukan pemisahan atau materialization kandidat sebelum update. Contoh ini mengingatkan bahwa menghilangkan tahap perantara tidak selalu merupakan optimasi yang sah.

Sumber: 07 Query Optimization; konsep Equivalence Rules, Join Order, Statistik, Pemilihan Plan, Decorrelation, dan Optimasi Tambahan.

### SQL Tuning dan Pemeriksaan Plan

| Teknik | Mekanisme | Kelebihan | Kekurangan / Batasan | Kapan Dipakai |
| --- | --- | --- | --- | --- |
| Predicate yang Sargable | Predicate ditulis sebagai batas pada key yang dapat dipakai access path, misalnya rentang tanggal. | Indeks yang sesuai dapat mempersempit kandidat sebelum record lain dibaca. | Indeks dan selectivity tetap menentukan plan. Fungsi pada kolom dapat didukung expression index atau rewrite pada DBMS tertentu. | Pertimbangkan ketika fungsi, konversi, atau leading wildcard menghalangi pencarian indeks biasa. |
| Projection SQL yang Eksplisit | SELECT hanya menyebut kolom yang diperlukan. | Lebar hasil dapat berkurang dan peluang covering index dapat terbuka. | Manfaat fisiknya bergantung plan; membuang kolom yang dibutuhkan aplikasi mengubah kebutuhan hasil. | Gunakan ketika SELECT * membawa data yang tidak diperlukan. |
| Rewrite JOIN / EXISTS / OR | Bentuk SQL dipilih agar kebutuhan hubungan dan filter terlihat, sambil menjaga hasil setara. | Predicate lebih mudah diaudit dan beberapa bentuk dapat membuka alternatif plan. | Explicit JOIN tidak otomatis lebih cepat. EXISTS, JOIN, UNION, dan UNION ALL mempunyai perbedaan duplikat serta NULL. | Gunakan setelah menentukan apakah kebutuhan adalah keberadaan pasangan, semua pasangan, atau gabungan hasil. |
| EXPLAIN dan Actual Plan | Access path, join order, estimasi/aktual baris, loops, dan tahap blocking diperiksa. | Penyebab pekerjaan berlebih serta selisih estimasi dapat ditemukan sebelum perubahan dipilih. | EXPLAIN adalah alat diagnosis. Informasi dan varian yang benar-benar menjalankan query bergantung pada DBMS. | Gunakan untuk memeriksa dugaan tuning dan membandingkan perilaku sebelum serta sesudah perubahan. |
| Optimizer Hints | Petunjuk diberikan untuk memengaruhi pilihan optimizer jika didukung DBMS. | Plan dapat diarahkan ketika pilihan bawaan terbukti kurang sesuai. | Hint dapat menjadi tidak sesuai saat data atau workload berubah. Hint tidak memperbaiki kesalahan semantics atau statistik dengan sendirinya. | Gunakan setelah alasan kesalahan plan dipahami dan pengaruh hint telah diuji. |

Sumber: 08 SQL Performance Tuning; Sargability, Formulasi SQL, dan EXPLAIN dan Hints.

**Soal terkait:** UTS 2017/2018 no. 2a membandingkan nested-loop dan block nested-loop; no. 2c meminta counterexample; UTS 2019/2020 no. 2b menelusuri external sort-merge; UTS 2020/2021 no. 3b memakai heuristics. Gunakan Google Docs, Query Optimization, butir pertama untuk indeks pada plan dan SQL Performance Tuning, kasus Andrea Hirata untuk audit SQL.
