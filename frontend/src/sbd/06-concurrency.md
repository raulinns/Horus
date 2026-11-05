# 6. Concurrency Control: Lock-Based Protocol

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

## Soal dan Pembahasan Concurrency Control: Lock-Based Protocol

### Soal Asli dan Pola M6

5 Soal Bundel · 8 Soal atau Kelompok Soal Google Docs

Dahulukan bonus UAS 2025/2026 no. 5c(i) tentang escalation dan 5c(ii) tentang tree protocol; lanjutkan trace lengkap dari UTS 2020/2021. Soal lock-based concurrency muncul pada ketiga UTS. Automatic acquisition muncul pada UTS 2019/2020 dan 2020/2021, sedangkan multiple granularity muncul pada UTS 2017/2018 serta 2020/2021. Tree protocol muncul pada UTS 2020/2021. Utamakan trace request/grant/wait dan backlog, kemudian aturan umur untuk prevention, serta compatibility ancestor untuk granularity. Soal UAS tentang timestamp, validation, atau multiversion tidak dijadikan pengganti materi lock-based Anda.

### Lima Soal Pilihan dari Bundel, Terbaru Lebih Dahulu

Tahun terbaru yang relevan didahulukan; soal lama melengkapi variasi keterampilan. Nomor asli beserta subsoalnya dipertahankan. Satu pilihan dapat memuat beberapa subsoal yang menggunakan konteks bersama. Gunakan Cek Jawaban untuk membuka pembahasan.

**UAS 2025/2026 · No. 5c(i)Lock-Granularity Escalation**

Buka bundel · PDF 36

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2025/2026 · No. 5c(i) · halaman fisik PDF 36 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

c. Bonus, pilih 1 i. Jelasin lock-granularity escalation**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Lock-granularity escalation mengganti banyak lock kecil pada descendant dengan satu lock lebih besar pada ancestor, misalnya ribuan S(record) menjadi S(table). Tujuannya mengurangi ruang lock table dan biaya pengelolaan. Jika sebagian record ditulis dan seluruh tabel dibaca, SIX(table) dapat menjadi mode yang sesuai; jika seluruh lingkup perlu eksklusif, minta X(table).

Minta lock ancestor yang mencakup hak lama dan tunggu sampai grant diperoleh sebelum melepas descendant yang digantikannya. Intention locks pada ancestor di atasnya tetap harus benar. Escalation dapat tertahan oleh transaksi lain karena lock coarse mengurangi concurrency. Pada 2PL, jangan melepas lock kecil dahulu lalu meminta lock besar; langkah itu dapat melanggar fase growing/shrinking dan membuka celah perlindungan.

**UAS 2025/2026 · No. 5c(ii)Tree Protocol Mencegah Deadlock**

Buka bundel · PDF 36

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UAS 2025/2026 · No. 5c(ii) · halaman fisik PDF 36 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

c. Bonus, pilih 1 ii. Jelaskan tree protocol mencegah deadlock**Yang Dilatih.** Soal terbaru yang terkait materi ini; utamakan penjelasan mekanisme dan alasan, lalu gunakan soal UTS lebih lama untuk latihan penerapan.

Catatan soal ringkas UAS pada bundel, bukan naskah resmi lengkap. Cuplikan mencakup konteks bersama; hanya subsoal pada label yang dipilih.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Tree protocol mengatur perolehan lock mengikuti parent-child: lock pertama boleh pada node mana pun; setiap lock berikutnya hanya boleh diperoleh jika transaksi masih memegang lock parent-nya. Lock dapat dilepas lebih awal, tetapi node yang telah dilepas tidak boleh dikunci lagi. Pada varian kuliah semua lock adalah exclusive.

Untuk mendapat node yang sama, transaksi-transaksi harus melewati jalur parent yang sama, kecuali node itu adalah lock pertama. Urutan kepemilikan pada jalur ini tidak dapat dibalik lagi dengan kembali mengunci node yang dilepas. Karena itu, ketergantungan tunggu tidak dapat membentuk cycle. Aturan parent dan larangan relock bersama-sama yang memberi jaminan; sekadar menyimpan data sebagai tree belum cukup. Protokol menjamin conflict serializability dan bebas deadlock, tetapi pelepasan dini tidak otomatis menjamin cascadeless atau recoverability.

**UTS 2020/2021 · No. 5A2PL dan Wait-Die**

Buka bundel · PDF 12

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 5A · halaman fisik PDF 12 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tuliskan schedule eksekusi ketiga transaksi tersebut. Schedule harus memuat lock oleh Ty (SLy – Shared Lock, XLy – Exclusive Lock, UPy – Upgrade Lock, ULy - Unlock), eksekusi instruksi (Ry, Wy, atau Cy), serta penanda aborted (jika ada transaksi yang harus di-rollback – Ay). Beri penjelasan untuk jawaban Anda.**Yang Dilatih.** Soal menggabungkan automatic locking, upgrade, dan wait-die. Catat umur peminta dan holder, efek rollback, pelepasan lock, serta waktu restart sesuai ketentuan soal.

