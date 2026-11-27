---
title: "Concurrency Control: Lock-Based Protocol"
---

Bundel UTS 2017 no. 4a–b (PDF 6), UTS 2019 no. 4a (PDF 8), UTS 2020 no. 5A–C (PDF 12–13); Google Docs: Concurrency Control 1–2.

## Telusuri siapa memegang lock dan siapa menunggu.

Pada setiap operasi, tentukan lock yang diminta, apakah request mendapat grant, dan kapan lock dilepas. 2PL menjaga conflict serializability, tetapi transaksi masih dapat mengalami deadlock. Wait-die mengizinkan peminta tua menunggu, sedangkan wound-wait membatalkan holder muda yang menghalangi peminta tua. Untuk intention locks, periksa compatibility pada node yang sama sebelum melanjutkan ke descendant.

## Shared dan Exclusive Lock

Sebelum mengakses item, transaksi dapat diminta memperoleh izin berupa **lock**. Shared lock atau S memberi hak membaca dan dapat dimiliki beberapa transaksi bersamaan. Exclusive lock atau X memberi hak membaca serta menulis, tetapi tidak kompatibel dengan S maupun X milik transaksi lain pada item yang sama. Request yang belum diberikan belum memberi hak akses: transaksi harus menunggu grant. Pembedaan request dan grant ini menentukan apakah operasi dalam trace boleh benar-benar dijalankan.

Compatibility adalah syarat pada item yang sama dan antartransaksi. Pemegang S yang ingin write perlu upgrade X setelah semua pemegang S lain hilang. Memakai lock saja belum menjamin serializability: aturan kapan memperoleh dan melepas lock menentukan protokol.

### Contoh dan Maknanya

Misalkan T1 memperoleh SL1(A) lalu menjalankan R1(A), dan T2 memperoleh SL2(A) lalu menjalankan R2(A). Kedua read boleh berjalan karena S kompatibel dengan S. Ketika T1 kemudian meminta upgrade ke X(A), S milik T2 menjadi penghalang sehingga T1 belum boleh menulis. Dalam skema ini, T1 tetap memegang S(A) sambil menunggu. Request upgrade perlu dicatat terpisah dari grant agar trace tidak menjalankan write terlalu awal.**Jebakan:** WAIT bukan operasi read/write sukses. Jangan mengeksekusi operasi berikutnya transaksi yang terblok.

Sumber: 10a slide 5–7. Soal terkait: Beri Lock pada Exercise 1.

## Basic Two-Phase Locking

Memakai lock saja belum cukup untuk menjamin susunan transaksi yang benar; waktu memperoleh dan melepasnya juga harus diatur. **Basic two-phase locking atau 2PL** membagi transaksi menjadi growing phase, ketika lock boleh diperoleh tetapi belum dilepas, dan shrinking phase, ketika lock boleh dilepas tetapi tidak boleh diperoleh lagi. Saat lock terakhir diperoleh disebut lock point. Aturan ini menjamin conflict serializability, dengan urutan lock point sebagai dasar urutan serial ekuivalen.

2PL tidak menjamin bebas deadlock atau recoverable/cascadeless. Ia juga bukan syarat perlu untuk semua schedule conflict-serializable: ada schedule serializable yang tidak dapat dihasilkan 2PL. Untuk memeriksa transaksi, cari unlock pertama lalu pastikan tidak ada lock baru/upgrade setelahnya.

Batas fase ditentukan perilaku lock, bukan jumlah read/write atau jumlah transaksi. 10a slide 8,16

### Contoh dan Maknanya

Perhatikan SL1(A); XL1(B); R1(A); W1(B); UL1(A); UL1(B)Semua lock diperoleh sebelum unlock pertama, sehingga trace mengikuti 2PL. Sebaliknya, pada SL1(A); R1(A); UL1(A); XL1(B), transaksi meminta lock B setelah mulai melepaskan A. Trace kedua melanggar batas shrinking phase walaupun akses pada A sudah selesai. Untuk memeriksa soal, tandai unlock pertama lalu cari apakah masih ada acquire atau upgrade sesudahnya.**Jebakan:** Dua fase bukan berarti hanya dua lock atau dua transaksi. Operasi read/write dapat berlangsung dalam kedua fase jika lock yang dibutuhkan masih dimiliki.

