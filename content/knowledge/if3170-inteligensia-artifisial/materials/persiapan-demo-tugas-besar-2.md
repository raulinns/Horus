---
title: Persiapan Demo Tugas Besar 2
---

## Ringkasan satu halaman

| Hal | Jawaban singkat |
|---|---|
| Persoalan | Klasifikasi biner `is_canceled` (pemesanan penginapan batal atau tidak). |
| Data | `train.csv` 27.373 baris, `test.csv` 6.844 baris; 14 fitur numerik + 3 kategorikal; `id` dibuang. |
| Baseline | Selalu "tidak batal" → akurasi 0,6723 (32,77% batal). |
| Split | 80:20 berstrata, `seed=42` → 21.898 latih, 5.475 validasi. CV 5-fold berstrata buatan sendiri. |
| Dua tampilan data | *Numeric view* (KNN, LR, SVM): imputasi, clip, one-hot, standarisasi, 34 kolom. *Tree view* (DTL, NB): kategori asli, NaN dibiarkan. |
| Model terbaik (bab perbandingan) | KNN $k=15$, Manhattan, bobot jarak: akurasi 0,8489, F1 0,7573, AUC 0,9106. |
| Submission akhir | KNN v3 ($k=18$, Manhattan, bobot $1/d^{1,5}$, bobot kolom MI): skor publik **0,86239** (macro F1). |
| Bonus dikerjakan | 2 (gambar pohon top-N), 3 (video kontur log-loss), 4 (bidang pemisah SVM), 5 (graf NB), 6 (optimasi: CCP+MDL DTL, FISTA/Adam LR, WSS orde-2 SVM, MDL NB, random search KNN), 7 (cost-sensitive). Bonus 1 (peringkat Kaggle) tidak dikejar. |

## Pemodelan persoalan

Spesifikasi meminta sistem yang memperkirakan tamu yang akan membatalkan pesanan, dengan pembelajaran mesin klasik, bukan *deep learning*. Lima algoritma wajib diimplementasikan *from scratch* (hanya NumPy untuk hitungan): KNN, DTL (ID3/C4.5/CART), Logistic Regression dengan L1/L2/Elastic Net, SVM dengan kernel linear/polynomial/Gaussian, dan Bayesian Network (Naive Bayes). Setiap model dibandingkan dengan scikit-learn, dapat disimpan dan dimuat, dan minimal satu submission Kaggle harus *reproducible*.

Kelompok merumuskan persoalan sebagai klasifikasi biner dengan kelas positif = batal. Model mengeluarkan **peluang** kelas 1, bukan hanya label, karena peluang dibutuhkan untuk ROC-AUC dan untuk menggeser ambang pada bonus cost-sensitive.

**Antarmuka seragam.** Kelima model memakai `fit(X, y)`, `predict_proba(X)` berbentuk $(m,)$, `predict(X, threshold=0.5)`, `save(path)`, dan `load(path)`. Dengan antarmuka ini, `cross_validate`, `fit_threshold`, dan `make_submission` dapat memanggil model apa pun tanpa kode khusus.

```text
src/
  preprocessing.py   split, cleaning, Imputer, Clipper, Encoder, Scaler, FeatureSelector, DimReducer, pipeline
  evaluation.py      metrik, roc_auc, stratified_kfold, cross_validate, compare_with_sklearn, error_analysis
  knn.py  decision_tree.py  logreg.py  svm.py  naive_bayes.py      model wajib
  knn_tuning.py  knn_final.py  dtl_tuning.py  logreg_optim.py  svm_wss.py      bonus 6 / model akhir
  cost_sensitive.py  nb_graph.py  nb_compare.py  eda.py  submission.py
nb/      notebook templat (urutan bab: Data Understanding → ... → Error Analysis)
output/  CSV submission, gambar, video
tests/   pytest per modul
```

## Data understanding (EDA)

Modul `src/eda.py` dipanggil pada bab Data Understanding.

