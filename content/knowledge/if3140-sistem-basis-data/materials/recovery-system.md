---
title: Recovery System
---

## Gambaran besar

Transaksi menjanjikan atomicity dan durability: semua perubahan transaksi terjadi atau tidak terjadi sama sekali, dan perubahan transaksi yang sudah commit tidak hilang. Kegagalan sistem dapat mengancam kedua janji tersebut kapan saja. Recovery system adalah bagian DBMS yang memulihkan basis data ke keadaan yang menjaga atomicity, consistency, dan durability setelah kegagalan terjadi.

Algoritme recovery selalu terdiri atas dua bagian. Bagian pertama adalah aksi selama pemrosesan transaksi normal untuk memastikan informasi yang cukup tersedia saat pemulihan. Bagian kedua adalah aksi setelah kegagalan untuk memulihkan isi basis data. Materi ini mengikuti urutan slide: klasifikasi kegagalan, struktur storage, recovery dan atomicity, log-based recovery, shadow paging, kegagalan non-volatile storage, dan remote backup system.

## Klasifikasi kegagalan

Kegagalan dikelompokkan menurut sumber dan dampaknya karena setiap jenis membutuhkan cara pemulihan yang berbeda.

| Jenis kegagalan | Penjelasan |
| --- | --- |
| Transaction failure | Logical error: transaksi tidak dapat selesai karena kondisi kesalahan internal. System error: DBMS harus menghentikan transaksi aktif karena kondisi kesalahan, misalnya deadlock. |
| System crash | Kegagalan perangkat keras atau perangkat lunak menghentikan sistem. Fail-stop assumption menganggap isi non-volatile storage tidak rusak oleh crash. |
| Disk failure | Isi disk rusak. Kerusakan dianggap dapat dideteksi, misalnya melalui checksum pada disk drive. |

DBMS juga memiliki banyak integrity check untuk mencegah kerusakan data pada disk.

> [!example] Contoh
> Dari slide 11 halaman 6. Transaksi $T_i$ memindahkan 50 dari rekening $A$ ke rekening $B$. Jika sistem gagal setelah $A$ dikurangi 50 tetapi sebelum $B$ ditambah 50, basis data berada dalam keadaan tidak konsisten: uang 50 hilang. Recovery harus membatalkan pengurangan $A$ atau menyelesaikan penambahan $B$.

## Struktur storage

Recovery bergantung pada sifat media penyimpanan. Volatile storage, seperti main memory, tidak bertahan setelah system crash. Non-volatile storage, seperti disk, bertahan setelah crash tetapi tetap dapat gagal dan kehilangan data. Stable storage adalah bentuk penyimpanan ideal yang bertahan dari semua kegagalan. Bentuk ini tidak benar-benar ada, tetapi dapat didekati dengan menyimpan beberapa salinan pada media non-volatile yang berbeda.

### Implementasi stable storage

Stable storage diimplementasikan dengan menyimpan beberapa salinan setiap blok pada disk terpisah, dan salinan dapat ditempatkan di lokasi jauh untuk melindungi dari bencana seperti kebakaran atau banjir. Transfer blok dapat berakhir dengan successful completion, partial failure, atau total failure. Untuk melindungi data selama transfer, sistem menulis informasi ke blok fisik pertama, lalu menulis informasi yang sama ke blok fisik kedua. Output dianggap selesai hanya setelah write kedua berhasil.

Jika kegagalan terjadi di tengah transfer, kedua salinan dapat menjadi tidak konsisten. Cara mahal untuk menemukannya adalah membandingkan kedua salinan setiap blok; cara yang lebih baik adalah mencatat disk write yang sedang berlangsung pada non-volatile storage. Saat pemulihan, jika salah satu salinan terdeteksi rusak, salinan itu ditimpa dengan salinan lain. Jika keduanya tidak rusak tetapi berbeda, blok kedua ditimpa dengan blok pertama.

### Akses data