Seluruh konteks, urutan operasi, timestamp, dan aturan restart ada pada cuplikan. Bunyi aturan restart sumber tetap menjadi acuan, bukan asumsi default simulator.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan automatic read-S, upgrade saat write, seluruh lock ditahan sampai commit/abort, TS1=1,TS2=2,TS3=4, dan restart T2 setelah item penyebab abort bebas, sesuai teks sumber.

NotasiSL1(A);R1(A); SL2(B);R2(B); UP1(A);W1(A); SL3(C);R3(C); SL1(B);R1(B); UP1(B) WAIT; UP3(C);W3(C); UP2(B) request; A2;UL2(B); UP1(B) GRANT;W1(B);C1;UL1(A,B); SL2(B);R2(B);UP2(B);W2(B);C2;UL2(B); C3;UL3(C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(B);R2(B); UP1(A);W1(A);
SL3(C);R3(C); SL1(B);R1(B);
UP1(B) WAIT; UP3(C);W3(C);
UP2(B) request; A2;UL2(B);
UP1(B) GRANT;W1(B);C1;UL1(A,B);
SL2(B);R2(B);UP2(B);W2(B);C2;UL2(B);
C3;UL3(C);
```

```

```

T1 lebih tua daripada T2 sehingga boleh menunggu ketika upgrade B terhalang S2(B). Sebaliknya, upgrade B oleh T2 terhalang S1(B) milik transaksi lebih tua, sehingga wait-die membatalkan T2. Pelepasan S2(B) mengizinkan T1 melanjutkan; T2 belum boleh restart selama B masih dipegang T1. Setelah C1, T2 diulang dari R2(B), bukan hanya W2(B), kemudian menyelesaikan commit. T3 tidak berkaitan dengan A/B dan dapat menyelesaikan C secara independen.

**UTS 2020/2021 · No. 5B(i–ii)Tree Protocol**

Buka bundel · PDF 12

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 5B(i–ii) · halaman fisik PDF 12 · potongan 1**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tuliskan dua buah transaksi berikut ini yang mengikuti Tree Protocol dengan mengikuti partial ordering data di atas, lengkap dengan instruksi lock dan unlock serta commit. - T1 membaca nilai H dan K serta melakukan perubahan terhadap nilai K. - T2 membaca dan mengubah nilai A dan C. Tuliskan sebuah contoh schedule eksekusi konkuren kedua transaksi tersebut. Perlihatkan bahwa schedule yang dihasilkan serial-able.**Yang Dilatih.** Gunakan struktur partial ordering asli ketika memilih lock pertama dan ancestor yang harus tetap dipegang. Setelah membuat trace legal, tunjukkan serializability melalui ketergantungan konflik.

Struktur pohon/list asli ada dalam cuplikan. Penomoran i–ii dipertahankan pada gambar sumber.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Struktur list sumber berarti A mempunyai anak B dan F; B mempunyai anak C,E; C mempunyai anak D; F mempunyai anak G,K; G mempunyai anak H,I; I mempunyai anak J. Gunakan X untuk semua lock.

NotasiT1: XL1(F);XL1(G);XL1(H);R1(H);UL1(H);UL1(G); XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F); T2: XL2(A);R2(A);W2(A);XL2(B);XL2(C); R2(C);W2(C);C2;UL2(C);UL2(B);UL2(A);**Lihat Teks dan LaTeX**

```
T1: XL1(F);XL1(G);XL1(H);R1(H);UL1(H);UL1(G);
    XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F);
T2: XL2(A);R2(A);W2(A);XL2(B);XL2(C);
    R2(C);W2(C);C2;UL2(C);UL2(B);UL2(A);
```

```

```

T1 dapat mulai di F tanpa mengunci A; F dipertahankan sampai K terkunci. T2 mulai di A dan harus mengunci B sebelum C. Satu interleaving sah adalah:

NotasiXL1(F);XL1(G);XL1(H);R1(H); XL2(A);R2(A);W2(A);XL2(B);XL2(C);R2(C);W2(C); UL1(H);UL1(G);XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F); C2;UL2(C);UL2(B);UL2(A);**Lihat Teks dan LaTeX**

```
XL1(F);XL1(G);XL1(H);R1(H);
XL2(A);R2(A);W2(A);XL2(B);XL2(C);R2(C);W2(C);
UL1(H);UL1(G);XL1(K);R1(K);W1(K);C1;UL1(K);UL1(F);
C2;UL2(C);UL2(B);UL2(A);
```

```