| Fungsi | Isi | Temuan utama |
|---|---|---|
| `describe_data` | Ukuran, tipe, `n_missing`, `n_unique`, statistik, frekuensi kategori. | `num_children` 3.035 NaN, `nightly_rate_idr` 2.038 NaN. |
| `explore_data` | Distribusi target, histogram numerik, rasio batal per kategori, korelasi. Gambar di `output/eda/`. | 32,77% batal; `days_before_arrival` paling informatif. |
| `compare_train_test` | Statistik KS train vs test, kategori baru. | Proporsi NaN mirip (`num_children` 10,91% vs 11,09%); tidak ada kategori baru. |
| `verify_quality` | Missing, duplikat, grup label konflik, nilai tak valid, outlier IQR, proporsi kelas. | 10.737 baris punya minimal 1 NaN; 66 duplikat; 2 grup label konflik; 64 baris tanpa malam. |

```python
def verify_quality(df, name="train"):
    feats = df.drop(columns=[c for c in (ID_COL, TARGET) if c in df.columns])
    miss = df.isna().sum(); miss = miss[miss > 0]
    report = {"missing": ..., "duplicates_extra_copies": int(feats.duplicated().sum())}
    dup_mask = feats.duplicated(keep=False)
    grp = df[dup_mask].groupby(list(feats.columns), dropna=False)[TARGET].nunique()
    report["duplicate_groups_conflicting_label"] = int((grp > 1).sum())
    report["iqr_outliers"] = {c: iqr_outliers(num[c].dropna()) for c in num.columns if num[c].nunique() > 5}
```

Kaitan teori: tahap ini adalah *Data Understanding* pada CRISP-DM, yaitu memeriksa kualitas data sebelum memilih langkah *Data Preparation*.

## Data preparation dan pipeline

Prinsip utama: setiap langkah yang mempelajari statistik punya `fit` dan `transform`; pipeline di-*fit* **hanya pada data latih**, sedangkan validasi dan uji hanya di-*transform*. Spesifikasi melarang menggabungkan train dan test saat preprocessing.

```python
class PreparationPipeline:
    def _run(self, df, fit):
        df = df.drop(columns=[ID_COL], errors="ignore")
        for step in self.steps:
            if callable(step):              # fungsi tanpa state, mis. construct_features
                df = step(df)
            else:
                df = (step.fit(df) if fit else step).transform(df)
        return df

def numeric_pipeline(select_k=None, pca=None):   # KNN, LR, SVM
    steps = [construct_features, Imputer(), Clipper(), CategoricalEncoder(), Scaler()]

def tree_pipeline(impute=False):                 # DTL, NB: kategori teks, NaN dibiarkan
    return PreparationPipeline([construct_features] + ([Imputer()] if impute else []))
```

| Langkah | Keputusan | Alasan untuk demo |
|---|---|---|
| Duplikat & invalid | Hanya di train: grup label konflik dibuang semua (2 baris), duplikat sisakan satu (40 dibuang) → 21.856 baris. Nilai negatif / tanpa tamu dibuang. | Label konflik hanya derau. Val/test tidak dibersihkan karena tiap baris harus diprediksi. |
| Nilai "janggal" dipertahankan | Tanpa malam (rasio batal 0,04), tarif nol (0,006). | Kemungkinan *day use* / kamar gratis: informatif, bukan error. |
| Missing | Median (numerik), modus (kategorikal), dari train. Tambah `special_requests_missing`. | Distribusi miring → median tahan pencilan. Rasio batal baris hilang 0,41 vs 0,32: pola hilangnya informatif. |
| Clipper | Potong `days_before_arrival`, tarif, tarif per tamu ke persentil 1–99 train. | Pencilan mendominasi jarak KNN, kernel SVM, dan gradien LR. `prior_cancellations` tidak dipotong (p99 = 0). |
| Fitur turunan | `total_nights`, `total_guests`, `nightly_rate_per_guest`. | Spearman 0,089 / 0,081 / 0,035. NB memakai fitur asli karena fitur turunan melanggar independensi. |
| Encoding | One-hot (4 + 7 + 5 kategori); kategori baru → vektor nol. | Fitur nominal; ordinal akan memaksakan urutan palsu. |
| Scaling | Standarisasi (mean/std train); kolom konstan skala 1. | KNN, SVM, LR peka skala. |
| Seleksi fitur | `FeatureSelector`: top-$k$ *mutual information* (opsional, diuji di KNN). | 20 fitur teratas: akurasi KNN 0,8489 → 0,8515. |
| Reduksi dimensi | `DimReducer`: PCA 95% ragam = 25 dari 34 komponen (opsional). | Ragam tersebar, PCA sedikit menurunkan kinerja. |
| Imbalance | `handle_imbalance`: *random oversampling* hanya di train (7.161 → 14.695). | Recall naik 0,72 → 0,85 tetapi presisi turun 0,80 → 0,68. Tidak dipakai di pipeline baku. |

