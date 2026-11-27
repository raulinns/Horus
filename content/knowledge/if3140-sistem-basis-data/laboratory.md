---
title: Laboratorium
---

Laboratorium berisi demo interaktif yang berjalan mandiri di browser tanpa koneksi internet. Demo memakai data buatan dan model yang disederhanakan, sehingga membantu eksplorasi tetapi tidak membuktikan penguasaan materi.

| Nama file | Deskripsi singkat |
| --- | --- |
| [bplus-tree.js](bplus-tree.js) | Menelusuri insert, delete, split, borrow, merge, dan range scan pada B+-tree. |
| [static-hashing.js](static-hashing.js) | Memetakan key ke bucket, mengamati collision, dan overflow chain pada static hashing. |
| [timestamp-ordering.js](timestamp-ordering.js) | Menelusuri timestamp ordering dan Thomas' Write Rule dari schedule dan timestamp yang dapat diubah. |
| [validation-protocol.js](validation-protocol.js) | Menghitung StartTS, ValidationTS, read set, dan write set, lalu menjalankan validation test. |
| [multiversion-timestamp.js](multiversion-timestamp.js) | Menelusuri pemilihan versi, versi baru, dan rollback pada multiversion timestamp ordering. |
| [snapshot-isolation.js](snapshot-isolation.js) | Menelusuri snapshot read, write lokal, dan first-committer-wins pada snapshot isolation. |
| [log-recovery.js](log-recovery.js) | Membangun log immediate modification dari schedule, lalu menjalankan redo phase dan undo phase setelah crash. |

## B+-Tree

Gunakan demo ini untuk mengikuti perubahan struktur saat melakukan insert, delete, split, borrow, merge, dan range scan.

## Static Hashing

Gunakan demo ini untuk memetakan key ke bucket, mengamati collision, dan mengikuti overflow chain.

## Timestamp ordering

Pilih preset soal atau tulis schedule sendiri, pilih protokol, lalu telusuri perubahan R-timestamp, W-timestamp, dan schedule akhir setelah rollback.

## Validation-based protocol

Masukkan schedule yang setiap transaksinya diakhiri commit, lalu periksa kondisi validation test yang terpenuhi untuk setiap pasangan transaksi.

## Multiversion timestamp ordering

Masukkan schedule dan timestamp, lalu amati versi yang dibaca setiap transaksi, versi baru yang dibuat, dan transaksi yang di-rollback.

## Snapshot isolation

Masukkan schedule, lalu amati nilai yang dibaca dari snapshot, versi yang dibuat saat commit, dan transaksi yang abort karena bukan first committer.

## Log dan recovery

Tulis schedule dengan commit, abort, dan checkpoint; crash dianggap terjadi setelah operasi terakhir. Demo menampilkan isi log, perubahan undo-list, dan log final.
