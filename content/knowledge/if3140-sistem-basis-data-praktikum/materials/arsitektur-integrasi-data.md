---
title: Interaction Model dan Arsitektur DII
---

## Gambaran besar

Halaman sebelumnya menjawab seberapa cepat data harus berpindah. Halaman ini menjawab pertanyaan lain, yaitu bagaimana sistem-sistem dihubungkan agar data dapat berpindah. Jawabannya terbagi menjadi dua lapis: **interaction model**, yaitu pola sambungan antarsistem, dan konsep arsitektur DII, yaitu komponen yang dipakai untuk mewujudkan sambungan itu. Bagian ini merupakan teori kuliah dan tidak dijalankan langsung pada praktikum, sehingga cukup dipahami garis besarnya.

## Tiga interaction model

Model pertama adalah **point-to-point**, yaitu setiap sistem mengirim data langsung ke sistem lain. Model ini wajar untuk sedikit sistem, tetapi cepat menjadi tidak efisien ketika banyak sistem membutuhkan data yang sama. Slide menyebut tiga risikonya: sistem sumber operasional terbebani setiap kali memasok data, jumlah antarmuka mendekati kuadrat jumlah sistem ($s^2$), dan setiap antarmuka dapat mengirim versi atau format data yang berbeda sehingga data di hilir tidak konsisten.

Model kedua, **hub-and-spoke**, menjawab masalah itu dengan mengumpulkan data bersama di satu hub pusat, baik secara fisik maupun virtual. Banyak aplikasi lalu mengambil data dari hub, sehingga sumber hanya perlu diekstrak sekali dan semua konsumen melihat data yang konsisten. Kelemahannya, hub sendiri menambah overhead, sehingga untuk sebagian kebutuhan latency atau performanya tidak memadai. Data warehouse DuckDB pada praktikum berperan sebagai hub kecil: tim Bisnis membaca dari DuckDB, bukan dari PostgreSQL produksi.

Model ketiga, **publish-and-subscribe**, membalik arah inisiatif. Sistem penyedia mendorong data keluar (publish) dan terdaftar di katalog layanan data, sedangkan sistem konsumen berlangganan (subscribe) ke layanan itu. Ketika data diterbitkan, data otomatis dikirim ke semua pelanggan.

> [!example] Contoh
> Buatan penulis. Ada lima sistem yang semuanya saling bertukar data. Dengan point-to-point, setiap pasangan sistem memerlukan antarmuka sendiri, sehingga jumlahnya $\binom{5}{2} = 10$ antarmuka dua arah, atau 20 bila setiap arah dihitung terpisah, dan angka ini mendekati $s^2 = 25$. Dengan hub-and-spoke, setiap sistem cukup terhubung ke hub, sehingga hanya ada 5 antarmuka.

## Coupling, orchestration, dan process control

Pilihan interaction model berkaitan dengan **coupling**, yaitu tingkat keterikatan dua sistem. Sistem yang tightly coupled biasanya memakai antarmuka synchronous, sehingga bila satu sistem mati, sistem lain ikut tidak dapat dipakai. Sebaliknya, pada loose coupling data dikirim tanpa menunggu balasan, sehingga satu sistem dapat mati tanpa melumpuhkan yang lain.

Karena pipeline terdiri atas banyak proses, urutan eksekusinya perlu diatur. **Orchestration** adalah cara mengatur dan menjalankan banyak proses agar urutannya menjaga konsistensi. **Process control** adalah komponen yang memastikan pengiriman, ekstraksi, dan pemuatan data akurat dan lengkap, misalnya log aktivitas database, log batch job, alert, log pengecualian, bagan ketergantungan job, dan informasi waktu job. Pada praktikum, urutan seed, full load, update, incremental load, dan transform dijalankan manual; pada sistem nyata urutan ini dijalankan oleh orchestrator.

## Konsep arsitektur lainnya

Slide kemudian menyebut sejumlah konsep arsitektur. Tabel berikut merangkum inti masing-masing agar perbedaannya mudah dibandingkan.

| Konsep | Inti gagasan |
| --- | --- |
| Enterprise Application Integration (EAI) | Modul perangkat lunak hanya berinteraksi melalui API yang terdefinisi; data store hanya diubah oleh modulnya sendiri |
| Enterprise Service Bus (ESB) | Sistem perantara yang meneruskan pesan atau berkas antar-aplikasi, sehingga setiap aplikasi terbungkus dari proses lain |
| Service-Oriented Architecture (SOA) | Layanan data disediakan lewat pemanggilan layanan yang terdefinisi; implementasi layanan adalah black box bagi pemanggil, sehingga sistem dapat diganti tanpa mengubah sistem lain |
| Complex Event Processing (CEP) | Menggabungkan aliran peristiwa dari banyak sumber untuk mengenali peristiwa bermakna dan memicu respons real-time |
| Data federation dan virtualization | Menyatukan akses ke banyak data store tanpa integrasi fisik, sehingga semuanya tampak sebagai satu database |
| Data-as-a-Service (DaaS) | Data dilisensikan dari vendor dan disediakan sesuai permintaan, misalnya data harga saham |
| Cloud-based integration (iPaaS) | Integrasi data dan aplikasi yang dijalankan sebagai layanan cloud di pusat data vendor |

## Data exchange standard dan tools

Integrasi juga menjadi lebih murah bila semua pihak memakai format yang sama. **Data exchange standard** adalah aturan formal tentang struktur elemen data, sehingga pertukaran antarsistem tidak memerlukan penerjemahan khusus. Contoh pada slide adalah GTFS untuk informasi transportasi publik, HL7 untuk data kesehatan, dan FDX untuk data keuangan.

Terakhir, slide mendaftar kategori tools DII: mesin transformasi atau tool ETL, server data virtualization, enterprise service bus, business rules engine, tool pemodelan data dan proses, tool data profiling, dan metadata repository. Dalam kategori ini, Sling CLI termasuk tool Extract dan Load, sedangkan DuckDB berperan sebagai mesin transformasi sekaligus data store target. Pembahasan praktisnya ada pada halaman Pipeline ELT dengan Sling dan DuckDB.

Soal terkait: Latihan Interaction Model dan Arsitektur DII di Peta Soal.