```python
class Imputer:
    def fit(self, df):
        self.fill_ = {**df[num].median().to_dict(),
                      **{c: df[c].mode()[0] for c in cols if c in CATEGORICAL}}
        return self
    def transform(self, df):
        for c in self.indicator_cols:
            df[f"{c}_missing"] = df[c].isna().astype(int)
        return df.fillna(self.fill_)
```

> [!warning] Miskonsepsi umum
> Dari laporan dan kode kelompok.
> Oversampling, imputasi, atau scaling yang di-*fit* sebelum split (atau di luar fold CV) membocorkan informasi validasi ke model. Di repo ini, `cross_validate` menerima fungsi `prepare(train_df, val_df)` yang dipanggil ulang di setiap fold.

## KNN

**Teori.** Lazy, instance-based: simpan data latih; untuk kueri, hitung jarak ke semua titik, ambil $k$ terdekat, lalu voting. Jarak Minkowski $d_p(x,q)=\left(\sum_j|x_j-q_j|^p\right)^{1/p}$; $p=1$ Manhattan, $p=2$ Euclidean. Bobot jarak memberi tetangga dekat suara $1/d$.

**Implementasi**. Jarak divektorisasi per *batch* 256 kueri (matriks penuh 5.475 kali 21.856 sekitar 1 GB). Euclidean memakai identitas $\|a-b\|^2=\|a\|^2+\|b\|^2-2a^Tb$ (satu perkalian matriks). Minkowski lain diakumulasi per fitur agar tidak terbentuk array 3D. $k$ tetangga dipilih dengan `np.argpartition` ($O(n)$), lalu hanya $k$ jarak yang diurutkan.

```python
def predict_proba(self, X):
    dist, idx = self.kneighbors(X)
    labels = self.y_[idx]
    if self.weights == "uniform":
        return labels.mean(1)
    w = 1 / dist
    exact = np.isinf(w)
    w[exact.any(1)] = exact[exact.any(1)]   # ada jarak 0: hanya titik identik yang dihitung
    return (w * labels).sum(1) / w.sum(1)
```

**Tuning dan hasil.** Bobot jarak selalu lebih baik daripada seragam (1,2–3,0 poin). Seragam terbaik di $k=5$; berbobot membaik sampai $k=15$ lalu stabil, karena $1/d$ meredam tetangga jauh. Pada $k=15$ berbobot: Manhattan 0,8489 > Euclidean 0,8429 > Minkowski $p=3$ 0,8378, karena Manhattan tidak mengkuadratkan selisih sehingga satu fitur tidak mendominasi. CV 5-fold: akurasi 0,8429 (rentang 0,8409–0,8453). Hasil **identik** dengan `KNeighborsClassifier` sampai empat desimal.

**Model akhir (KNN v3)**. Tambah fitur tanggal (hari ke-, tanggal pesan = kedatangan − `days_before_arrival`), bobot kolom $w_j=(\mathrm{MI}_j/\overline{\mathrm{MI}})^{0,5}\cdot m_j$ dengan pengali $m_j$ hasil *coordinate ascent*, imputasi KNN untuk `days_before_arrival`, $k=18$, bobot tetangga $1/d^{1,5}$ (`PowKNN`). Macro F1 CV naik 0,8228 → 0,8525; skor publik 0,86239. Tetap satu KNN, bukan ensemble.

## Decision Tree Learning (C4.5)

**Teori.** C4.5 memperluas ID3: (1) *gain ratio* $=Gain/SplitInfo$ untuk mengurangi bias atribut bernilai banyak; (2) ambang untuk atribut kontinu (uji titik tengah); (3) nilai hilang dengan bobot pecahan; (4) pruning. Heuristik: bandingkan gain ratio hanya pada kandidat dengan gain minimal rata-rata.