```

Operasi database T1 hanya pada H,K dan T2 hanya pada A,C; tidak ada pasangan read/write berkonflik antartransaksi. Graph kosong sehingga kedua urutan serial ekuivalen. Tree lock pada F tidak otomatis mengunci ancestor A atau seluruh turunannya seperti hierarchical intention locking; ini dua protokol yang berbeda.

**UTS 2020/2021 · No. 5C(i–iii)Granularitas pada Tabel Pertandingan**

Buka bundel · PDF 12, 13

**Soal asli.** Cuplikan berikut mempertahankan bunyi soal, data, simbol, dan konteks pada bundel.

UTS 2020/2021 · No. 5C(i–iii) · halaman fisik PDF 12 · potongan 1UTS 2020/2021 · No. 5C(i–iii) · halaman fisik PDF 13 · potongan 2**Teks Bantu untuk Pencarian dan Salin**

Tata letak disederhanakan. Skema, tabel, ekspresi, serta keseluruhan konteks mengacu pada cuplikan asli di atas.

Tuliskan urutan perolehan lock oleh T1 yang sedang membaca seluruh record yang terdapat pada Tabel Pertandingan. Berikan penjelasan untuk jawaban Anda. Tuliskan urutan perolehan lock oleh T2 yang sedang membaca seluruh record pertandingan yang dilangsungkan pada tanggal “16-10-2020”. Berikan penjelasan untuk jawaban Anda. Pada saat yang bersamaan dengan T2, T3 ingin melakukan perubahan nilai atribut Wasit pada Tabel Pertandingan untuk 2 pertandingan pada tanggal “16-10-2020”. Tuliskan daftar lock yang diperlukan oleh T3. Apabila T3 harus berhenti/menunggu karena lock yang tidak kompatibel (dengan yang dipegang oleh T2) pada suatu item, tunjukkan pada posisi mana T3 berhenti.**Yang Dilatih.** Gunakan keterurutan tanggal untuk menentukan blok yang dibaca, lalu cocokkan mode T2 dan T3 pada node yang sama untuk menunjukkan titik wait. Membaca seluruh tabel dan membaca satu tanggal memerlukan pertimbangan granularity berbeda.

Konteks terdiri atas 15 blok, blocking factor 10, 15 tanggal berdistribusi uniform, serta hierarki database–table–block–record. Sumber membolehkan asumsi posisi blok dan record; nyatakan asumsi itu.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**i.** T1 memperoleh IS(DB), lalu S(Pertandingan), dan membaca seluruh tabel. S pada tabel melindungi semua record tanpa meminta S satu per satu.

**ii.** Ada 150 record, 15 tanggal seragam, sehingga sekitar 10 record per tanggal. Karena tabel terurut tanggal dan soal mengizinkan asumsi posisi, anggap seluruh record 16-10-2020 berada di blok Bk. T2 memperoleh IS(DB),IS(Pertandingan),S(Bk), lalu membaca record dalam blok itu. Jika satu kelompok tanggal melintasi dua blok, keduanya perlu dikunci.

NotasiT2: IS(DB);IS(Pertandingan);S(Bk);R2(Bk) T3: IX(DB);IX(Pertandingan);IX(Bk) WAIT**Lihat Teks dan LaTeX**

```
T2: IS(DB);IS(Pertandingan);S(Bk);R2(Bk)
T3: IX(DB);IX(Pertandingan);IX(Bk) WAIT
```

```

```

**iii.** IX(DB) dan IX(Pertandingan) T3 kompatibel dengan IS T2, tetapi IX(Bk) tidak kompatibel dengan S(Bk), sehingga T3 berhenti di blok sebelum memperoleh X pada dua record target. Setelah T2 melepas S(Bk), T3 dapat memperoleh IX(Bk),X(r1),X(r2), menulis Wasit, kemudian commit dan melepas lock dari bawah ke atas. Bagian iii menyebut T2 sebagai transaksi bersamaan; jika T1 bagian i juga masih aktif, T3 sudah tertahan lebih awal pada IX(Pertandingan) oleh S tabel milik T1.

### Latihan dari Google Docs

Penomoran di dokumen berulang pada setiap heading. Soal tanpa nomor tetap diberi label tanpa nomor. Bagian ini memuat pertanyaan sumber; jawaban yang ada di dokumen tidak diperlakukan sebagai kunci resmi.

**Google Docs · Concurrency Control · No. 1Menambah Lock dan Memeriksa Deadlock**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 40. Tahun ujian tidak dicantumkan pada latihan ini.

Consider the following two transactions: Add lock and unlock instructions to both transactions so that they follow the two-phase locking protocol. Can the execution of these two transactions result in a deadlock?**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Concurrency Control · halaman fisik PDF 40 · potongan 1**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Salah satu trace T1 yang mengikuti 2PL adalah SL1(A); R1(A); XL1(B); R1(B); W1(B); UL1(A); UL1(B)T2 dapat memakai SL2(B); R2(B); XL2(A); R2(A); W2(A); UL2(B); UL2(A)Komputasi lokal yang ada pada transaksi asli tetap diletakkan pada posisi semula. Dalam masing-masing trace, semua lock diperoleh sebelum unlock pertama.

Jika eksekusi konkuren memberikan S1(A) dan S2(B) lebih dahulu, T1 kemudian menunggu X(B) milik T2, sementara T2 menunggu X(A) yang terhalang T1. Wait-for graph membentuk T1→T2→T1. Jadi, kedua transaksi dapat mengikuti 2PL sekaligus mengalami deadlock, karena jaminan conflict serializability tidak menghapus kemungkinan saling menunggu.

**Google Docs · Concurrency Control · No. 2Legalitas Fixed Schedule pada 2PL**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 40. Tahun ujian tidak dicantumkan pada latihan ini.

Is the following schedule a two-phase locking (2PL) schedule (legal under 2PL protocol)? Explain. R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); W2(B); W1(C);**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Untuk no. 2, basic 2PL dengan pre-acquisition dapat mempertahankan schedule; automatic lock-on-access dan lock sampai commit mempunyai pembatasan berbeda.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

**Legal basic 2PL dengan pre-acquisition.** Setelah R3(B), T3 dapat UL3(B) karena tidak punya akses lanjutan. Sebelum W1(A), T2 dapat SL2(C),XL2(B), lalu UL2(A) setelah seluruh lock T2 diperoleh. T1 kini upgrade A dan menulis; T2 membaca C/B dan menulis B memakai lock yang sudah dimiliki, kemudian melepaskan B/C. T1 memperoleh X(C) dan menulis. Tiap transaksi tetap growing lalu shrinking.

Jika lock hanya boleh diminta pada akses pertama dan seluruh lock ditahan hingga commit, urutan read/write ini tidak dapat dipertahankan persis: W1(A) harus menunggu T2. Scheduler menghasilkan urutan baru. Jawaban “tidak legal” dalam dokumen latihan tidak memberi ruang untuk pre-acquisition; alasan tersebut tidak cukup untuk basic 2PL tanpa pembatasan tambahan.

**Google Docs · Concurrency Control · No. 3Automatic Acquisition of Locks**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 41. Tahun ujian tidak dicantumkan pada latihan ini.

Instructions from T1, T2, and T3 arrive in the following order. R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); C3; W2(B); C2; W1(C); C1; What is the final schedule if the 2-phase locking with automatic acquisition of locks is implemented by CC Manager?**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B); C3;UL3(B); UP2(B);W2(B); C2;UL2(A,B,C); UP1(A) GRANT;W1(A); XL1(C);W1(C);C1;UL1(A,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B);
C3;UL3(B); UP2(B);W2(B);
C2;UL2(A,B,C); UP1(A) GRANT;W1(A);
XL1(C);W1(C);C1;UL1(A,C);
```