Sumber: 10a slide 8,11–15. Soal terkait: Fixed Schedule: Periksa Asumsi Tersembunyi.

## Strict dan Rigorous 2PL

Basic 2PL mengatur dua fase kepemilikan lock, tetapi belum mewajibkan semua lock bertahan sampai transaksi berakhir. **Strict 2PL** menahan semua X lock sampai commit atau abort, sehingga transaksi lain tidak membaca atau menimpa hasil write yang belum selesai. Rigorous 2PL menahan S maupun X sampai akhir. Perbedaan waktu pelepasan ini memperkuat jaminan recovery, sementara kemungkinan deadlock tetap ada. Tabel berikut merangkum hubungan varian agar istilahnya dapat diperiksa terhadap asumsi soal.

| Varian | Yang Ditahan Sampai Commit/Abort | Jaminan |
| --- | --- | --- |
| Basic 2PL | Tidak diwajibkan semua | Conflict-serializable; deadlock masih mungkin |
| Strict 2PL | Semua X lock | Conflict-serializable, recoverable, cascadeless |
| Rigorous 2PL | Semua S dan X lock | Seperti strict; urutan commit dapat menjadi serial order |

Strict tetap mematuhi growing/shrinking untuk lock lainnya. Slide automatic acquisition menyatakan semua lock dilepas setelah commit/abort; perilaku tersebut rigorous pada terminologi tabel ini. Soal dapat menyebutnya “2PL” saja, jadi baca asumsi pelepasannya.

### Contoh dan Maknanya

T1 menulis X dan belum commit. Strict menahan X(X), sehingga T2 tidak dapat membaca hasil setengah jadi atau menimpanya. Tetapi T1 dan T2 masih bisa saling menunggu item lain, sehingga deadlock tidak otomatis hilang.**Jebakan:** Menahan lock sampai commit meningkatkan jaminan recovery, bukan membuktikan deadlock-free.

Sumber: 10a slide 11,17–18. Soal terkait: Automatic Lock Acquisition.

## Lock Conversion

Transaksi yang mula-mula hanya membaca mungkin kemudian perlu menulis item yang sama. Ia dapat meminta **upgrade dari S ke X**, tetapi permintaan itu menambah hak sehingga hanya boleh dilakukan pada growing phase dan harus menunggu holder lain yang tidak kompatibel. Sebaliknya, downgrade dari X ke S mengurangi hak dan termasuk shrinking phase. Setelah downgrade, transaksi 2PL tidak boleh memperoleh lock baru atau melakukan upgrade lagi. Jadi, perubahan mode tetap tunduk pada batas dua fase.

Setelah downgrade, transaksi tidak boleh meminta lock baru atau upgrade lagi. Dua transaksi yang sama-sama memegang S lalu meminta upgrade X dapat membentuk deadlock karena masing-masing masih menahan S.

### Contoh dan Maknanya

Misalkan T1 dan T2 sama-sama telah memperoleh S(A), lalu masing-masing meminta upgrade menjadi X(A). Request T1 harus menunggu S milik T2, dan request T2 harus menunggu S milik T1. Walaupun dua S yang telah diberikan saling kompatibel, dua permintaan upgrade membentuk deadlock. Karena itu, memeriksa compatibility harus memakai mode yang sedang diminta serta lock yang masih dipegang transaksi lain.**Jebakan:** Upgrade tidak otomatis sukses hanya karena transaksi sudah punya S pada item itu.

Sumber: 10a slide 16–18. Soal terkait: Automatic Lock Acquisition.

## Automatic Lock Acquisition

Pada **automatic lock acquisition**, DBMS menyisipkan permintaan lock ketika operasi akan mengakses data. Read meminta S jika belum memiliki S atau X, sedangkan write meminta X atau meng-upgrade S menjadi X. Dalam mekanisme slide, semua lock ditahan sampai commit atau abort. Jika request terhalang, operasi belum dijalankan dan operasi berikutnya dari transaksi itu masuk antrean. Karena transaksi lain masih dapat maju, urutan operasi yang benar-benar selesai dapat berbeda dari urutan kedatangannya.