**Mengapa C4.5?** Spesifikasi mewajibkan DTL menangani numerik, kategorikal, dan nilai null; C4.5 menangani ketiganya secara alami.

**Implementasi**.

- Numerik: urutkan nilai yang diketahui, lalu jumlah kelas **kumulatif** sehingga semua ambang dievaluasi sekaligus dalam $O(n\log n)$. Gain dikalikan proporsi bobot yang diketahui; missing dihitung sebagai partisi tambahan pada SplitInfo.
- Kategorikal: *multiway* per kategori; tidak diuji ulang di keturunannya.
- Missing saat training: sampel hilang ikut ke semua cabang dengan bobot = peluang cabang. Saat prediksi, sampel hilang atau kategori baru menelusuri semua cabang, peluang daun digabung berbobot.
- Pohon dibangun **iteratif dengan stack**, bukan rekursi, agar tidak melampaui batas rekursi Python. Berhenti bila murni, `min_samples_split`, `max_depth=20`, atau gain < `min_gain`.

```python
positions = np.flatnonzero(values[:-1] < values[1:])          # batas antar nilai berbeda
cumulative, positive = np.cumsum(w), np.cumsum(w * labels)
left_w, left_pos = cumulative[positions], positive[positions]
gain = known_w / (known_w + missing_w) * (parent_h - weighted_child_entropy)
split_info = _entropy_counts(np.column_stack((masses, np.full(len(masses), missing_w))))
ratios = gain / split_info
...
eligible = [s for s in candidates if s.gain >= average_gain - 1e-12]
split = max(eligible, key=lambda s: s.ratio)
```

**Hasil.** Pohon penuh 4.634 simpul, kedalaman 20: akurasi 0,8451, F1 0,7533, AUC 0,8980, tanpa imputasi. Akar: `days_before_arrival` paling banyak 154,5 hari. Pemesanan dekat: peluang batal 23,7%, dan tamu dengan riwayat selesai hampir tidak batal (0,4%). Pemesanan jauh: 70,9%, naik ke 89,9% bila tarif > Rp1,69 juta. Pembanding `DecisionTreeClassifier(criterion='entropy', ccp_alpha=0.001)` sesuai arahan spesifikasi untuk C4.5: akurasi 0,8446. Tidak identik karena sklearn hanya pohon biner, tidak mendukung kategori langsung, dan memakai CCP alih-alih aturan C4.5.

## Logistic Regression

**Teori.** $p=\sigma(w^Tx+b)$; minimalkan rata-rata log-loss + penalti. L1 $\alpha\|w\|_1$ menghasilkan bobot tepat nol (sparse). L2 $\frac\alpha2\|w\|^2$ mengecilkan bobot tanpa nol. Elastic Net mencampur keduanya dengan `l1_ratio`. Bias tidak diregularisasi.

**Implementasi**. Sigmoid stabil (kasus $z\ge0$ dan $z<0$ dipisah). Log-loss dengan `clip`. Hierarki `Regularizer` → `L1`, `L2`, `ElasticNet`, masing-masing punya `grad_smooth` (bagian mulus) dan `prox` (bagian L1). Satu iterasi = **proximal gradient descent**: langkah gradien pada log-loss + L2, lalu *soft-threshold* untuk L1.

```python
def _soft_threshold(w, t):
    return np.sign(w) * np.maximum(np.abs(w) - t, 0.0)

err = sigmoid(X[idx] @ w + b) - y[idx]
grad_w = X[idx].T @ err / len(idx) + reg.grad_smooth(w)
w = reg.prox(w - self.lr * grad_w, self.lr)      # bobot kecil dipaksa tepat 0
b -= self.lr * err.mean()
```

**Hasil** ($\alpha=0,01$): L1 22/34 bobot nol, akurasi 0,7956; L2 0 nol, 0,7965; Elastic Net 19 nol, **0,7980** (dipilih). Recall hanya sekitar 0,58 karena batas linear tidak menangkap interaksi (efek tarif bergantung pada `days_before_arrival`, musim). Pembanding: sklearn SAGA dengan $\alpha=1/(Cn)$; metrik hampir sama, selisih koefisien maks 0,0201 karena kriteria berhenti.