```

```

UP1 saat wait adalah request, bukan grant. T1 tetap memegang S(A). Tidak terjadi deadlock: T2 dapat menyelesaikan lalu membebaskan A. Lihat simulator agar antrean dan mode setiap item terlihat.

**Google Docs · Concurrency Control · No. 4Wait-Die dan Wound-Wait**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 42. Tahun ujian tidak dicantumkan pada latihan ini.

Instructions from T1, T2, and T3 arrive in the following order. R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); C3; W2(B); C2; W1(C); C1; What is the final schedule if the 2-phase locking with automatic acquisition of locks with 1. wait-die deadlock prevention scheme 2. wound-wait deadlock prevention scheme is implemented by CC Manager? Assume that Timestamp (T1,T2,T3)=(1,2,3)**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan automatic read-S, upgrade saat write, dan pertahankan lock sampai commit/abort. Timestamp T1=1, T2=2, T3=3; restart mempertahankan timestamp. Notasi WAIT adalah request yang belum mendapat grant.

### Wait-Die

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B); C3;UL3(B); UP2(B);W2(B); C2;UL2(A,B,C); UP1(A) GRANT;W1(A); XL1(C);W1(C);C1;UL1(A,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B);
C3;UL3(B); UP2(B);W2(B);
C2;UL2(A,B,C); UP1(A) GRANT;W1(A);
XL1(C);W1(C);C1;UL1(A,C);
```

```

```

T1 yang lebih tua boleh menunggu S2(A). Pada saat T2 upgrade B, T3 sudah commit, sehingga tidak ada konflik dan tidak ada abort.

### Wound-Wait

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) request; A2;UL2(A); UP1(A) GRANT;W1(A); C3;UL3(B); XL1(C);W1(C);C1;UL1(A,C); SL2(A);R2(A); SL2(C);R2(C); SL2(B);R2(B); UP2(B);W2(B);C2;UL2(A,B,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) request; A2;UL2(A); UP1(A) GRANT;W1(A);
C3;UL3(B); XL1(C);W1(C);C1;UL1(A,C);
SL2(A);R2(A); SL2(C);R2(C); SL2(B);R2(B);
UP2(B);W2(B);C2;UL2(A,B,C);
```

```

```

T1 yang lebih tua membatalkan holder T2 yang lebih muda. Salah satu kebijakan restart yang sah adalah menunda T2 sampai T1 commit; seluruh operasi T2 yang masuk selama itu ditahan dan dijalankan ulang dari awal. Jika restart langsung, request ulang S2(A) harus menunggu X1(A), lalu hasil urutan operasi sukses tetap seperti trace di atas. Jangan mengeksekusi C2 asli saat program T2 yang baru belum selesai.

**Google Docs · Concurrency Control · No. 5Lock Awal Berdasarkan Seluruh Kebutuhan**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 44. Tahun ujian tidak dicantumkan pada latihan ini.