Blok fisik berada di disk, sedangkan buffer block berada sementara di main memory. Operasi `input(A)` memindahkan blok fisik $A$ ke main memory, dan `output(B)` memindahkan buffer block $B$ ke disk. Setiap transaksi memiliki work area pribadi; `read(X)` menyalin nilai $X$ dari buffer ke variabel lokal, sedangkan `write(Y)` menyalin nilai variabel lokal ke buffer. Akibatnya, `write` tidak langsung mengubah disk; perubahan baru tersimpan di disk setelah blok yang bersangkutan di-output.

## Recovery dan atomicity

Pada contoh transfer 50 dari $A$ ke $B$, mengubah basis data secara langsung tanpa informasi tambahan tidak menjamin atomicity. Untuk menjamin atomicity, sistem harus lebih dahulu menuliskan informasi tentang perubahan ke stable storage sebelum mengubah basis data. Slide membahas dua pendekatan: log-based recovery sebagai mekanisme utama, serta shadow-copy dan shadow paging sebagai alternatif yang jarang dipakai.

## Log-based recovery

Log adalah barisan log record yang disimpan di stable storage. Log record dibuat pada tiga kejadian.

| Kejadian | Log record |
| --- | --- |
| $T_i$ mulai | `<Ti start>` |
| Sebelum $T_i$ menjalankan `write(X)` | `<Ti, X, V1, V2>`, dengan `V1` nilai lama dan `V2` nilai baru |
| $T_i$ selesai | `<Ti commit>` |

Ada dua pendekatan modifikasi basis data. Immediate database modification mengizinkan perubahan ditulis ke basis data sebelum transaksi commit, sedangkan deferred database modification menunda perubahan sampai transaksi commit. Materi ini memakai immediate database modification karena pendekatan itu yang dirinci slide.

> [!example] Contoh
> Dari slide 11 halaman 12. Transaksi $T_{10}$ memindahkan 50 dari $A$ ke $B$ dengan nilai awal $A = 1000$ dan $B = 2000$. Log yang dihasilkan adalah `<T10 start>`, `<T10, A, 1000, 950>`, `<T10, B, 2000, 2050>`, lalu `<T10 commit>`.

## Immediate database modification

Pada immediate database modification, update log record harus ditulis sebelum item basis data ditulis. Output blok yang diubah dapat terjadi kapan saja, dan urutannya boleh berbeda dari urutan write. Transaksi dianggap commit ketika commit log record-nya sudah di-output ke stable storage. Akibatnya, write yang dilakukan transaksi mungkin masih berada di buffer ketika transaksi commit dan baru di-output kemudian.

> [!example] Contoh
> Dari slide 11 halaman 14. Log berisi `<T0 start>`, `<T0, A, 1000, 950>`, `<T0, B, 2000, 2050>`, `<T0 commit>`, `<T1 start>`, `<T1, C, 700, 600>`, dan `<T1 commit>`. Blok $B_B$ dan $B_C$ di-output sebelum $T_1$ commit, sedangkan blok $B_A$ baru di-output setelah $T_0$ commit. Urutan output blok berbeda dari urutan write, dan hal ini diizinkan.

### Concurrency control dan recovery

Semua transaksi konkuren berbagi satu disk buffer dan satu log. Satu buffer block dapat berisi item yang diubah oleh lebih dari satu transaksi, dan log record dari transaksi berbeda dapat saling bersilangan di log. Slide mengasumsikan strict two-phase locking, sehingga update dari transaksi yang belum commit tidak terlihat oleh transaksi lain.

## Undo dan redo

Setelah kegagalan, sistem memakai log untuk menentukan perlakuan bagi setiap transaksi.

- $T_i$ perlu di-undo jika log berisi `<Ti start>` tetapi tidak berisi `<Ti commit>` maupun `<Ti abort>`.
- $T_i$ perlu di-redo jika log berisi `<Ti start>` dan berisi `<Ti commit>` atau `<Ti abort>`.