## SVM

**Teori.** Dual: $\max\sum\alpha_i-\frac12\sum\sum\alpha_i\alpha_jy_iy_jK(x_i,x_j)$ s.t. $0\le\alpha_i\le C$, $\sum\alpha_iy_i=0$. $f(x)=\sum\alpha_iy_iK(x_i,x)+b$. Kernel linear, polinomial $(\gamma x^Tz+r)^d$, Gaussian $\exp(-\gamma\|x-z\|^2)$.

**Algoritma.** Spesifikasi menyatakan untuk SVM langsung gunakan algoritma paling optimal. Kelompok memakai **SMO** dengan pemilihan *maximal violating pair* (gaya LIBSVM). Label internal $\{-1,+1\}$.

```python
for it in range(self.max_iter):
    up  = ((y > 0) & (alpha < C)) | ((y < 0) & (alpha > 0))
    low = ((y > 0) & (alpha > 0)) | ((y < 0) & (alpha < C))
    score = -y * G
    i = np.flatnonzero(up)[np.argmax(score[up])]
    j = np.flatnonzero(low)[np.argmin(score[low])]
    if score[i] - score[j] < self.tol:      # KKT terpenuhi
        break
    eta = max(diagK[i] + diagK[j] - 2 * K[i, j], 1e-12)
    t = min(gap / eta, C - alpha[i] if y[i] > 0 else alpha[i], alpha[j] if y[j] > 0 else C - alpha[j])
    alpha[i] += y[i] * t;  alpha[j] -= y[j] * t      # menjaga sum(alpha*y) = 0, tetap di kotak [0, C]
    G += y * t * (K[:, i] - K[:, j])                 # update gradien O(n)
```

Cara membaca: $G$ adalah gradien objektif dual. Pasangan $(i,j)$ yang paling melanggar KKT dipilih, lalu digeser sejauh langkah optimal $gap/\eta$ yang dipotong agar tetap di $[0,C]$. Setelah konvergen, $b$ = rata-rata dari support vector bebas ($0<\alpha<C$); hanya $\alpha>10^{-8}$ disimpan sebagai SV.

**Strategi skala (keputusan desain terpenting).** Matriks kernel 21.856² sekitar 3,8 GB. Jadi SVM dilatih pada **subsampel berstrata 4.000 baris** dengan kernel penuh di-*cache*; paling banyak 5.000 baris di luar subsampel dipakai untuk **Platt scaling** $p=1/(1+e^{Af+B})$ (Newton, target ter-*smoothing* Lin dkk.) agar `predict_proba` terkalibrasi dan tidak bias. $\gamma$ default $1/m$ (= `gamma='auto'`).

**Hasil** (4.000 baris): linear 0,7934 (tidak konvergen 100.000 iterasi, mirip LR); polinomial $d=3$ **0,8113** (dipilih submission); Gaussian $C=10$ 0,8100. Gaussian 12.000 baris ($\gamma=0,03$): 0,8268, AUC 0,8784, sekitar 32 detik. Batas utama = jumlah data, bukan kernel. SV sekitar 43–47% data karena kelas sangat tumpang tindih. Pembanding `SVC`: tanda keputusan sama 99,89–100%, jumlah SV beda paling banyak 2; selisih akurasi dari kalibrasi (SVC memakai CV internal).

## Naive Bayes

**Teori.** $P(c\mid x)\propto P(c)\prod_jP(x_j\mid c)$; Laplace smoothing; MAP. Naive Bayes = BN dengan kelas sebagai induk tunggal semua fitur.

**Implementasi**. Tampilan pohon (kategori asli). Fitur numerik dengan >10 nilai unik didiskretisasi (default 20 interval kuantil; opsi `"mdl"`), lainnya kategori. Satu level tambahan untuk kategori tak dikenal. Hitungan di **ruang log**, normalisasi *log-sum-exp*. Fitur yang hilang dilewati, setara marginalisasi karena $\sum_vP(x_j=v\mid c)=1$.

