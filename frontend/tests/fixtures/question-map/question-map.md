---
title: Peta Soal
format: soal
---

Fixture tampilan Peta Soal. Semua soal di berkas ini adalah contoh buatan, bukan soal ujian.

## UTS

Cakupan UTS adalah Pencarian. Rujukan soal: [[#Biaya jalur $g(n)$ pada A*]].

## UAS

Cakupan UAS adalah Clustering dan k-Nearest Neighbor.[^1]

| Pola | Muncul di |
| --- | --- |
| Iterasi k-Means | UAS 2024/2025 |

### Catatan pola

Pola di atas hanya contoh.

## Latihan Pencarian

### Pilihan ganda

#### Heuristik yang admissible

Ujian: UTS 2023/2024

Heuristik $h(n)$ disebut admissible apabila …

- a. $h(n) \le h^*(n)$
- b. $h(n) > h^*(n)$

> [!example]- Jawaban
> Pilihan a, karena heuristik tidak boleh melebihi biaya sebenarnya.

### Esai

#### Biaya jalur $g(n)$ pada A*

Ujian: Kuis 2024/2025

Hitung $f(n)$ apabila $g(n)=3$ dan $h(n)=4$.

$$f(n)=g(n)+h(n)$$

> [!example]- Jawaban
> Hasilnya $f(n)=7$.

## Latihan Clustering

Pengantar Clustering yang berada langsung di bawah judul materi.

### Langkah pengerjaan

Pilih centroid, hitung jarak, lalu perbarui centroid.

#### Contoh langkah

Judul ini bukan soal.

### Pilihan ganda

#### Pernyataan tentang agglomerative clustering

Ujian: UAS 2024/2025

Metode ini berjalan dari bawah ke atas. ^agglomerative

> [!example]- Jawaban
> Benar.

#### Soal dengan tahun yang salah tulis

Ujian: UAS 2024

Baris Ujian di atas tidak valid, jadi baris itu tetap terlihat.

> [!example]- Jawaban
> Tetap tampil.

### Esai

#### Jarak Euclidean dan 1-NN

Ujian: UAS 2021/2022; Materi lain: k-Nearest Neighbor

| Instance | $x_1$ | $x_2$ | Kelas | Keterangan panjang untuk menguji tabel lebar |
| --- | --- | --- | --- | --- |
| P1 | 1 | 2 | A | Titik pertama yang menjadi centroid awal |
| P2 | 4 | 6 | B | Titik kedua yang menjadi centroid awal |

![Diagram contoh](diagram.svg)

> [!warning] Perhatian
> Gunakan data di atas saja.

> [!example]- Jawaban
> Jarak P1 dan P2 adalah $\sqrt{3^2+4^2}=5$. Lihat [[#Pernyataan tentang agglomerative clustering]] dan [[#^agglomerative]].
>
> ##### Pemeriksaan
>
> > [!note]- Penjelasan
> > Rumusnya $d=\sqrt{\sum_i (x_i-y_i)^2}$.

## Latihan k-Nearest Neighbor

### Pilihan ganda

#### Pengaruh nilai k

Ujian: Latihan

Nilai $k$ yang besar menghaluskan batas keputusan.

> [!example]- Jawaban
> Benar.

### Esai

#### Praktikum k-NN

Ujian: Praktikum 2025/2026; Materi lain: Clustering, Pencarian

Tuliskan langkahnya.

```python
print("k-NN")
```

> [!example]- Jawaban
> Hitung jarak, urutkan, lalu ambil $k$ terdekat.

#### Soal tanpa baris Ujian

Soal ini tidak memiliki baris Ujian.

> [!example]- Jawaban
> Tetap tampil.

[^1]: Catatan kaki dari cakupan UAS.