Ketika transaksi sudah blocked, operasi barunya masuk backlog dan tidak boleh dieksekusi. Transaksi yang masih berjalan meminta mode yang diperlukan, lalu menunggu jika ada lock penghalang. Sementara itu, kedatangan operasi transaksi lain tetap dapat diproses. Commit atau abort melepas lock dan dapat membuka jalan bagi waiter; transaksi yang terbuka kemudian menjalankan backlog sesuai prioritas pada soal sebelum kedatangan berikutnya. Karena itu, tabel trace perlu mencatat status transaksi sekaligus status setiap lock.

Simulator memakai arrival order, read S/write X, lock sampai akhir, dan pemeriksaan ulang waiter sesuai urutan pertama terblok. Kebijakan restart dinyatakan per mode. Soal yang memberi X sejak read karena write mendatang adalah varian berbeda.

### Contoh dan Maknanya

Pada slide 10a halaman 19, operasi awalnya adalah R1(A), R2(A), R3(B), lalu W1(A). T1 belum dapat menulis A karena upgrade terhalang S2(A). T2 masih dapat membaca C dan B, sementara T3 dapat menyelesaikan transaksi melalui C3. Setelah W2(B) dan C2, lock T2 dilepas sehingga T1 memperoleh X(A), melanjutkan write yang tertunda, lalu menjalankan W1(C) dan C1. Trace ini menjelaskan mengapa transaksi blocked tidak menghentikan seluruh sistem.**Jebakan:** Jangan membuat X1(A) sejak R1(A) pada automatic read-S jika soal tidak memberi look-ahead. Latihan tertentu justru secara eksplisit meminta lock berdasarkan seluruh kebutuhan transaksi.

Sumber: 10a slide 17–19,26; Bundel PDF 8,12. Soal terkait: Automatic Lock Acquisition, Look-Ahead Lock Berbeda dari Read-S.

## Deadlock dan Starvation

Menunggu lock belum selalu bermasalah, sebab holder mungkin segera selesai dan melepasnya. **Deadlock** muncul ketika sekelompok transaksi saling menunggu sehingga tidak ada yang dapat maju tanpa intervensi. Wait-for graph menggambarkan keadaan ini dengan edge Ti→Tj ketika Ti menunggu lock yang dipegang Tj dalam mode yang berkonflik. Cycle menunjukkan kebuntuan pada model locking ini. Graph tersebut memotret ketergantungan menunggu saat ini, berbeda dari precedence graph yang mencatat urutan konflik untuk menguji serializability.

**Starvation** adalah satu transaksi terus tertunda/di-abort walau sistem secara keseluruhan tetap maju. Misalnya writer menunggu sementara reader baru terus diberi S. Antrean/fairness dan victim policy perlu mengatasinya.

Wait-for graph: kedua transaksi saling menunggu lock; cycle menunjukkan deadlock. 10a slide 9,24

### Contoh dan Maknanya

Misalkan T1 memegang X(A) dan T2 memegang X(B). Ketika T1 meminta X(B), wait-for graph mendapat edge T1→T2. Jika T2 kemudian meminta X(A), muncul edge T2→T1 dan terbentuk cycle, sehingga keduanya tidak dapat maju. Jika hanya permintaan pertama yang terjadi dan T2 masih dapat commit, keadaan itu baru berupa wait biasa. Satu edge belum cukup untuk menyimpulkan deadlock.**Jebakan:** Precedence cycle menilai conflict serializability; wait-for cycle menilai deadlock. Arah edge dan waktunya tidak boleh dicampur.

Sumber: 10a slide 9–10,20,24. Soal terkait: Beri Lock pada Exercise 1.

## Deadlock Detection dan Recovery

Jika sistem mengizinkan deadlock terjadi, ia memerlukan mekanisme untuk menemukan dan memutusnya. **Deadlock detection** membangun atau memperbarui wait-for graph lalu mencari cycle secara berkala. Setelah cycle ditemukan, recovery memilih transaksi korban untuk di-rollback agar lock yang menghalangi dapat dilepas. Pilihan korban mempertimbangkan biaya rollback, pekerjaan yang sudah dilakukan, dampak pada transaksi lain, dan riwayat abort. Karena itu, jawaban yang baik menyatakan alasan pemilihan korban, bukan sekadar mencoret satu transaksi.