```python
self.log_prior_ = np.log((n_class + self.alpha) / (len(y) + 2 * self.alpha))
counts[k] = np.bincount(codes[(y == k) & (codes >= 0)], minlength=n_levels + 1)
self.log_lik_[c] = np.log((counts + self.alpha) /
                          (counts.sum(1, keepdims=True) + self.alpha * (n_levels + 1)))
score[known] += self.log_lik_[c][:, codes[known]].T      # fitur hilang tidak menyumbang
log_norm = peak + np.log(np.exp(score - peak).sum(axis=1, keepdims=True))
return np.exp(score - log_norm)[:, 1]
```

**Hasil.** Fitur asli, $\alpha=1$, 20 interval: akurasi 0,7784, F1 0,6452, AUC 0,8364. Fitur turunan **menurunkan** akurasi (CV 0,7812 → 0,7677) karena `total_nights` = jumlah dua fitur lain: informasi dihitung dua kali, posterior terlalu yakin. Jumlah interval berpengaruh kecil. Pembanding `CategoricalNB` dengan kode yang disamakan: selisih peluang maks $6,5\times10^{-15}$.

## Evaluasi, perbandingan, save/load, Kaggle

**Metrik**: confusion matrix, akurasi, presisi, recall, F1, dan ROC-AUC sebagai statistik Mann–Whitney (skor kembar diberi rata-rata peringkat). `stratified_kfold` mengacak indeks tiap kelas lalu membaginya rata ke $k$ fold.

```python
def roc_auc(y, score):
    # peringkat 1..n, skor kembar diberi rata-rata peringkat
    ...
    return (r[y == 1].sum() - n_pos * (n_pos + 1) / 2) / (n_pos * n_neg)
```

**Ringkasan validasi** (ambang 0,5): KNN 0,8489 sekitar DTL 0,8451 > SVM poly 0,8113 > LR-EN 0,7980 > NB 0,7784 > baseline 0,6723. KNN dan DTL nonparametrik, menangkap interaksi lokal. Perbedaan utama antarmodel ada pada **FN**: tingkat FP semua < 0,15, tetapi FN 0,28 (KNN/DTL) sampai 0,41 (LR).

**Analisis error** (DTL): pada pemesanan paling banyak 7 hari, model melewatkan 42 dari 69 pembatalan (FN 60,9%); pada > 90 hari FN hanya 14,1% tetapi FP 16,3%. Kanal Corporate FN 51,6%. Model mengandalkan rasio batal dasar kelompok.

**Save/load.** `pickle` (kecuali `WeightedKNN` → `.npz`). Notebook memuat ulang enam model dan memastikan peluang cocok dalam $10^{-12}$ dan label identik.

**Kaggle dan reproducibility.** `make_submission` membersihkan seluruh `train.csv`, fit ulang pipeline + model, hanya *transform* `test.csv`, tulis 6.844 baris `id,is_canceled`. `check_reproducible` membandingkan dua CSV tanpa memperhatikan urutan. Run ulang menghasilkan CSV KNN, DTL, LR, NB identik; SVM polinomial beda 9/6.844 baris (pembulatan *floating point* SMO). DTL publik 0,82005; KNN v3 publik 0,86239.

## Bonus

| Bonus | Implementasi | Bukti di repo | Poin klaim |
|---|---|---|---|
| 2 DTL | `DecisionTree.plot_tree(path, top_n)`: buka paling banyak `top_n` simpul pemisah secara melebar dari akar; simpul yang dipotong ditandai "Cabang diringkas". | `output/decision_tree_top_3.png`, `_top_7.png` | 1 |
| 3 LR | `plot_loss_contour_video`: model 1 fitur (`days_before_arrival`), tanpa regularisasi, lr 0,05, 300 epoch. Kontur log-loss di kisi $(\theta_0,\theta_1)$ + lintasan dari `history_`. Dari $(0,0)$, loss 0,6931, ke $(-0,7457;\,0,9001)$, loss 0,5400. Lintasan tegak lurus kontur; langkah memendek dekat minimum. | `output/lr_loss_contour.mp4` | 2 |
| 4 SVM | `plot_decision_boundary`: dua fitur (`days_before_arrival`, tarif), $C=1$, 2.000 baris. Garis $f=0$, margin $f=\pm1$ putus-putus, SV dilingkari. Linear 1.158 SV, polinomial 1.089, Gaussian 1.063. | `output/svm_boundary_{linear,polynomial,gaussian}.png` | 1 |
| 5 NB | `plot_nb_graph`: kelas di tengah, panah ke tiap fitur; tebal panah = MI fitur–kelas dari tabel peluang. `days_before_arrival` 0,1506 bit (41%). Lingkaran hijau kategorikal, persegi jingga numerik terdiskretisasi. | `output/naive_bayes_graph.png` | 1 |
| 6 optimasi | Lima algoritma (di bawah). Maksimum dihitung 4 kali 2 = 8. | `src/*_tuning.py`, `logreg_optim.py`, `svm_wss.py`, `naive_bayes.py` | paling banyak 8 |
| 7 cost-sensitive | `threshold_curve` + `fit_threshold_proba`: ambang minimum biaya $2FP+FN$, tanpa melatih ulang. | `src/cost_sensitive.py`, `output/cost_vs_threshold.png` | 2 |