Berikut ini adalah urutan kedatangan operasi-operasi dari 3 buah transaksi yang berjalan secara konkuren ke Transaction Manager. Ry(A) dan Wy(A) menyatakan operasi yang dilakukan oleh transaksi Ty terhadap item data A, Cy menyatakan commit transaksi Ty. R1(X); W2(X); W2(Y); W3(Y); W1(X); C1; C2; C3; Apabila protokol konkurensi yang digunakan adalah two phase locking, tuliskan schedule yang dihasilkan dari eksekusi urutan operasi di atas. Schedule harus memuat urutan pemberian lock (termasuk jenis lock yang diperoleh – SL atau XL), eksekusi operasi (R atau W atau C), dan pembebasan lock (UL). Beri penjelasan untuk jawaban Anda. Asumsikan bahwa lock diminta saat pertama kali transaksi akan mengakses sebuah item data, dengan jenis lock yang disesuaikan berdasarkan keperluan akses item tersebut oleh transaksi (exclusive lock jika nilainya akan diubah oleh transaksi atau shared lock jika tidak akan diubah). Secara umum transaction manager akan memproses operasi berdasarkan urutan kedatangan. Namun, jika sebuah transaksi sedang terblok (karena menunggu lock), semua operasi dari transaksi tersebut yang diterima oleh transaction manager akan diantrikan hingga transaksi bisa jalan kembali. Transaction manager akan melanjutkan eksekusi operasi berikutnya yang diterima. Pada saat sebuah transaksi yang tadinya terblok dapat berjalan kembali, semua operasi transaksi tersebut yang berada di antrian akan mendapat prioritas untuk dieksekusi sebelum transaction manager kembali melayani operasi berikutnya yang diterima.**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Karena soal secara eksplisit memakai seluruh kebutuhan transaksi untuk memilih mode awal, R1(X) memperoleh X1(X) sejak awal karena T1 nantinya menulis X. T2 yang hendak menulis X harus menunggu, dan W2(Y) ikut mengantre karena transaksi itu sudah blocked. T3 dapat memperoleh X(Y), menulis Y, dan menahannya sampai C3. Setelah T1 menjalankan W1(X) dan C1, T2 mendapat X(X) lalu menjalankan W2(X), tetapi kemudian menunggu Y yang masih dipegang T3. C2 belum dapat dieksekusi karena operasi sebelumnya belum selesai. Setelah C3 melepas Y, T2 menyelesaikan W2(Y) dan C2. Urutan operasi yang berhasil dapat ditulis XL1(X); R1(X); XL3(Y); W3(Y); W1(X); C1; UL1(X); XL2(X); W2(X); C3; UL3(Y); XL2(Y); W2(Y); C2; UL2(X,Y)Pilih mode Look-Ahead pada simulator untuk asumsi ini, karena automatic read-S biasa memulai read dengan S lalu meng-upgrade saat write.

**Google Docs · Concurrency Control · No. 6Deadlock, Recovery, dan Prevention**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 46, 47, 48. Tahun ujian tidak dicantumkan pada latihan ini.

Diberikan 2 (dua) buah transaksi berikut ini. T1: SL(E); R(E); XL(F); R(F); XL(G); R(G); W(F); W(G); UL(F); UL(G); T2: SL(G); R(G); SL(F); R(F); XL(E); R(E); W(E); UL(G); UL(F); UL(E); 1. Perlihatkan sebuah contoh schedule konkuren dari eksekusi kedua transaksi tersebut dengan menggunakan protokol two phase locking yang memiliki kondisi deadlock. Perlihatkan wait-for graph pada saat terjadi deadlock. Jelaskan proses deadlock recovery yang dapat dilakukan pada kondisi deadlock pada poin a. Dengan menggunakan schedule yang Anda hasilkan pada poin a, jelaskan 2 (dua) strategi deadlock prevention yang dapat dilakukan sehingga dapat mencegah terjadinya deadlock.**Yang Dilatih.** Telusuri request, grant, wait, backlog, release, dan restart sesuai asumsi soal. 2PL, kebijakan memilih mode awal, dan pencegahan deadlock adalah aturan yang perlu dibedakan.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Jalankan prefix kedua transaksi berikut. T1 memperoleh S(E), sedangkan T2 memperoleh S(G) dan S(F); S pada item berbeda tidak saling menghalangi.

NotasiSL1(E);R1(E); SL2(G);R2(G);SL2(F);R2(F); XL1(F) WAIT; XL2(E) WAIT;**Lihat Teks dan LaTeX**

```
SL1(E);R1(E);
SL2(G);R2(G);SL2(F);R2(F);
XL1(F) WAIT; XL2(E) WAIT;
```

```

```

T1 menunggu T2 pada F, sementara T2 menunggu T1 pada E. Wait-for graph adalah T1→T2→T1. Untuk recovery, pilih misalnya T2 sebagai victim, undo write T2 bila ada, batalkan request X2(E), dan lepas S2(G),S2(F). T1 lalu memperoleh X(F), membaca F, memperoleh X(G), membaca G, menulis F dan G, melepas lock dan menyelesaikan transaksi. Restart T2 dari awal dengan timestamp semula; SL1(E) yang tidak mempunyai UL(E) pada potongan sumber tetap harus dibebaskan ketika transaksi berakhir.

Dengan asumsi TS1 < TS2, wait-die membolehkan T1 menunggu F tetapi membatalkan T2 ketika ia meminta E milik T1 yang lebih tua. Wound-wait membatalkan T2 lebih awal ketika T1 meminta F milik T2 yang lebih muda. Keduanya memutus pembentukan cycle; aturan umur harus diterapkan pada setiap request konflik, bukan setelah deadlock sudah dibiarkan terbentuk.