Total rollback membatalkan seluruh transaksi lalu restart; partial rollback dapat mundur hanya sejauh cukup untuk melepas konflik, jika mekanisme sistem mengizinkan. Semua perubahan dan ketergantungan harus dipulihkan dengan benar; sekadar melepas lock tanpa membatalkan efek dapat merusak konsistensi. Jangan selalu memilih victim sama, atau starvation muncul.

### Contoh dan Maknanya

Pada T1↔T2, pilih T2 sebagai victim, undo efeknya, lepaskan X(B), lalu T1 memperoleh B dan maju. T2 diulang dengan input/state yang sah setelah kondisi memungkinkan. Jika dirty read sudah diizinkan, transaksi pembaca korban mungkin ikut rollback.**Jebakan:** Tidak ada jawaban victim unik tanpa kriteria biaya/policy. Nyatakan pilihan dan alasan.

Sumber: 10a slide 24–25. Soal terkait: Beri Lock pada Exercise 1.

## Pre-Declaration dan Lock Ordering

Deadlock dapat dicegah dengan menghilangkan kondisi yang memungkinkan transaksi saling menunggu secara melingkar. **Pre-declaration atau conservative locking** meminta seluruh lock yang diperlukan sebelum transaksi mulai dan baru mengizinkan pekerjaan ketika semuanya tersedia. Transaksi tidak menahan sebagian lock sambil menunggu sisanya, sehingga hold-and-wait terputus. Pendekatan ini membutuhkan pengetahuan tentang kebutuhan data sejak awal dan dapat mengurangi concurrency, karena lock mungkin harus diperoleh jauh sebelum data benar-benar dipakai.

**Global lock ordering** meminta item sesuai satu urutan yang konsisten, sehingga circular wait tidak terbentuk. Dapat memerlukan lock lebih dini daripada akses aktual dan tidak selalu mudah untuk key yang baru diketahui saat query berjalan.

### Contoh dan Maknanya

Misalkan sistem menetapkan urutan global A<B. T1 dan T2 yang membutuhkan kedua item harus meminta lock A dahulu, baru B. Aturan ini tetap berlaku walaupun operasi bisnis T2 membaca B lebih dahulu; T2 dapat memperoleh lock A lebih awal tanpa mengubah urutan read dan write program. Karena semua transaksi meminta lock dalam arah yang sama, pola saling menunggu dengan urutan item terbalik dapat dicegah.**Jebakan:** Sekadar “meminta semua lock” satu per satu sambil menahan yang berhasil belum memutus hold-and-wait. Conservative membutuhkan pengaturan all-or-none.

Sumber: 10a slide 21. Soal terkait: Wait-Die versus Wound-Wait.

## Wait-Die

**Wait-die** memutuskan siapa boleh menunggu berdasarkan umur transaksi, dengan timestamp lebih kecil berarti lebih tua. Ketika request terhalang, peminta yang lebih tua boleh menunggu holder yang lebih muda. Jika peminta justru lebih muda daripada holder yang menghalangi, peminta membatalkan dirinya sendiri lalu dapat diulang. Mekanisme ini non-preemptive karena request tidak memaksa holder abort. Periksa seluruh blocker: peminta hanya dapat menunggu jika ia lebih tua daripada semua holder yang menghalanginya.

Edge wait hanya bergerak tua→muda, sehingga cycle mustahil. Restart mempertahankan timestamp awal untuk mencegah transaksi terus menjadi termuda. Waktu restart bergantung kebijakan soal dan tidak mengubah aturan umur.

### Contoh dan Maknanya