Operasi `undo(Ti)` mengembalikan semua item yang diubah $T_i$ ke nilai lamanya, berjalan mundur dari log record terakhir $T_i$. Setiap kali item $X$ dikembalikan ke nilai lama $V$, sistem menulis log record khusus `<Ti, X, V>`. Setelah undo selesai, sistem menulis `<Ti abort>`. Sebaliknya, `redo(Ti)` mengisi semua item yang diubah $T_i$ dengan nilai baru, berjalan maju dari log record pertama $T_i$, dan tidak menulis log apa pun.

Transaksi yang sudah abort ikut di-redo karena log-nya sudah memuat record undo `<Ti, X, V>`. Redo terhadap seluruh record tersebut mengulang pembatalan, sehingga hasil akhirnya tetap nilai lama.

> [!example] Contoh
> Dari slide 11 halaman 18, untuk tiga kemungkinan waktu crash. Jika log berakhir setelah `<T0, B, 2000, 2050>`, $T_0$ di-undo: $B$ dikembalikan ke 2000 dan dicatat `<T0, B, 2000>`, $A$ dikembalikan ke 1000 dan dicatat `<T0, A, 1000>`, lalu ditulis `<T0 abort>`. Jika log berakhir setelah `<T1, C, 700, 600>`, $T_0$ di-redo ($A = 950$, $B = 2050$) dan $T_1$ di-undo ($C = 700$, dicatat `<T1, C, 700>` dan `<T1 abort>`). Jika log berakhir setelah `<T1 commit>`, $T_0$ dan $T_1$ sama-sama di-redo.

> [!warning] Miskonsepsi umum
> Ada anggapan bahwa transaksi yang sudah commit tidak perlu diproses saat recovery. Pada no-force policy, write transaksi yang sudah commit mungkin belum sampai ke disk, sehingga transaksi tersebut tetap perlu di-redo.

## Checkpoint

Tanpa checkpoint, recovery harus memindai seluruh log dan me-redo banyak transaksi yang hasilnya sebenarnya sudah ada di disk. Checkpoint menyederhanakan recovery. Saat checkpoint, sistem menjalankan tiga langkah berikut, dan semua update dihentikan selama checkpoint berlangsung.

1. Output semua log record yang berada di main memory ke stable storage.
2. Output semua buffer block yang diubah ke disk.
3. Tulis log record `<checkpoint L>` ke stable storage, dengan $L$ daftar semua transaksi yang aktif saat checkpoint.

Saat recovery, sistem memindai log mundur dari akhir untuk menemukan `<checkpoint L>` terbaru. Hanya transaksi yang ada di $L$ atau mulai setelah checkpoint yang perlu di-redo atau di-undo, karena transaksi yang commit atau abort sebelum checkpoint sudah meng-output semua update-nya ke stable storage. Sebagian log sebelum checkpoint mungkin masih dibutuhkan untuk undo, sehingga pemindaian mundur dilanjutkan sampai `<Ti start>` ditemukan untuk setiap $T_i$ di $L$. Bagian log sebelum `<Ti start>` paling awal tersebut tidak dibutuhkan lagi dan dapat dihapus.

> [!example] Contoh
> Dari slide 11 halaman 21. $T_1$ selesai sebelum checkpoint, sehingga dapat diabaikan. $T_2$ dan $T_3$ commit setelah checkpoint tetapi sebelum system failure, sehingga di-redo. $T_4$ belum selesai saat system failure, sehingga di-undo.

## Algoritme recovery

Algoritme recovery menggabungkan semua komponen di atas. Selama operasi normal, sistem menulis `<Ti start>` saat transaksi mulai, `<Ti, Xj, V1, V2>` untuk setiap update, dan `<Ti commit>` saat transaksi selesai.

### Transaction rollback saat operasi normal

Untuk me-rollback $T_i$ selama operasi normal, sistem memindai log mundur dari akhir. Untuk setiap log record $T_i$ berbentuk `<Ti, Xj, V1, V2>`, sistem menulis `V1` ke `Xj` dan menulis log record `<Ti, Xj, V1>`. Record ini disebut compensation log record. Begitu `<Ti start>` ditemukan, pemindaian berhenti dan sistem menulis `<Ti abort>`.

### Recovery setelah kegagalan