**Google Docs · Concurrency Control 2 · No. 1Tree Protocol**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 51. Tahun ujian tidak dicantumkan pada latihan ini.

 1.​ Diberikan 2 (dua) buah transaksi berikut ini. T1: R(E); R(F); R(G); W(F); W(G); T2: R(G); R(F); R(E); W(E); Tuliskan instruksi lock dan unlock pada kedua transaksi tersebut sehingga mengikuti TreeProtocol dengan partial ordering terhadap item berikut ini. Urutan perintah read dan write diasumsikan tidak berubah.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Concurrency Control 2 · halaman fisik PDF 51 · potongan 1**Yang Dilatih.** Gunakan parent yang masih dikunci untuk memperoleh lock berikutnya dan jangan mengunci ulang node yang sudah dilepas. Lock pertama tidak wajib root.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

Gunakan varian tree protocol dengan X lock untuk semua akses. Pada gambar, B adalah parent D,E,F dan D adalah parent G. Lock pertama boleh langsung B; A tidak perlu dikunci. Berikut dua program yang mempertahankan urutan read/write sumber.

NotasiT1: XL1(B);XL1(E);R1(E);UL1(E); XL1(F);R1(F);XL1(D);XL1(G);R1(G); W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B); T2: XL2(B);XL2(D);XL2(G);R2(G);UL2(G);UL2(D); XL2(F);R2(F);UL2(F);XL2(E);R2(E);W2(E); UL2(E);UL2(B);**Lihat Teks dan LaTeX**

```
T1:
XL1(B);XL1(E);R1(E);UL1(E);
XL1(F);R1(F);XL1(D);XL1(G);R1(G);
W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B);

T2:
XL2(B);XL2(D);XL2(G);R2(G);UL2(G);UL2(D);
XL2(F);R2(F);UL2(F);XL2(E);R2(E);W2(E);
UL2(E);UL2(B);
```

```

```

Setiap lock setelah yang pertama diperoleh ketika parent masih dipegang. Node yang telah dilepas tidak dikunci kembali. Kedua program legal tree protocol; memperoleh lock baru setelah melepas node lain tidak otomatis melanggar tree protocol, walaupun dapat melanggar 2PL. Jika dijalankan bersama, perebutan X(B) dapat membuat salah satu menunggu; itu bukan deadlock.

**Google Docs · Concurrency Control 2 · 2a–cCompatibility pada Hierarki Granularitas**

[Dokumen latihan](https://docs.google.com/document/d/1JZQjZVlJ5arUJYLzLTZU1ymFjZXKtfp1H28Tdt9acIk/edit) · halaman ekspor PDF 52, 53, 54, 56. Tahun ujian tidak dicantumkan pada latihan ini.

Hirarki granularitas item pada sebuah basis data didefinisikan sebagai berikut. a.​ Apabila T1 sedang melakukan penulisan untuk ra2 dan rb1, tuliskan daftar lock yang dimiliki oleh T1. Apakah pada saat ini T2 dapat melakukan penulisan untuk rb3? Tuliskan daftar lock yang diperoleh T2 hingga berhasil melakukan operasinya atau harus menunggu lock Apabila T1 sedang melakukan pembacaan untuk hampir semua record pada file Fb dan melakukan penulisan untuk rb3 dan rb4, tuliskan daftar lock yang dimiliki oleh T1. Apakah pada saat ini T2 dapat melakukan pembacaan untuk rb1? Bagaimana dengan T3 yang ingin melakukan penulisan terhadap rb5? Tuliskan daftar lock yang diperoleh T2 dan T3 hingga berhasil melakukan operasinya atau harus menunggu lock. ​ ​ c.​ Apabila T1 sedang melakukan operasi seperti pada soal b, apakah pada saat ini T2 dapat melakukan pembacaan untuk seluruh record pada Fb? Tuliskan daftar lock yang diperoleh T2 hingga berhasil melakukan operasinya atau harus menunggu lock.**Skema, Diagram, atau Tata Letak Sumber**

Google Docs · Concurrency Control 2 · halaman fisik PDF 52 · potongan 1**Yang Dilatih.** Periksa mode ancestor dari root ke record, lalu tentukan node pertama yang tidak kompatibel. SIX dapat membolehkan IS untuk pembaca record lain tetapi menghalangi IX atau S pada file yang sama.

Bentuk hierarki asli dipertahankan. Subsoal c merujuk kondisi pada b; keduanya perlu dibaca bersama.

Jawaban Anda (opsional)

Pembahasan penyusun berdasarkan materi dan konteks soal; bukan kunci resmi.

T1 yang membaca seluruh Fb dan menulis rb3 serta rb4 dapat memakai IX(DB), IX(A1), SIX(Fb), X(rb3), dan X(rb4). SIX memberi hak baca seluruh file sekaligus menyatakan niat menulis sebagian descendant, sementara X pada record melindungi write aktual.

T2 dapat membaca rb1 melalui IS(DB), IS(A1), IS(Fb), dan S(rb1), selama rb1 tidak di-X oleh transaksi lain. IS pada Fb kompatibel dengan SIX T1, sehingga pembacaan record lain masih diperbolehkan.

T3 yang hendak menulis rb5 harus meminta IX(Fb), tetapi SIX–IX tidak kompatibel sehingga T3 menunggu di tingkat file dan belum memperoleh X(rb5). T4 yang hendak membaca seluruh Fb memerlukan S(Fb), yang juga terhalang oleh SIX–S. Perbedaan hasil ini berasal dari luas hak yang diminta: membaca satu record melalui IS berbeda dari meminta S untuk seluruh file.

### Bagian a: Dua Write pada Record Berbeda

NotasiT1: IX(DB);IX(A1);IX(Fa);X(ra2);IX(Fb);X(rb1) T2: IX(DB);IX(A1);IX(Fb);X(rb3)**Lihat Teks dan LaTeX**

```
T1: IX(DB);IX(A1);IX(Fa);X(ra2);IX(Fb);X(rb1)
T2: IX(DB);IX(A1);IX(Fb);X(rb3)
```

```

```

IX pada ancestor saling kompatibel dan X pada rb3 tidak bertabrakan dengan X pada ra2/rb1, sehingga T2 boleh menulis rb3. Untuk bagian b, pembacaan hampir semua record Fb dapat dilindungi SIX(Fb) sebagai pilihan coarse lock yang sah: ia mencakup sedikit lebih banyak read tetapi menghemat lock. Untuk bagian c, S(Fb) yang diminta T2 tidak kompatibel dengan SIX(Fb) milik T1, sehingga T2 memperoleh IS(DB),IS(A1), lalu menunggu pada S(Fb).

### Pembahasan Terpandu dan Contoh Adaptasi

Bagian berikut merumuskan ulang pertanyaan untuk menuntun penalaran dan memberi contoh tambahan. Soal persis beserta konteks lengkapnya tersedia pada bank sumber di atas. Tulis jawaban sendiri, lalu gunakan Berikutnya untuk menelusuri pembahasan.

### Beri Lock pada Exercise 1

Slide 10a halaman 14; Google Docs · Concurrency Control no. 1

T1 membaca A,B lalu menulis B; T2 membaca B,A lalu menulis A. Tambahkan 2PL dan tunjukkan kemungkinan deadlock.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Salah satu trace T1 yang mengikuti 2PL adalah SL1(A); R1(A); XL1(B); R1(B); W1(B); UL1(A); UL1(B)T2 dapat memakai SL2(B); R2(B); XL2(A); R2(A); W2(A); UL2(B); UL2(A)

#### Penalaran

Komputasi lokal yang ada pada transaksi asli tetap diletakkan pada posisi semula. Dalam masing-masing trace, semua lock diperoleh sebelum unlock pertama.

#### Penalaran

Jika eksekusi konkuren memberikan S1(A) dan S2(B) lebih dahulu, T1 kemudian menunggu X(B) milik T2, sementara T2 menunggu X(A) yang terhalang T1. Wait-for graph membentuk T1→T2→T1.

#### Penalaran

Jadi, kedua transaksi dapat mengikuti 2PL sekaligus mengalami deadlock, karena jaminan conflict serializability tidak menghapus kemungkinan saling menunggu.

### Fixed Schedule: Periksa Asumsi Tersembunyi

Slide 10a halaman 15; Google Docs · Concurrency Control no. 2

R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); W2(B); W1(C)Apakah ini legal basic 2PL jika lock boleh diperoleh lebih awal? Bagaimana dengan automatic lock-on-access?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

