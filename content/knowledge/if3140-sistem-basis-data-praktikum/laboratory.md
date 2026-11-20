---
title: Laboratorium
---

Laboratorium berisi demo interaktif yang berjalan mandiri di browser tanpa koneksi internet. Demo memakai data buatan dan model yang disederhanakan, sehingga membantu eksplorasi tetapi tidak membuktikan penguasaan materi.

| Nama file | Deskripsi singkat |
| --- | --- |
| [lock-schedule.js](demos/lock-schedule.js) | Menelusuri lock S dan X, penantian, upgrade, dan deteksi deadlock dari schedule yang dapat diubah. |
| [grant-graph.js](demos/grant-graph.js) | Menelusuri authorization graph setelah GRANT WITH GRANT OPTION dan REVOKE CASCADE atau RESTRICT. |

## Lock Schedule

Gunakan demo ini untuk memeriksa jejak FOR SHARE dan FOR UPDATE pada Soal 5 dan skenario deadlock pada Soal 2. Ubah schedule untuk melihat kapan sebuah transaksi menunggu dan kapan siklus tunggu terbentuk.

## Authorization Grant Graph

Gunakan demo ini untuk Praktikum 4, terutama Soal 3 pada Latihan Otorisasi SQL di PostgreSQL. Ubah daftar grant dan revoke untuk melihat siapa yang masih memegang privilege karena masih terhubung ke DBA, kapan `CASCADE` mencabut privilege turunan, dan kapan `RESTRICT` menolak pencabutan.
