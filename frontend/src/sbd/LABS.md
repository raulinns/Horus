# Laboratorium Sistem Basis Data

Hanya dua demo mandiri yang saat ini berada di folder ini. Keduanya merupakan ekstraksi dari bagian `#simulators` pada HTML asli; simulator lain yang tertanam dalam HTML sumber tidak dinyatakan sebagai demo lokal terpisah.

| Demo | Berkas | Materi yang dicakup | Batas model | Bukti sumber |
| --- | --- | --- | --- | --- |
| B+-Tree | [demo-bplus-tree.html](demo-bplus-tree.html) | Insert, delete, split, borrow, merge, separator, leaf chain, dan range scan | Key integer unik; maximum degree `n`; borrow kiri lalu kanan sebelum merge; hasil valid lain dapat berbeda jika kebijakan sibling berbeda | [HTML `#sim-btree`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#sim-btree), slide 04 halaman 18–25, Google Docs Indexing no. 6, Bundel UTS 2019 no. 1d dan UTS 2020 no. 2c |
| Static hashing | [demo-hashing.html](demo-hashing.html) | `h(x) = x mod jumlah bucket`, kapasitas bucket, collision, dan overflow chain | Static hashing; tidak melakukan dynamic resizing | [HTML `#sim-hash`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#sim-hash), slide 04 halaman 28–35, Google Docs Indexing no. 6 |

## B+-Tree

Gunakan demo ini untuk mengikuti perubahan struktur saat melakukan insert, delete, split, borrow, merge, dan range scan. [Open the B+-Tree demo](demo-bplus-tree.html).

## Static Hashing

Gunakan demo ini untuk memetakan key ke bucket, mengamati collision, dan mengikuti overflow chain. [Open the Static Hashing demo](demo-hashing.html).