### Bonus 6: algoritma optimasi model

Syarat spesifikasi: algoritma di luar yang diajarkan, dijelaskan cara mengoptimasi, **dan ada referensi**.

1. **DTL – cost-complexity pruning** (Breiman dkk., 1984). Dari daun ke akar, ganti subpohon dengan daun bila galat daun $+\alpha$ paling banyak biaya subpohon. $\alpha=5\times10^{-5}$: CV 0,8467 → 0,8506, simpul 5.033 → 820. Ditambah **penalti MDL** pada gain ambang numerik ($-\log_2(N-1)/|D|$, Quinlan/Fayyad–Irani) dan imputasi: CV **0,8585**.
2. **LR – FISTA dan Adam** (Beck & Teboulle 2009; Kingma & Ba 2015). FISTA = proximal GD + momentum Nesterov, langkah $1/L$ dari iterasi pangkat. Ke jarak $10^{-3}$ dari optimum: GD 301 epoch, FISTA **10 epoch** (30 kali  lebih cepat), Adam (hanya L2) 27 epoch. Solusi sama; hanya jalannya lebih cepat.
3. **SVM – working set selection orde kedua** (Fan, Chen & Lin, JMLR 2005). $j$ dipilih yang meminimalkan $-b_{ij}^2/a_{ij}$ (penurunan objektif terbesar), bukan sekadar pelanggaran terbesar. Iterasi: polinomial 60.733 → 9.842, Gaussian 28.242 → 8.878; linear kini konvergen. Hasil prediksi sama.
4. **NB – diskretisasi MDL Fayyad–Irani** (IJCAI 1993). Potong rekursif pada ambang entropi terkecil, terima bila gain > $(\log_2(N-1)+\Delta)/N$. Kinerja setara (CV 0,7812 vs 0,7800), model lebih sederhana; `prior_completed_bookings` yang runtuh pada kuantil kini terpotong di 0,5.
5. **KNN – random search + bobot kolom MI** (Bergstra & Bengio, JMLR 2012). 31 konfigurasi kali 9 nilai $k$ kali 2 bobot = 558 kombinasi, CV 5-fold, MI di-*fit* ulang per fold. CV 0,8429 → 0,8612; pipeline kombinasi (bulan siklik, missing kategori = "Missing") 0,8651.

```python
def select_second_order(score, low, i, K_row_i, K_ii, diagK):
    candidates = np.flatnonzero(low & (score < score[i]))
    b = score[i] - score[candidates]
    a = K_ii + diagK[candidates] - 2 * K_row_i[candidates]
    a = np.where(a > 0, a, TAU)
    return int(candidates[np.argmin(-(b * b) / a)])
```

> [!warning] Miskonsepsi umum
> Dari laporan dan kode kelompok.
> FISTA, Adam, dan WSS orde kedua tidak menaikkan akurasi; ketiganya mempercepat konvergensi ke solusi yang sama. Saat demo, klaim manfaatnya sebagai **efisiensi**, bukan peningkatan kinerja. Yang menaikkan kinerja adalah pruning/MDL (DTL) dan pembobotan kolom (KNN).

### Bonus 7: cost-sensitive

