---
title: Latency, Batch Processing, dan CDC
---

## Gambaran besar

Setelah alur ETL atau ELT ditetapkan, pertanyaan berikutnya adalah seberapa cepat perubahan di sumber harus tampak di target. **Latency** adalah selisih waktu antara saat data dibuat di sistem sumber dan saat data itu dapat dipakai di sistem target. Setiap pendekatan pemrosesan menghasilkan latency yang berbeda, sehingga pilihan pendekatan selalu menukar kesegaran data dengan biaya dan beban sistem.

## Spektrum latency

Slide menyusun empat pendekatan dari latency tertinggi ke terendah. Urutan ini juga memisahkan pendekatan asynchronous, yaitu tiga yang pertama, dari pendekatan synchronous pada ujung terbawah.

| Pendekatan | Cara kerja | Latency | Catatan |
| --- | --- | --- | --- |
| Batch processing | Data dipindahkan dalam kelompok atau berkas, atas permintaan atau terjadwal | Tertinggi | Efisien untuk volume sangat besar dalam jendela waktu singkat |
| Near-real-time (event-driven) | Data diproses dalam kelompok kecil sepanjang hari atau saat terjadi peristiwa | Lebih rendah | Beban tersebar; target harus memantau status dan urutan data |
| Stream processing | Peristiwa diproses segera, sering dengan in-memory database dan multiprocessing | Rendah | Memerlukan investasi perangkat keras dan lunak yang besar |
| Real-time synchronous | Proses menunggu konfirmasi sistem lain sebelum lanjut | Terendah | Data selalu sinkron, tetapi dapat memblokir transaksi lain |

![Spektrum latency dari batch processing sampai real-time processing](diagrams/p15-latency-21.jpg)

## Synchronous dan asynchronous

Perbedaan dua kelompok di atas terletak pada sikap sistem pengirim. Pada integrasi **synchronous**, proses yang berjalan menunggu konfirmasi dari aplikasi lain sebelum menjalankan aktivitas berikutnya. Akibatnya, jumlah transaksi yang dapat diproses lebih sedikit karena waktu habis untuk menunggu. Kelebihannya, urutan transaksi diatur jelas oleh aplikasi pengubah, sehingga manajemen status lebih ringan.

Pada integrasi **asynchronous**, sistem penyedia data tidak menunggu sistem penerima mengakui pembaruan. Dengan demikian, sumber tetap berjalan walaupun target sedang tidak tersedia. Pipeline Praktikum 5 termasuk asynchronous: PostgreSQL tetap melayani transaksi walaupun DuckDB belum diperbarui, dan perubahan baru sampai ke DuckDB ketika replikasi berikutnya dijalankan.

## Batch: snapshot dan delta

Batch processing adalah pendekatan yang dipakai praktikum, sehingga dua istilahnya perlu dipahami persis. Data yang dipindahkan secara batch mewakili salah satu dari dua hal. **Snapshot** adalah seluruh himpunan data pada satu titik waktu. **Delta** adalah himpunan data yang nilainya berubah sejak pengiriman terakhir.

Kedua istilah ini memetakan langsung ke mode Sling. Mode `full-refresh` membuang tabel target, lalu menyalin seluruh isi tabel sumber, sehingga hasilnya adalah snapshot. Mode `incremental` hanya menarik baris yang berubah sejak tarikan terakhir, sehingga hasilnya adalah delta. Karena batch dijalankan berkala, selalu ada jeda antara perubahan di sumber dan pembaruan di target; jeda itulah latency tinggi pada batch.

> [!example] Contoh
> Dari worksheet Praktikum 5, diverifikasi dengan menjalankan pipeline. Replikasi `praprak_full.yaml` menyalin 10.000 baris `customers` dan 50.000 baris `orders` ke DuckDB; ini snapshot tahun 2025. Setelah satu pelanggan naik tier, satu pesanan menjadi `REFUNDED`, dan satu pesanan baru masuk, replikasi `praprak_inc.yaml` hanya memindahkan baris yang berubah: satu baris `customers` dan dua baris `orders`. Ini delta.

> [!warning] Miskonsepsi umum
> Buatan penulis. Keyakinan yang keliru adalah bahwa snapshot berarti mode `snapshot` milik Sling. Yang benar, istilah snapshot pada slide merujuk pada isi data, yaitu seluruh data pada satu titik waktu. Mode `full-refresh` menghasilkan snapshot dalam arti itu. Mode `snapshot` milik Sling adalah fitur lain yang menambahkan salinan penuh beserta kolom waktu muat ke tabel target tanpa menghapus salinan lama.

## Change Data Capture

Menarik delta memerlukan cara untuk mengetahui baris mana yang berubah. **Change Data Capture** (CDC) adalah metode yang mengurangi beban dengan hanya menyertakan data yang berubah dalam rentang waktu tertentu. CDC memantau insert, update, dan delete pada satu himpunan data, lalu meneruskan delta itu ke konsumen. Slide menyebut tiga teknik CDC berbasis data.

1. Sistem sumber mengisi elemen data khusus, seperti timestamp, kode, atau flag, yang menandai perubahan. Proses ekstraksi memakai aturan untuk memilih baris berdasarkan penanda itu.
2. Sistem sumber menambahkan objek dan identitasnya ke sebuah daftar setiap kali data berubah, lalu daftar itu mengendalikan pemilihan data.
3. Sistem sumber menyalin data yang berubah ke objek terpisah sebagai bagian dari transaksi, lalu objek itu dipakai untuk ekstraksi.

Praktikum 5 memakai teknik pertama. Setiap tabel sumber memiliki kolom `updated_at` yang diperbarui setiap kali baris berubah, dan setiap tabel juga memiliki indeks pada kolom itu agar penyaringan cepat. Sling memakai `updated_at` sebagai `update_key`: pada setiap eksekusi, Sling mencari nilai `updated_at` terbesar di tabel target, lalu hanya menarik baris sumber yang nilainya lebih besar.

> [!warning] Miskonsepsi umum
> Buatan penulis, diverifikasi dengan menjalankan pipeline. Keyakinan yang keliru adalah bahwa CDC berbasis timestamp menangkap semua jenis perubahan. Yang benar, baris yang dihapus dengan `DELETE` tidak lagi ada di sumber, sehingga tidak pernah terpilih oleh filter `updated_at`. Pada uji coba, satu baris `payments` dihapus di PostgreSQL, tetapi setelah replikasi incremental baris itu tetap ada di DuckDB. Penanganan delete memerlukan soft delete (flag), teknik CDC lain, atau sesekali `full-refresh`.

Jadi, latency menentukan pilihan antara batch, near-real-time, stream, dan real-time, sedangkan CDC menentukan cara batch delta mengenali perubahan. Halaman berikutnya membahas cara sistem-sistem itu dihubungkan.

Soal terkait: Latihan Latency, Batch Processing, dan CDC di Peta Soal.