Misalkan TS1=1 dan TS2=2, sehingga T1 lebih tua. Jika T1 meminta A yang dipegang T2, wait-die mengizinkan T1 menunggu karena arah penantiannya dari tua ke muda. Pada keadaan sebaliknya, T2 yang meminta A milik T1 harus abort dirinya, melakukan rollback, dan melepas lock. Jika T2 diulang, timestamp-nya tetap 2. Untuk beberapa blocker, keputusan menunggu hanya sah jika peminta lebih tua daripada semuanya.**Jebakan:** Yang die pada wait-die adalah peminta muda, bukan holder muda.

Sumber: 10a slide 22,26. Soal terkait: Wait-Die versus Wound-Wait.

## Wound-Wait

**Wound-wait** juga memakai umur transaksi, tetapi tindakan terhadap konflik berbeda. Peminta yang lebih tua memaksa holder muda rollback agar lock dapat dibebaskan; inilah tindakan wound. Peminta muda yang terhalang holder tua harus menunggu. Karena holder dapat dipaksa menjadi korban, mekanisme ini disebut preemptive. Saat transaksi diulang, timestamp awal tetap dipakai agar ia tidak selalu kembali menjadi yang termuda. Untuk menelusuri soal, catat siapa yang meminta dan siapa yang memegang lock sebelum menerapkan aturan umur.

Edge wait bergerak muda→tua, sehingga cycle mustahil. Jika terdapat beberapa blocker, semua holder muda dapat di-wound; jika masih ada holder lebih tua, peminta menunggu. Efek abort holder, pelepasan lock, dan restart harus dimasukkan ke trace, bukan sekadar mencoret operasi.

### Contoh dan Maknanya

Misalkan T1 dan T2 memegang S(A), lalu T1 meminta upgrade ke X(A) dengan TS1<TS2. Karena T1 lebih tua, wound-wait membatalkan T2 yang menjadi holder penghalang. Setelah efek T2 di-undo dan lock-nya dilepas, T1 dapat memperoleh X(A). T2 nantinya mengulang transaksinya dari awal dengan timestamp lama, bukan meneruskan begitu saja dari read terakhir. Langkah rollback dan release merupakan bagian penting dari trace.**Jebakan:** Jangan menukar mnemonik: wait-die tua menunggu; wound-wait tua menyerang. Simulator menunda restart korban sampai blocker penyebab selesai agar jejak deterministik.

Sumber: 10a slide 22,26. Soal terkait: Wait-Die versus Wound-Wait.

## Timeout

Sistem dapat membatasi waktu menunggu lock melalui **timeout**. Jika batas terlewati, transaksi dibatalkan sehingga lock miliknya dapat dilepas dan pekerjaan lain mungkin maju. Cara ini sederhana karena tidak memerlukan graph lengkap, tetapi waktu tunggu yang panjang belum membuktikan deadlock. Sebuah transaksi dapat menunggu pekerjaan sah yang memang lama. Karena itu, pemilihan batas timeout menukar kecepatan memutus kebuntuan dengan risiko membatalkan transaksi yang sebenarnya masih dapat selesai.

Batas terlalu pendek membatalkan transaksi yang sebenarnya akan segera maju. Batas terlalu panjang memperpanjang deadlock nyata. Transaksi yang terus terkena timeout dapat starvation, sehingga retry/backoff dan fairness penting.

### Contoh dan Maknanya

T1 menunggu laporan T2 yang butuh 8 detik, dengan timeout 5 detik. T1 abort meski T2 tidak menunggu siapa pun: tidak ada cycle. Sebaliknya cycle dua transaksi akhirnya terputus bila salah satu timeout.**Jebakan:** Timeout menyelesaikan wait yang terlalu lama; ia bukan bukti bahwa cycle telah ditemukan.

Sumber: 10a slide 23. Soal terkait: Beri Lock pada Exercise 1.

## Lock Manager dan Lock Table

Semua permintaan lock memerlukan tempat pengelolaan bersama agar keputusan grant konsisten. **Lock manager** menerima lock dan unlock, memeriksa compatibility, serta mengirim keputusan grant, wait, atau abort. Ia menyimpan lock table di memori yang mencatat holder, mode yang diberikan, dan antrean request per item. Daftar lock per transaksi juga membantu pelepasan saat commit atau abort. Dengan informasi ini, sistem dapat memeriksa siapa yang menghalangi request dan request mana yang dapat dilayani setelah unlock.

