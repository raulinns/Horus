---
schema_version: learning-note/v1
id: knn-classification-unit
title: Unit Ringkas Klasifikasi k-Nearest Neighbor
summary: Unit terbatas tentang cara k-NN mengukur jarak, memilih k tetangga terdekat, dan menetapkan kelas mayoritas.
language: id-ID
status: draft
collection: pembelajaran
course: IF3170 Inteligensi Artifisial
tags: [knn, klasifikasi, supervised-learning]
aliases: [k-Nearest Neighbor]
prerequisites: []
concept_ids:
  - knn-classifier
  - distance-measure
  - nearest-neighbor-selection
  - majority-vote
  - hyperparameter-validation
related_notes: []
source_refs: [if3170-knn-slides]
diagram_refs: []
demo_refs: []
media_refs: []
graph_ref: graph.json
canonical_source:
  system: filesystem
  path: index.md
review:
  required: true
  reviewed_by: null
  reviewed_at: null
created_at: 2026-10-30
updated_at: 2026-10-30
---

# Unit Ringkas Klasifikasi k-Nearest Neighbor

Unit ini membatasi pembahasan pada prediksi kelas untuk satu query. k-NN menyimpan data latih dan labelnya, lalu menunda generalisasi sampai prediksi diperlukan. Karena itu, materi sumber menyebutnya *supervised*, *instance-based*, *lazy*, dan *nonparametric classifier* (sumber: `if3170-knn-slides`, PDF hlm. 4 dan 8).

:::knowledge-graph{src="graph.json"}
:::

:::learning-outline{src="graph.json"}
:::

## Klasifikator k-NN {#knn-classifier}

Pada saat pengujian, query dibandingkan dengan seluruh data latih. Algoritma tidak membentuk pohon atau fungsi parametrik terlebih dahulu; ia menggunakan kemiripan dengan contoh yang tersimpan untuk menentukan kelas query (sumber: `if3170-knn-slides`, PDF hlm. 4 dan 8).

Alur inti klasifikasi adalah:

1. hitung jarak query terhadap setiap data latih;
2. pilih `k` data dengan jarak terkecil;
3. ambil label mayoritas di antara tetangga tersebut sebagai prediksi.

## Pengukuran jarak {#distance-measure}

Metrik harus sesuai dengan representasi atribut. Untuk atribut simbolik pada contoh sumber, dua nilai yang sama diberi kontribusi jarak 0 dan nilai berbeda diberi 1. Untuk atribut numerik, sumber memperkenalkan jarak Minkowski, termasuk Manhattan (L1) dan Euclidean (L2) (sumber: `if3170-knn-slides`, PDF hlm. 5, 8, dan 12-13).

Untuk dua vektor numerik \(x\) dan \(q\), jarak Euclidean adalah

\[
d(x,q)=\sqrt{\sum_{j=1}^{m}(x_j-q_j)^2}.
\]

Nilai lebih kecil berarti data latih lebih dekat menurut metrik tersebut. Skala atribut dapat memengaruhi hasil jarak; slide tidak membahas normalisasi, sehingga unit ini tidak menetapkan prosedur normalisasi.

## Pemilihan k tetangga terdekat {#nearest-neighbor-selection}

Setelah semua jarak tersedia, urutkan data latih dari jarak terkecil. Ambil tepat `k` data pertama. Langkah ini memerlukan `k > 0` dan, untuk unit terbatas ini, `k` tidak melebihi jumlah data latih.

Contoh buatan penulis: jika tiga data berlabel `A`, `B`, dan `A` mempunyai jarak berturut-turut 1, 2, dan 3 terhadap query, maka untuk `k = 2` tetangga terpilih adalah data berlabel `A` dan `B`. Contoh ini hanya memperlihatkan seleksi; hasil suaranya seri dan memerlukan aturan *tie-break* yang tidak ditentukan oleh sumber.

## Prediksi dengan suara mayoritas {#majority-vote}

Label setiap tetangga terpilih menyumbang satu suara. Kelas dengan suara terbanyak menjadi prediksi (sumber: `if3170-knn-slides`, PDF hlm. 5 dan 8). Secara proposisional, kesimpulan ini bergantung bersama-sama pada tiga premis: metrik jarak telah diterapkan, nilai `k` valid telah dipilih, dan `k` data terdekat beserta labelnya telah ditemukan. Ketiganya membentuk satu rantai `(P1 ∧ P2 ∧ P3) ⇒ C`, bukan tiga implikasi terpisah.

Contoh buatan penulis: jarak terurut `1:A, 2:B, 3:A`; untuk `k = 3`, kelas `A` memperoleh dua suara dan `B` satu suara, sehingga prediksinya `A`. Perhitungan ini diperiksa langsung dari hitungan suara 2 lawan 1.

Jika dua kelas mendapat suara sama, prediksi belum unik tanpa aturan tambahan. Sumber memperingatkan bahwa anggapan “`k` harus ganjil” adalah mitos; nilai `k` sebaiknya diuji sebagai hiperparameter (sumber: `if3170-knn-slides`, PDF hlm. 14).

## Pemilihan hiperparameter {#hyperparameter-validation}

Metrik jarak dan nilai `k` bersifat sangat bergantung pada masalah. Materi sumber menyarankan mencoba pilihan yang relevan dan membandingkannya menggunakan *train set* dan *validation set* untuk menghindari *overfitting* (sumber: `if3170-knn-slides`, PDF hlm. 14). Unit ini tidak mengklaim satu nilai `k` atau satu metrik selalu terbaik.

Keterbatasan penting: klasifikasi query mahal karena jarak terhadap data latih perlu dihitung, dan semua fitur ikut dipertimbangkan walaupun fungsi target mungkin hanya bergantung pada sebagian kecil fitur (sumber: `if3170-knn-slides`, PDF hlm. 7).