**Legal basic 2PL dengan pre-acquisition.** Setelah R3(B), T3 dapat UL3(B) karena tidak punya akses lanjutan. Sebelum W1(A), T2 dapat SL2(C),XL2(B), lalu UL2(A) setelah seluruh lock T2 diperoleh. T1 kini upgrade A dan menulis; T2 membaca C/B dan menulis B memakai lock yang sudah dimiliki, kemudian melepaskan B/C. T1 memperoleh X(C) dan menulis. Tiap transaksi tetap growing lalu shrinking.

#### Penalaran

Jika lock hanya boleh diminta pada akses pertama dan seluruh lock ditahan hingga commit, urutan read/write ini tidak dapat dipertahankan persis: W1(A) harus menunggu T2. Scheduler menghasilkan urutan baru.

#### Penalaran

Jawaban “tidak legal” dalam dokumen latihan tidak memberi ruang untuk pre-acquisition; alasan tersebut tidak cukup untuk basic 2PL tanpa pembatasan tambahan.

### Automatic Lock Acquisition

Slide 10a halaman 19; Google Docs · Concurrency Control no. 3

R1(A); R2(A); R3(B); W1(A); R2(C); R2(B); C3; W2(B); C2; W1(C); C1Tulis schedule sukses berikut lock/unlock.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Notasi dan Hasil

NotasiSL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B); UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B); C3;UL3(B); UP2(B);W2(B); C2;UL2(A,B,C); UP1(A) GRANT;W1(A); XL1(C);W1(C);C1;UL1(A,C);**Lihat Teks dan LaTeX**

```
SL1(A);R1(A); SL2(A);R2(A); SL3(B);R3(B);
UP1(A) WAIT; SL2(C);R2(C); SL2(B);R2(B);
C3;UL3(B); UP2(B);W2(B);
C2;UL2(A,B,C); UP1(A) GRANT;W1(A);
XL1(C);W1(C);C1;UL1(A,C);
```

```

```

#### Penalaran

UP1 saat wait adalah request, bukan grant. T1 tetap memegang S(A).

#### Penalaran

Tidak terjadi deadlock: T2 dapat menyelesaikan lalu membebaskan A. Lihat simulator agar antrean dan mode setiap item terlihat.