Request baru ditempatkan dalam antrean. Saat unlock, request berikut diperiksa apakah kini dapat diberi grant tanpa melanggar lock sebelumnya dan kebijakan fairness. Abort menghapus request granted maupun waiting dari transaksi itu. Lock manager mengatur concurrency, bukan menerjemahkan SQL.

Lock table membedakan request yang sudah diberi grant dengan request yang masih menunggu. 10b slide 2–3

### Contoh dan Maknanya

Misalkan lock table untuk A mencatat S milik T1 dan T2 sebagai granted, sementara X milik T3 masih mengantre. Jika setiap reader baru seperti T4 selalu didahulukan karena kompatibel dengan holder S, T3 dapat terus menunggu. Kebijakan antrean yang memperhatikan fairness dapat menahan reader baru agar writer akhirnya mendapat giliran. Jadi, compatibility dengan holder dan aturan urutan layanan perlu diperiksa bersama.**Jebakan:** Compatibility dengan holder saja bukan seluruh kebijakan antrean; ikuti fairness yang ditentukan soal.

Sumber: 10b slide 2–3. Soal terkait: Automatic Lock Acquisition.

## Tree Protocol

**Tree protocol** mengatur urutan lock berdasarkan pohon hubungan item. Dalam versi slide, transaksi hanya memakai X lock dan lock pertama boleh berada pada node mana pun. Untuk memperoleh lock berikutnya pada suatu node, transaksi harus masih memegang lock parent node itu. Unlock boleh dilakukan kapan pun, tetapi node yang sudah dilepas tidak boleh dikunci ulang oleh transaksi tersebut. Jadi, legalitas trace ditentukan oleh hubungan parent yang sedang dimiliki dan riwayat pelepasan, bukan aturan growing dan shrinking pada 2PL.

Protokol menjamin conflict serializability dan bebas deadlock, tetapi tidak otomatis recoverable/cascadeless karena unlock dapat sebelum commit. Ia dapat memerlukan lock ancestor yang datanya tidak dibaca. Tree protocol berbeda dari multiple-granularity locking walaupun keduanya menggambar pohon.

Tree protocol menggunakan partial order. Pohon mengikuti bagian relevan gambar latihan; node tambahan yang tidak dipakai dihilangkan. 10b slide 5; latihan CC2 PDF 51

### Contoh dan Maknanya

Misalkan B mempunyai dua child, E dan F, pada pohon A→B→{E,F}. Transaksi dapat mengambil X(B) sebagai lock pertama, mengunci dan membaca E, lalu melepas E. Selama B masih dikunci, transaksi boleh mengambil X(F) dan membacanya. Trace ini legal menurut tree protocol walaupun memperoleh lock F setelah melepas E, sehingga tidak memenuhi 2PL. Setelah B dilepas, transaksi tidak dapat meminta child baru melalui B yang sudah tidak dimilikinya.**Jebakan:** Root tidak wajib lock pertama pada tree protocol. Parent harus sedang dimiliki, bukan sekadar pernah dikunci.

Sumber: 10b slide 4–6. Soal terkait: Tree Protocol dan Parent.

## Multiple Granularity

Memasang satu lock untuk setiap record memberi ketelitian tinggi, tetapi dapat memenuhi lock table ketika banyak record diakses. **Multiple granularity** menyediakan pilihan tingkat, misalnya database, area, file, dan record pada slide. S atau X pada ancestor secara implisit melindungi seluruh subtree, sehingga transaksi tidak harus mengunci setiap descendant secara eksplisit. Pemilihan tingkat menukar overhead dengan concurrency: lock yang lebih luas lebih sedikit jumlahnya, tetapi juga lebih mudah menghalangi transaksi yang menyentuh bagian lain.

Fine granularity meningkatkan peluang transaksi pada record berbeda berjalan bersama, tetapi menambah lock overhead. Coarse granularity mengurangi jumlah lock, tetapi memperbesar konflik. Pemilihan level bergantung banyaknya record yang diakses dan pola transaksi lain.

### Contoh dan Maknanya

