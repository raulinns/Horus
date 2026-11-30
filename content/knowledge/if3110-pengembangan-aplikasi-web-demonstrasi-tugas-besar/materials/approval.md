---
title: Approval
---

## Gambaran besar

Sebuah migration yang berhasil di-commit belum tentu aman bagi aplikasi lain yang memakai database yang sama. Karena itu Tocatdz memisahkan tiga hal yang pada aplikasi sederhana sering menyatu, yaitu orang yang mengusulkan perubahan, orang yang menyetujuinya, dan proses yang menjalankannya. Halaman ini membahas pemisahan yang pertama dan kedua, yaitu approval. Pemisahan ketiga, yaitu eksekusi oleh worker, dibahas pada materi Asinkron dan Konkurensi.

Kelompok ini hanya memuat satu konsep, tetapi konsep itu menjadi gerbang bagi seluruh alur Milestone 2. Tanpa approval yang sah, sebuah change request tidak pernah berubah dari `approved` menjadi `queued`, sehingga job tidak pernah dibuat.

## Four-eyes approval

Pertanyaan yang mendasari konsep ini sederhana: apakah satu orang boleh sekaligus mengusulkan dan menyetujui perubahan yang berisiko? Jawaban yang lazim dalam rekayasa keamanan adalah tidak. Prinsip ini disebut separation of duties, dan penerapannya pada persetujuan perubahan dikenal sebagai four-eyes principle: dua orang berbeda harus melihat perubahan itu sebelum perubahan berlaku.

### Konsep

Four-eyes approval berarti perubahan berisiko memerlukan persetujuan eksplisit dari pihak lain yang berwenang. Separation of duties sendiri berakar pada kebijakan integritas Clark dan Wilson (1987), yang menyatakan bahwa pihak yang mengubah data tidak boleh menjadi satu-satunya pihak yang mengesahkan perubahan itu. Standar kontrol keamanan modern, misalnya kontrol AC-5 pada NIST SP 800-53, memasukkan prinsip yang sama sebagai syarat dasar.

Pada Tocatdz, kewenangan itu tidak diberikan kepada sembarang pengguna. Setiap group yang memiliki akses ke database target harus disetujui oleh leader group tersebut. Dengan demikian, persetujuan bersifat per group, bukan sekadar satu klik dari satu administrator.

### Implementasi di Tocatdz

Aturan utama ditegakkan pada dua lapisan yang saling melengkapi. Pada lapisan service, `migration/workflow_service.go:242` menolak suara dari pengguna yang sama dengan pemohon (`change.RequestedBy == vote.ActorID`), dan seluruh alur keputusan berada pada fungsi `Decide` (`migration/workflow_service.go:222-277`). Pada lapisan penyimpanan, `postgres/m2_workflow.go:261` memeriksa dua syarat sekaligus: pemberi keputusan harus leader yang tercatat pada approval, dan pemohon tidak boleh sama dengan pemberi keputusan (`approval.LeaderUserID != decision.ActorID || current.RequestedBy == decision.ActorID`).

Pemeriksaan ganda ini penting karena lapisan yang terakhir berjalan di dalam transaksi database. Akibatnya, pemanggil yang melewati service tetap tidak dapat menyetujui permintaannya sendiri. Pembuatan change request pun sudah menyiapkan daftar approval per group, dan permintaan tanpa approval ditolak sebagai input tidak valid (`postgres/m2_workflow.go:183-187`, kondisi `len(change.Approvals) == 0`).

Menurut dokumen konsep Milestone 2, alur ini sudah dijalankan di lingkungan lokal. Akun editor yang bukan leader menerima status 403 ketika mencoba menyetujui. Eksekusi sebelum approval lengkap menerima status 409. Setelah dua leader menyetujui, status berubah menjadi `approved`, dan eksekusi menghasilkan status 202.

> [!example] Contoh
> Dari dokumen konsep Milestone 2.
> Editor membuat draft dan mengajukannya. Sistem meminta persetujuan dari dua group, yaitu pengamat (akses `view_only`) dan pengembang (akses `view_edit`). Editor mencoba menyetujui sendiri dan mendapat 403. Editor lalu mencoba eksekusi dan mendapat 409. Setelah kedua leader menyetujui, status berubah menjadi `approved` dan eksekusi diterima. Urutan ini menunjukkan bahwa kontrolnya ditegakkan server, bukan hanya disembunyikan di antarmuka.

### Alternatif yang tidak dipilih

Alternatif pertama adalah satu approver global, misalnya hanya administrator. Cara ini lebih sederhana, tetapi administrator belum tentu memahami dampak perubahan pada setiap group yang memakai database itu. Alternatif kedua adalah approval berbasis jumlah, misalnya cukup dua dari lima orang. Cara ini fleksibel, tetapi tidak menjamin bahwa pemilik setiap akses ikut menyetujui. Tocatdz memilih approval per group karena aturan spesifikasi menuntut leader setiap group yang punya akses ikut menyetujui.

### Risiko jika salah

Bila pemohon boleh menyetujui permintaannya sendiri, approval menjadi formalitas dan tidak lagi melindungi apa pun. Bila approval hanya diperiksa di antarmuka, penyerang atau skrip dapat memanggil endpoint secara langsung. Bila status approval tidak diperiksa ulang saat enqueue, perubahan yang sudah berubah setelah disetujui dapat tetap berjalan. Itulah sebabnya `EnqueueApproved` memeriksa status, revision, dan kelengkapan approval di dalam satu transaksi (`postgres/m2_workflow.go:295`).

> [!warning] Miskonsepsi umum
> Buatan penulis.
> Keyakinan yang keliru: "Approval cukup diperiksa di tombol antarmuka, karena pengguna hanya bisa menekan tombol yang tersedia." Pernyataan yang benar: server harus menegakkan aturan itu sendiri, karena permintaan HTTP dapat dikirim tanpa melewati antarmuka. Karena itu aturan pemohon tidak boleh menyetujui dirinya sendiri ada di service dan di transaksi database.

Setelah persetujuan sah, perubahan masih harus disimpan dengan cara yang tidak dapat dimanipulasi. Materi Database dan Integritas Data membahas bagaimana definisi migration dan riwayatnya dikunci oleh database itu sendiri.