### Wait-Die versus Wound-Wait

Slide 10a halaman 22,26; Bundel UTS 2020 no. 5A · PDF 12

TS1=1,TS2=2. Keduanya memegang S(A), lalu T1 meminta X(A). Apa yang terjadi di kedua skema? Bagaimana saat T2 meminta item yang di-X T1?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Dengan TS1=1 dan TS2=2, T1 lebih tua daripada T2. Ketika T1 meminta upgrade X(A) yang terhalang S milik T2, wait-die mengizinkan T1 menunggu, sedangkan wound-wait membatalkan T2 agar upgrade T1 dapat diberikan setelah lock penghalang dilepas.

#### Penalaran

Untuk keadaan sebaliknya, ketika T2 meminta item yang di-X oleh T1, wait-die membatalkan peminta T2, sedangkan wound-wait mengizinkan T2 menunggu holder yang lebih tua. T2 tetap memakai timestamp 2 jika restart.

#### Penalaran

Selalu identifikasi peminta, holder, dan umur sebelum menentukan wait atau abort, karena dua mekanisme tersebut memberi tindakan berbeda pada pasangan umur yang sama.

### Tree Protocol dan Parent

Google Docs · Concurrency Control 2 no. 1 · PDF 51

Pohon A→B,C; B→D,E,F; D→G,H. T1 membaca E,F,G lalu menulis F,G. Buat satu trace legal.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Notasi dan Hasil

NotasiXL1(B);XL1(E);R1(E);UL1(E); XL1(F);R1(F);XL1(D);XL1(G);R1(G); W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B);**Lihat Teks dan LaTeX**

```
XL1(B);XL1(E);R1(E);UL1(E);
XL1(F);R1(F);XL1(D);XL1(G);R1(G);
W1(F);W1(G);UL1(G);UL1(D);UL1(F);UL1(B);
```

```

```

#### Penalaran

Lock pertama boleh B sehingga A tidak wajib. B dipertahankan saat meminta F dan D; D dipertahankan saat meminta G.

#### Penalaran

E dilepas awal dan tidak di-lock kembali. Ini legal tree protocol, meskipun acquire F setelah unlock E melanggar 2PL.

#### Penalaran

Tidak menjamin cascadeless karena release sebelum commit dapat terjadi.

### SIX pada File

Google Docs · Concurrency Control 2 no. 2b–c; Bundel PDF 6,13

T1 membaca seluruh Fb dan menulis rb3,rb4. Bisakah T2 membaca rb1, T3 menulis rb5, atau T4 membaca seluruh Fb?

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

T1 yang membaca seluruh Fb dan menulis rb3 serta rb4 dapat memakai IX(DB), IX(A1), SIX(Fb), X(rb3), dan X(rb4). SIX memberi hak baca seluruh file sekaligus menyatakan niat menulis sebagian descendant, sementara X pada record melindungi write aktual.

#### Penalaran

T2 dapat membaca rb1 melalui IS(DB), IS(A1), IS(Fb), dan S(rb1), selama rb1 tidak di-X oleh transaksi lain. IS pada Fb kompatibel dengan SIX T1, sehingga pembacaan record lain masih diperbolehkan.

#### Penalaran

T3 yang hendak menulis rb5 harus meminta IX(Fb), tetapi SIX–IX tidak kompatibel sehingga T3 menunggu di tingkat file dan belum memperoleh X(rb5). T4 yang hendak membaca seluruh Fb memerlukan S(Fb), yang juga terhalang oleh SIX–S.

#### Penalaran

Perbedaan hasil ini berasal dari luas hak yang diminta: membaca satu record melalui IS berbeda dari meminta S untuk seluruh file.

### Look-Ahead Lock Berbeda dari Read-S

Google Docs · Concurrency Control no. 5

R1(X); W2(X); W2(Y); W3(Y); W1(X); C1; C2; C3Soal meminta mode lock berdasarkan seluruh kebutuhan transaksi.

**Kerjakan Dahulu**

Jawaban Anda**Cek Jawaban**

#### Penalaran

Karena soal secara eksplisit memakai seluruh kebutuhan transaksi untuk memilih mode awal, R1(X) memperoleh X1(X) sejak awal karena T1 nantinya menulis X. T2 yang hendak menulis X harus menunggu, dan W2(Y) ikut mengantre karena transaksi itu sudah blocked.

#### Penalaran

T3 dapat memperoleh X(Y), menulis Y, dan menahannya sampai C3. Setelah T1 menjalankan W1(X) dan C1, T2 mendapat X(X) lalu menjalankan W2(X), tetapi kemudian menunggu Y yang masih dipegang T3.

#### Penalaran

C2 belum dapat dieksekusi karena operasi sebelumnya belum selesai. Setelah C3 melepas Y, T2 menyelesaikan W2(Y) dan C2.

#### Penalaran

Urutan operasi yang berhasil dapat ditulis XL1(X); R1(X); XL3(Y); W3(Y); W1(X); C1; UL1(X); XL2(X); W2(X); C3; UL3(Y); XL2(Y); W2(Y); C2; UL2(X,Y)Pilih mode Look-Ahead pada simulator untuk asumsi ini, karena automatic read-S biasa memulai read dengan S lalu meng-upgrade saat write.
