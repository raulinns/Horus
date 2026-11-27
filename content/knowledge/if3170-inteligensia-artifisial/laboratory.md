---
title: Laboratorium Decision Tree, kNN, dan Regression
---

Laboratorium berisi demo interaktif yang berjalan mandiri di browser tanpa koneksi internet. Demo memakai data buatan dan model yang disederhanakan, sehingga membantu eksplorasi tetapi tidak membuktikan penguasaan materi.

| Nama file | Deskripsi singkat |
| --- | --- |
| [id3-entropy-gain.js](id3-entropy-gain.js) | Penelusuran pembangunan pohon ID3 node demi node pada data Play Tennis atau Dining out, dengan pilihan kriteria gain atau gain ratio dan batas kedalaman. |
| [reduced-error-pruning.js](reduced-error-pruning.js) | Pemangkasan greedy pohon Play Tennis yang overfit memakai tiga validation set buatan penulis, dengan pilihan menerima akurasi sama. |
| [threshold-continuous.js](threshold-continuous.js) | Pencarian threshold terbaik dari daftar nilai dan kelas yang dapat diubah, lengkap dengan kandidat dan gainnya. |
| [ukuran-pemilihan-attribute.js](ukuran-pemilihan-attribute.js) | Perbandingan gain, gain ratio, dan dua skor berbiaya pada data Play Tennis, dengan attribute Date dan biaya yang dapat diubah. |
| [missing-value.js](missing-value.js) | Perbandingan tiga strategi pengisian nilai yang hilang pada data Play Tennis dan dampaknya pada information gain. |
| [knn-satu-dimensi.js](knn-satu-dimensi.js) | Demo kNN satu dimensi untuk membandingkan jarak, suara tetangga, dan hasil prediksi pada berbagai nilai k. |
| [knn-simbolik.js](knn-simbolik.js) | Klasifikasi query pada data Play Tennis dengan distance jumlah feature yang berbeda, nilai k, dan peringatan tie pada batas tetangga. |
| [knn-numerik.js](knn-numerik.js) | kNN dua dimensi dengan titik data, query, jenis distance, dan k yang dapat diubah, serta akurasi leave-one-out untuk tiap k. |
| [linear-regression.js](linear-regression.js) | Pencocokan garis dengan rumus least squares atau gradient descent, lengkap dengan residual, MAE, MSE, dan $R^2$ pada data yang dapat diubah. |
| [logistic-regression-sga.js](logistic-regression-sga.js) | Pelatihan logistic regression satu contoh demi satu dengan learning rate, epoch, dan urutan contoh yang dapat diubah. |

## ID3: entropy dan information gain

## Reduced-error pruning

## Threshold attribute continuous

## Gain ratio dan biaya attribute

## Strategi missing value

## kNN satu dimensi

## kNN pada feature simbolik

## kNN pada feature numeric

## Linear regression: least squares

## Logistic regression: stochastic gradient ascent