Recovery setelah kegagalan terdiri atas dua fase. Redo phase memutar ulang update semua transaksi, baik yang commit, abort, maupun belum selesai. Undo phase kemudian membatalkan semua transaksi yang belum selesai.

**Redo phase.**

1. Temukan `<checkpoint L>` terakhir dan isi undo-list dengan $L$.
2. Pindai maju dari record checkpoint tersebut.
3. Setiap kali menemukan `<Ti, Xj, V1, V2>` atau `<Ti, Xj, V2>`, redo dengan menulis `V2` ke `Xj`.
4. Setiap kali menemukan `<Ti start>`, tambahkan $T_i$ ke undo-list.
5. Setiap kali menemukan `<Ti commit>` atau `<Ti abort>`, hapus $T_i$ dari undo-list.

**Undo phase.**

1. Pindai log mundur dari akhir.
2. Setiap kali menemukan `<Ti, Xj, V1, V2>` dengan $T_i$ di undo-list, tulis `V1` ke `Xj` dan tulis `<Ti, Xj, V1>`.
3. Setiap kali menemukan `<Ti start>` dengan $T_i$ di undo-list, tulis `<Ti abort>` dan hapus $T_i$ dari undo-list.
4. Berhenti ketika undo-list kosong, yaitu ketika `<Ti start>` sudah ditemukan untuk setiap transaksi di undo-list.

Setelah undo phase selesai, pemrosesan transaksi normal dapat dimulai kembali.

![Alur redo phase dan undo phase pada algoritme recovery](diagrams/recovery-algorithm.svg)

> [!example] Contoh
> Dari slide 11 halaman 27. Log berisi `<T0 start>`, `<T0, B, 2000, 2050>`, `<T1 start>`, `<checkpoint {T0, T1}>`, `<T1, C, 700, 600>`, `<T1 commit>`, `<T2 start>`, `<T2, A, 500, 400>`, `<T0, B, 2000>`, dan `<T0 abort>`, lalu terjadi crash. Rollback $T_0$ sudah terjadi selama operasi normal. Redo phase mulai dengan undo-list $\{T_0, T_1\}$, menghapus $T_1$ saat commit, menambah $T_2$ saat start, lalu menghapus $T_0$ saat abort, sehingga undo-list akhir adalah $\{T_2\}$. Undo phase mengembalikan $A$ ke 500, menulis `<T2, A, 500>`, lalu menulis `<T2 abort>`.

> [!warning] Miskonsepsi umum
> Undo phase tidak berhenti di record checkpoint. Pemindaian mundur berlanjut sampai `<Ti start>` setiap transaksi di undo-list ditemukan, walaupun record start tersebut berada sebelum checkpoint.

Demo terkait: log-recovery.js di Laboratorium membangun isi log dari schedule, lalu menjalankan redo phase dan undo phase.

Soal terkait: Latihan Recovery System pada Peta Soal.

## Log record buffering

Menulis setiap log record langsung ke stable storage terlalu mahal. Oleh karena itu, log record di-buffer di main memory dan di-output ketika satu blok log penuh atau ketika ada operasi log force. Log force dilakukan untuk meng-commit transaksi, dan satu operasi output dapat memuat beberapa log record sekaligus.

Buffering ini aman hanya jika tiga aturan dipatuhi.

1. Log record di-output ke stable storage sesuai urutan pembuatannya.
2. Transaksi $T_i$ masuk ke keadaan commit hanya setelah `<Ti commit>` di-output ke stable storage.
3. Sebelum sebuah blok data di main memory di-output ke basis data, semua log record yang berkaitan dengan data di blok tersebut harus sudah di-output ke stable storage. Aturan ini disebut write-ahead logging (WAL).

WAL menjamin bahwa informasi undo untuk setiap blok yang sudah di-output selalu tersedia. Tanpa WAL, blok yang berisi perubahan transaksi uncommitted dapat sampai ke disk sementara log record berisi nilai lamanya hilang dari buffer saat crash, sehingga perubahan itu tidak dapat dibatalkan.