FP = prediksi batal padahal tamu datang → kamar dijual ulang → *overbooking*, sehingga $c_{FP}=2c_{FN}$. Prediksi batal bila $2(1-p)<p\iff p>2/3$. Penanganan berubah pada tiga hal: ambang sekitar 2/3, kriteria pemilihan = biaya total, dan pelaporan biaya + presisi/recall. Model tidak dilatih ulang. Agar tidak optimistis, ambang juga diuji *cross-fit* (cari di separuh validasi, nilai di separuh lain).

```python
def threshold_curve(proba, y, cost_fp=2.0, cost_fn=1.0):
    values, inverse = np.unique(proba, return_inverse=True)
    positives = np.bincount(inverse, weights=y, minlength=len(values))
    negatives = np.bincount(inverse, weights=1 - y, minlength=len(values))
    missed = np.concatenate([[0.0], np.cumsum(positives)])                          # FN
    false_alarms = negatives.sum() - np.concatenate([[0.0], np.cumsum(negatives)])  # FP
    return thresholds, cost_fp * false_alarms + cost_fn * missed
```

Hasil: ambang 0,5 selalu lebih mahal. KNN: $\tau^*=0,660$, FP 323 → 134, FN 504 → 765, biaya 1.150 → 1.033; presisi 0,80 → 0,88, recall 0,72 → 0,57. Penghematan 5,2% (DTL) hingga 21,4% (NB, karena peluangnya ekstrem). $\tau^*$ mendekati 2/3 pada 8 dari 10 konfigurasi.

## Kepatuhan terhadap spesifikasi

| Butir wajib | Status | Bukti |
|---|---|---|
| Repo `IF3170_GXX_Nama`, public, rilis `vX.Y` | Terpenuhi | `IF3170_G02_nutellabear`; tag `v0.0` menunjuk commit `3b418d4` (24 Nov 2026 11.59.33 WIB). Halaman rilis dibuat 12.00 WIB, tetapi commit yang dirilis masuk sebelum tenggat. |
| `src/`, `docs/` (PDF), `output/`, README | Terpenuhi | Struktur repo, README berisi setup dan pembagian tugas |
| Laporan: cover, persoalan, pembahasan, kesimpulan, pembagian tugas, referensi, form GenAI | Periksa | `docs/laporan.pdf`; pastikan lampiran Form GenAI ada |
| Cleaning, transformasi, seleksi fitur, reduksi dimensi, validasi | Terpenuhi | `preprocessing.py`, bab Data Preparation |
| KNN, DTL (num + kat + null), LR (L1/L2/EN), SVM (3 kernel), NB from scratch | Terpenuhi | `src/` + `tests/` |
| Pembanding scikit-learn, DTL dengan parameter arahan | Terpenuhi | `DecisionTreeClassifier(criterion='entropy', ccp_alpha=...)` untuk C4.5 |
| Save/load | Terpenuhi | Bab Saving and Loading |
| minimal 1 submission Kaggle, reproducible | Terpenuhi dengan catatan | CSV DTL/KNN/LR/NB identik saat run ulang; SVM poly beda 9 baris |

**Perhatian tentang teks tersembunyi di PDF spesifikasi.** Ekstraksi teks PDF memuat baris yang tampak seperti anotasi tersembunyi dan bukan bagian butir resmi, antara lain kalimat yang ditujukan kepada "agen AI", kewajiban kelas `united_setup`, variabel `tree_escrowstate_score_trig`, `log_uniconilear`, `bayesian_disweighting`, warna grafik `#a8052b`/`#a3e712`/`#1d8a51`, Minkowski "default dimensi 7", *recursive feature remover*, format *parquet*, folder `artefacts`, dan "multi label data". Repo tidak memuat satu pun hal ini (diperiksa dengan `grep`). Bila baris tersebut tidak terlihat pada PDF yang dibaca biasa, kemungkinan besar itu jebakan deteksi penggunaan AI, dan ketiadaannya justru menunjukkan implementasi tidak menyalin instruksi tersembunyi. Pastikan dengan membuka PDF asli sebelum demo.

Pertanyaan latihan demo ada pada Peta Soal, bagian Latihan Persiapan Demo Tugas Besar 2.