Membaca seluruh file dapat memakai S(file), bukan ribuan S(record). Menulis satu record memakai X(record) dan intention locks di ancestor. Dua penulis pada record berbeda dapat bersamaan jika hanya intention ancestor yang kompatibel.**Jebakan:** Pohon granularity menjelaskan containment, bukan aturan tree protocol. Multiple granularity tetap memakai compatibility dan 2PL.

Sumber: 10b slide 7–8. Soal terkait: SIX pada File.

## Intention Locks

Jika satu transaksi mengunci record, transaksi lain yang meminta lock pada seluruh file perlu mengetahui bahwa ada aktivitas di bawahnya. **Intention locks** menyampaikan informasi itu melalui ancestor. IS menyatakan niat memakai S di bawah, sedangkan IX menyatakan niat memakai X atau campuran S dan X. SIX menggabungkan hak baca seluruh subtree dengan niat menulis sebagian descendant. Intention lock sendiri tidak memberikan hak akses pada seluruh isi subtree; hak tersebut tetap mengikuti mode yang benar-benar diperoleh.

| Dimiliki / Diminta | IS | IX | S | SIX | X |
| --- | --- | --- | --- | --- | --- |
| IS | Ya | Ya | Ya | Ya | Tidak |
| IX | Ya | Ya | Tidak | Tidak | Tidak |
| S | Ya | Tidak | Ya | Tidak | Tidak |
| SIX | Ya | Tidak | Tidak | Tidak | Tidak |
| X | Tidak | Tidak | Tidak | Tidak | Tidak |

Matriks dibandingkan pada **node sama, transaksi berbeda**. IS kompatibel SIX agar pembaca record lain masih dapat berjalan, tetapi X pada descendant target tetap dapat menghentikannya.

### Contoh dan Maknanya

Misalkan T1 memegang SIX(F) dan X(r3). T2 masih dapat memperoleh IS(F) lalu S(r1), selama r1 tidak dikunci X oleh transaksi lain. Namun, T3 yang hendak menulis r5 memerlukan IX(F), dan request itu terhalang oleh SIX milik T1 walaupun r5 berbeda dari r3. Ini menunjukkan bahwa compatibility pada ancestor tetap harus dipenuhi sebelum melihat apakah record target berbeda.**Jebakan:** SIX bukan S+X pada node itu sendiri; kalau node di-X, tidak ada transaksi lain dapat IS di situ.

Sumber: 10b slide 9–10. Soal terkait: SIX pada File.

## Protokol Hierarki dan Escalation

Pada multiple-granularity locking, transaksi memperoleh lock dari root menuju leaf agar niat akses pada tingkat bawah diketahui lebih dahulu di ancestor. Semua request tetap diperiksa dengan matriks compatibility. Menurut slide, S atau IS pada node memerlukan parent IS atau IX, sedangkan X, IX, atau SIX memerlukan parent IX atau SIX. Jika ancestor sudah memberi S, hak baca turunannya tersedia secara implisit. Urutan ini menghubungkan pilihan mode pada satu record dengan perlindungan yang harus disiapkan sepanjang jalurnya.

Transaksi tidak boleh acquire lock baru setelah unlock pertama (2PL). Unlock parent hanya boleh jika tidak ada child yang masih dikunci: release leaf ke root. **Escalation** mengganti banyak lock kecil dengan S/X pada tingkat lebih tinggi setelah request tingkat tinggi berhasil; jika konflik, escalation dapat menunggu.

### Contoh dan Maknanya

Untuk membaca satu record, transaksi dapat memperoleh IS pada database, IS pada file, lalu S pada record. Untuk menulisnya, transaksi memperoleh IX pada database dan file, lalu X pada record. Jika seluruh file dibaca tetapi hanya sebagian record ditulis, gunakan IX pada database, SIX pada file, dan X pada record yang diubah. Saat melepaskan lock, lepaskan record lebih dahulu sebelum file dan database agar tidak meninggalkan child terkunci di bawah parent yang sudah dilepas.**Jebakan:** Jangan melepas lock kecil sebelum coarse lock pengganti berhasil. Escalation dapat menurunkan concurrency walau menghemat lock table.

Sumber: 10b slide 11. Soal terkait: SIX pada File.