> [!example] Contoh
> Dari buku Silberschatz bagian 19.5.2. Log berisi `<T0 start>` dan `<T0, A, 1000, 950>`, lalu $T_0$ meminta `read(B)` ketika main memory penuh dan blok $A$ dipilih untuk di-output. Jika blok $A$ di-output tanpa WAL dan crash terjadi, basis data berisi $A = 950$, $B = 2000$, dan $C = 700$, yaitu keadaan tidak konsisten. Dengan WAL, `<T0, A, 1000, 950>` sudah ada di stable storage sebelum blok $A$ di-output, sehingga recovery dapat mengembalikan $A$ ke 1000.

## Database buffering

Database buffering menentukan kapan blok data yang diubah boleh ditulis ke disk. Buku mendefinisikan dua pasang kebijakan. Force policy mengharuskan semua blok yang diubah transaksi di-output saat commit, sedangkan no-force policy mengizinkan transaksi commit walaupun sebagian blok yang diubahnya belum ditulis ke disk. No-steal policy melarang blok yang diubah transaksi aktif ditulis ke disk, sedangkan steal policy mengizinkannya.

Sistem pada umumnya memakai no-force dan steal. No-force mempercepat commit dan mengizinkan beberapa update terkumpul pada satu blok sebelum di-output. Steal diperlukan karena no-steal tidak bekerja untuk transaksi dengan banyak update: buffer dapat penuh oleh blok yang tidak boleh dikeluarkan. Kedua kebijakan ini aman selama WAL dipatuhi.

Agar tidak ada update yang berlangsung ketika blok di-output, sistem menjalankan langkah berikut.

1. Peroleh exclusive latch pada blok, sehingga tidak ada update yang sedang berjalan pada blok itu.
2. Lakukan log flush.
3. Output blok ke disk.
4. Lepaskan latch pada blok.

> [!warning] Miskonsepsi umum
> Steal tidak berarti data uncommitted bocor ke transaksi lain. Steal hanya mengatur kapan blok boleh ditulis ke disk; visibilitas antartransaksi tetap diatur concurrency control, misalnya strict two-phase locking.

## Shadow paging

Shadow-copy dan shadow paging adalah alternatif log-based recovery yang jarang dipakai. Pada shadow-copy, sebuah `db-pointer` menunjuk salinan basis data saat ini; update dilakukan pada salinan baru, lalu `db-pointer` dialihkan ke salinan baru tersebut.

Shadow paging menerapkan gagasan yang sama pada tingkat page dan berguna jika transaksi dijalankan secara serial. Selama transaksi berjalan, sistem memelihara dua page table, yaitu current page table dan shadow page table. Shadow page table disimpan di non-volatile storage dan tidak pernah diubah selama eksekusi, sehingga keadaan sebelum transaksi selalu dapat dipulihkan. Pada awalnya, kedua page table identik, dan hanya current page table yang dipakai untuk mengakses data. Ketika sebuah page akan ditulis untuk pertama kalinya, page tersebut disalin ke page yang tidak terpakai, current page table diarahkan ke salinan itu, lalu update dilakukan pada salinan.

### Commit pada shadow paging

Untuk meng-commit transaksi, sistem menjalankan langkah berikut.

1. Flush semua page yang diubah di main memory ke disk.
2. Output current page table ke disk.
3. Jadikan current page table sebagai shadow page table baru dengan memperbarui pointer di lokasi tetap pada disk agar menunjuk current page table.

Begitu pointer tersebut ditulis, transaksi dianggap commit. Setelah crash, recovery tidak diperlukan; transaksi baru dapat langsung berjalan memakai shadow page table. Page yang tidak ditunjuk oleh current page table maupun shadow page table perlu di-garbage collect.

### Kelebihan dan kekurangan

Shadow paging tidak memiliki overhead penulisan log record, dan recovery-nya sangat sederhana. Namun, kekurangannya lebih besar.

- Menyalin seluruh page table sangat mahal. Biaya ini dapat dikurangi dengan page table berbentuk B+-tree, sehingga hanya path menuju leaf yang diubah yang perlu disalin.
- Overhead commit tetap tinggi karena setiap page yang diubah dan page table harus di-flush.
- Data menjadi terfragmentasi, karena page yang saling berkaitan terpisah di disk.
- Page berisi versi lama harus di-garbage collect setelah setiap transaksi selesai.
- Algoritme ini sulit diperluas agar transaksi dapat berjalan konkuren, sedangkan log-based scheme lebih mudah diperluas.

## Kegagalan non-volatile storage

Pembahasan sebelumnya mengasumsikan non-volatile storage tidak hilang. Untuk menangani kehilangan non-volatile storage, sistem secara berkala melakukan dump, yaitu menyalin seluruh isi basis data ke stable storage dengan teknik yang mirip checkpoint. Tidak ada transaksi yang boleh aktif selama dump, dan langkahnya sebagai berikut.

1. Output semua log record yang berada di main memory ke stable storage.
2. Output semua buffer block ke disk.
3. Salin isi basis data ke stable storage.
4. Output record `<dump>` ke log di stable storage.

Untuk pulih dari disk failure, sistem memulihkan basis data dari dump terbaru, lalu memakai log untuk me-redo semua transaksi yang commit setelah dump. Prosedur ini dapat diperluas agar transaksi tetap aktif selama dump; perluasan ini disebut fuzzy dump atau online dump dan mirip dengan fuzzy checkpointing.

## Remote backup system

Remote backup system memberi high availability dengan mengizinkan pemrosesan transaksi tetap berjalan walaupun primary site hancur. Primary site mengirim log record ke backup site di lokasi lain, dan backup site memakai log tersebut untuk menjaga salinannya tetap mutakhir.

### Deteksi kegagalan dan pengalihan kendali

Backup site harus mendeteksi kegagalan primary site dan membedakannya dari kegagalan link. Untuk itu, sistem memelihara beberapa communication link antara primary dan remote backup, serta memakai heart-beat message. Untuk mengambil alih kendali, backup site menjalankan recovery memakai salinan basis datanya dan semua log record yang diterimanya dari primary: transaksi yang selesai di-redo, dan transaksi yang belum selesai di-rollback. Setelah mengambil alih, backup site menjadi primary baru. Untuk mengembalikan kendali ke primary lama setelah pulih, primary lama harus menerima redo log dari backup lama dan menerapkan semua update secara lokal.

### Waktu pemulihan

Untuk mengurangi waktu takeover, backup site secara berkala memproses redo log record, melakukan checkpoint, lalu dapat menghapus bagian log yang lebih awal. Konfigurasi hot-spare mempercepat takeover lebih jauh: backup terus memproses redo log record saat tiba dan menerapkan update secara lokal. Ketika kegagalan primary terdeteksi, backup cukup me-rollback transaksi yang belum selesai dan siap memproses transaksi baru. Alternatif remote backup adalah distributed database dengan data yang direplikasi; remote backup lebih cepat dan murah, tetapi kurang toleran terhadap kegagalan.

### Tingkat durability

Durability dapat dijamin dengan menunda commit sampai update tercatat di backup, tetapi penundaan ini dapat dihindari dengan menerima tingkat durability yang lebih rendah.

| Mode | Kapan commit | Konsekuensi |
| --- | --- | --- |
| One-safe | Segera setelah commit log record ditulis di primary. | Update mungkin belum tiba di backup ketika backup mengambil alih. |
| Two-very-safe | Setelah commit log record ditulis di primary dan backup. | Availability turun karena transaksi tidak dapat commit jika salah satu site gagal. |
| Two-safe | Seperti two-very-safe jika kedua site aktif; jika hanya primary aktif, commit segera setelah log ditulis di primary. | Availability lebih baik daripada two-very-safe dan menghindari transaksi hilang pada one-safe. |

> [!warning] Miskonsepsi umum
> Two-safe tidak sama dengan two-very-safe. Two-safe tetap mengizinkan commit ketika backup tidak aktif, sedangkan two-very-safe menolak commit selama salah satu site gagal.
