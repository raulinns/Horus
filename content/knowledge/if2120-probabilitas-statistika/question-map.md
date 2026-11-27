---
title: Peta Soal
---

## UTS

Cakupan dan soal belum diberikan.

## UAS

Soal berikut berasal dari soal UAS lama IF2120 dan dipilih yang termasuk Distribusi Sampel dan Estimasi Parameter Populasi. Soal asli tidak memuat kunci jawaban; pembahasan ada pada bagian Soal UAS tahun lalu di halaman latihan materi terkait.

| No. | Soal atau topik | Materi terkait | Sumber soal |
| --- | --- | --- | --- |
| 1 | Selisih dua rataan nilai tes bakat, kedua kelompok dari populasi yang sama | Distribusi Sampel | UAS 2024/2025 no. 1 |
| 2 | Rataan sampel dari distribusi diskret, 36 sampel | Distribusi Sampel | UAS 2016/2017 no. 1 dan UAS 2017/2018 no. 1 |
| 3 | Uji variansi populasi normal dengan khi-kuadrat | Distribusi Sampel | UAS 2016/2017 no. 2 |
| 4 | Peluang rataan antara dua batas, 40 sektor | Distribusi Sampel | UAS 2017/2018 no. 2 |
| 5 | Peluang total volume 49 botol | Distribusi Sampel | UAS 2021/2022 Distribusi Sampel no. 1 |
| 6 | Pernyataan benar tentang selisih dua rataan sampel | Distribusi Sampel | UAS 2021/2022 Distribusi Sampel no. 3 |
| 7 | Nilai $t$ dan batas penerimaan klaim | Distribusi Sampel | UAS 2020/2021 no. 2 dan UAS 2021/2022 Distribusi Sampel no. 4 |
| 8 | Peluang variansi sampel dengan khi-kuadrat | Distribusi Sampel | UAS 2012/2013 no. 1 |
| 9 | Selang kepercayaan dan ukuran sampel | Estimasi Parameter Populasi | UAS 2024/2025 no. 2 dan UAS 2016/2017 no. 4 |
| 10 | Selang kepercayaan rataan | Estimasi Parameter Populasi | UAS 2016/2017 no. 3 |
| 11 | Selang kepercayaan rasio variansi (kesamaan simpangan baku) | Estimasi Parameter Populasi | UAS 2013/2014 no. 1 |
| 12 | Selang rataan dan interval prediksi; selang variansi dan rasio simpangan baku | Estimasi Parameter Populasi | UAS 2017/2018 no. 3 dan no. 4 |
| 13 | Limit toleransi | Estimasi Parameter Populasi | UAS 2008/2009 no. 3 dan UAS 2009/2010 no. 3 |
| 14 | Selisih rataan dengan variansi gabungan | Estimasi Parameter Populasi | UAS 2011/2012 no. 3 dan UAS 2012/2013 no. 3 |
| 15 | Soal estimasi campuran | Estimasi Parameter Populasi | UAS 2012/2013 no. 2 dan UAS 2020/2021 no. 6, 16, 17 |
| 16 | Pilihan ganda estimasi | Estimasi Parameter Populasi | UAS 2021/2022 Estimasi no. 1 sampai 5 |

## Latihan Distribusi Sampel

### Latihan dari buku

Semua soal di bawah ini adalah **parafrase** (bukan salinan) latihan buku teks yang ditunjuk sebagai PR, dengan data asli dipertahankan. Solusi adalah solusi penulis yang dihitung ulang secara independen dan dicocokkan dengan nilai tabel, bukan kunci resmi. Coba kerjakan sebelum membaca solusi.

#### Latihan 1 (diadaptasi dari buku)

Banyak ceri $X$ dalam satu kue memiliki distribusi: $P(X=4) = 0.2$, $P(X=5) = 0.4$, $P(X=6) = 0.3$, $P(X=7) = 0.1$. (a) Hitung $\mu$ dan $\sigma^2$. (b) Hitung $\mu_{\bar X}$ dan $\sigma^2_{\bar X}$ untuk sampel 36 kue. (c) Hitung peluang rataan banyak ceri dari 36 kue kurang dari 5.5.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{(a) }\mu = 4(0.2) + 5(0.4) + 6(0.3) + 7(0.1) = 5.3 \\
> & E(X^2) = 16(0.2) + 25(0.4) + 36(0.3) + 49(0.1) = 28.9\text{, sehingga }\sigma^2 = 28.9 - 5.3^2 = 0.81 \\
> & \text{(b) }\mu_{\bar X} = 5.3\text{, }\sigma^2_{\bar X} = 0.81/36 = 0.0225\text{, }\sigma_{\bar X} = 0.15 \\
> & \text{(c) Populasi diskret tidak normal, tetapi }n = 36 \ge 30\text{ sehingga TLP berlaku} \\
> & z = (5.5 - 5.3)/0.15 = 1.33 \\
> & \text{Tabel A.3 baris 1.3 kolom .03: }P(\bar X < 5.5) \approx 0.9082 \\
> & \text{Rubrik (10): (a) rataan dan variansi benar 3; }\text{(b) rumus }\sigma^2/n\text{ 2; }\text{(c) menyebut TLP sebagai alasan normalitas 2, } z\text{ benar 1, }\text{pembacaan tabel benar 2}
> \end{aligned}
> $$

#### Latihan 2 (diadaptasi dari buku)

Umur mesin pembuat roti hampir normal dengan rataan 7 tahun dan simpangan baku 1 tahun. Untuk sampel 9 mesin, hitung (a) peluang rataan umur antara 6.4 dan 7.2 tahun; (b) nilai $\bar x$ yang di kanannya terdapat 15% rataan sampel.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \sigma_{\bar X} = 1/3 \\
> & \text{(a) }z_1 = (6.4-7)/(1/3) = -1.8\text{, }z_2 = (7.2-7)/(1/3) = 0.6 \\
> & P = 0.7257 - 0.0359 = 0.6898 \\
> & \text{(b) Luas kanan 0.15 berarti luas kiri 0.85} \\
> & \text{entri terdekat 0.8508 di baris 1.0 kolom .04, jadi }z = 1.04\text{ dan }\bar x = 7 + 1.04/3 = 7.35\text{ tahun} \\
> & \text{Rubrik (10): (a) galat baku 2, }\text{dua nilai }z\text{ 2, }\text{selisih luas 2; }\text{(b) mengubah 15\% kanan menjadi 0.85 kiri 2, } \text{invers tabel dan }\bar x\text{ 2}
> \end{aligned}
> $$

#### Latihan 3 (diadaptasi dari buku)

Dua jenis cat, masing-masing 18 spesimen, $\sigma_A = \sigma_B = 1$ jam. Ternyata $\bar x_A - \bar x_B = 1.0$. (a) Apakah hasil ini wajar bila rataan waktu kering kedua cat sebenarnya sama? (b) Jika percobaan diulang 10.000 kali dengan $\mu_A = \mu_B$, berapa kali kira-kira selisih rataan sebesar 1.0 atau lebih akan terjadi?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Bila }\mu_A = \mu_B\text{: rataan selisih 0, variansi }1/18 + 1/18 = 1/9\text{, simpangan baku }1/3 \\
> & z = 1.0/(1/3) = 3.0\text{, }P(Z > 3.0) = 1 - 0.9987 = 0.0013 \\
> & \text{(a) Peluang sangat kecil, jadi hasil itu tidak wajar di bawah anggapan }\mu_A = \mu_B\text{; data menunjukkan rataan waktu kering berbeda} \\
> & \text{(b) Sekitar }10000 \times 0.0013 = 13\text{ kali} \\
> & \text{Rubrik (8): variansi selisih 2, }z\text{ dan tabel 2, kesimpulan (a) beralasan 2; (b) 2}
> \end{aligned}
> $$

#### Latihan 4 (diadaptasi dari buku)

Anggap $S^2$ kontinu. Sampel acak 25 pengamatan dari populasi normal dengan $\sigma^2 = 6$. Hitung peluang $S^2$ (a) lebih dari 9.1; (b) di antara 3.462 dan 10.745.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & v = 24\text{, }\chi^2 = 24 S^2/6 = 4S^2 \\
> & \text{(a) }\chi^2 = 36.4 \\
> & \text{Tabel A.5 baris 24: kolom 0.05 = 36.415} \\
> & \text{Jadi }P(S^2 > 9.1) \approx 0.05 \\
> & \text{(b) Batas menjadi }\chi^2 = 13.848\text{ dan }42.98 \\
> & \text{Baris 24: 13.848 ada di kolom 0.95 dan 42.980 di kolom 0.01} \\
> & P = 0.95 - 0.01 = 0.94 \\
> & \text{Rubrik (10): rumus }\chi^2\text{ dan }v\text{ 3; (a) nilai 36.4 dan kolom 0.05 3; (b) dua nilai }\chi^2\text{ 2, selisih luas ekor kanan 2}
> \end{aligned}
> $$

#### Latihan 5 (diadaptasi dari buku)

Populasi normal dengan variansi tidak diketahui memiliki rataan 20. Apakah mungkin memperoleh sampel 9 pengamatan dengan rataan 24 dan simpangan baku 4.1? Bila tidak, apa kesimpulannya?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \sigma\text{ tidak diketahui dan populasi normal, jadi pakai }t\text{ dengan }v = 8\text{: }t = (24 - 20)/(4.1/\sqrt 9) = 2.93 \\
> & \text{Tabel A.4 baris 8: }t_{0.01} = 2.896\text{ dan }t_{0.005} = 3.355\text{, sehingga }0.005 < P(T > 2.93) < 0.01 \\
> & \text{Peluang kecil; sampel seperti itu jarang terjadi bila }\mu = 20 \\
> & \text{Kesimpulan: rataan populasi kemungkinan lebih besar dari 20} \\
> & \text{Rubrik (8): memilih }t\text{ (bukan }z\text{) dengan alasan 2, }v\text{ dan nilai }t\text{ 2, membatasi peluang dari dua kolom 2, kesimpulan 2}
> \end{aligned}
> $$

#### Latihan 6 (dibuat penulis): pembacaan tabel

(a) $z_{0.02}$; (b) $t_{0.005}$ untuk $v = 28$; (c) $\chi^2_{0.975}$ untuk $v = 9$; (d) $f_{0.95}(5, 8)$; (e) $P(T > 1.318)$ untuk $v = 24$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{(a) luas kiri 0.98 }\to \text{ 2.05} \\
> & \text{(b) Tabel A.4 halaman kedua, baris 28, kolom 0.005 }\to \text{ 2.763} \\
> & \text{(c) Tabel A.5 halaman pertama, baris 9, kolom 0.975 }\to \text{ 2.700} \\
> & \text{(d) }1/f_{0.05}(8, 5)\text{ = 1/(kolom 8, baris 5) = }1/4.82 = 0.207 \\
> & \text{(e) baris 24: 1.318 ada di kolom 0.10 }\to \text{ 0.10} \\
> & \text{Rubrik (5): satu poin per butir}
> \end{aligned}
> $$

### Soal UAS tahun lalu

Soal di bawah ini berasal dari soal UAS lama, dipilih yang termasuk materi distribusi sampel. Teksnya diringkas, data dipertahankan. Soal asli tidak memuat kunci; jawaban di bawah ini adalah solusi penulis yang dihitung ulang dan dicocokkan dengan tabel. Pola yang terlihat: beberapa soal UAS adalah latihan Walpole dengan konteks diganti.

#### UAS 2024/2025 no. 1

Nilai tes bakat mahasiswa baru: $\mu = 540$, $\sigma = 50$. Dua kelompok acak berukuran 32 dan 50. Peluang rataan keduanya berbeda (a) lebih dari 20 poin; (b) antara 5 dan 10 poin.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Kedua kelompok dari populasi yang sama, }\text{jadi }\mu_{\bar X_1-\bar X_2} = 0\text{ dan }\sigma_{\bar X_1-\bar X_2} = 50\sqrt{1/32 + 1/50} = 11.32\text{. "Berbeda" berarti selisih mutlak, } \\
> & \text{jadi kedua ekor dihitung} \\
> & \text{(a) }z = 20/11.32 = 1.77 \\
> & P(|\bar X_1-\bar X_2| > 20) = 2(1 - 0.9616) = 0.0768 \\
> & \text{(b) }z_1 = 5/11.32 = 0.44\text{, }z_2 = 10/11.32 = 0.88 \\
> & P = 2(0.8106 - 0.6700) = 0.2812 \\
> & \text{Bila soal dimaknai satu arah (kelompok pertama lebih tinggi), hasilnya setengahnya: 0.0384 dan 0.1406}
> \end{aligned}
> $$

#### UAS 2016/2017 no. 1 dan UAS 2017/2018 no. 1

UAS 2017/2018 no. 1 sama dengan Latihan 1 di atas (jawaban 0.9082). UAS 2016/2017 no. 1 (konteks ukuran pakaian anak) memakai distribusi $P(X=4,5,6,7,8) = 0.2, 0.4, 0.2, 0.1, 0.1$ dan $n = 36$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \mu = 5.5\text{, }E(X^2) = 31.7\text{, }\sigma^2 = 31.7 - 5.5^2 = 1.45 \\
> & \mu_{\bar X} = 5.5\text{, }\sigma^2_{\bar X} = 1.45/36 = 0.0403\text{, }\sigma_{\bar X} = 0.2007 \\
> & P(\bar X < 5.5) = P(Z < 0) = 0.5 \\
> & \text{Perhatikan jebakannya: batas 5.5 tepat sama dengan rataan}
> \end{aligned}
> $$

#### UAS 2016/2017 no. 2

Nilai tes penempatan normal dengan $\mu = 74$, $\sigma^2 = 8$. Sampel baru 20 orang memberi $s^2 = 20$. Apakah $\sigma^2 = 8$ masih dapat dipercaya (95%)?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \chi^2 = (19)(20)/8 = 47.5\text{, }v = 19 \\
> & \text{Tabel A.5 baris 19: }\chi^2_{0.975} = 8.907\text{ dan }\chi^2_{0.025} = 32.852 \\
> & \text{Nilai 47.5 jauh di kanan 32.852 (bahkan di atas }\chi^2_{0.005} = 38.582\text{, jadi }P(\chi^2 > 47.5) < 0.005\text{)} \\
> & \text{Kesimpulan: }\sigma^2 = 8\text{ tidak lagi dapat dipercaya; variansi kemungkinan lebih besar}
> \end{aligned}
> $$

#### UAS 2017/2018 no. 2

Kenaikan transaksi: rataan 25%, simpangan baku 2.3%. Sampel 40 sektor. Peluang rataan antara 24.5 dan 25.5.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \sigma_{\bar X} = 2.3/\sqrt{40} = 0.3637 \\
> & z = \pm 0.5/0.3637 = \pm 1.37 \\
> & P = 2(0.9147) - 1 = 0.8294\text{ (tanpa pembulatan }z\text{: 0.8308)} \\
> & \text{Populasi tidak disebut normal, tetapi }n = 40 \ge 30\text{ sehingga TLP berlaku}
> \end{aligned}
> $$

#### UAS 2021/2022 Distribusi Sampel no. 1

Volume botol: $\mu = 250$ ml, $\sigma = 3$ ml. 49 botol, peluang volume **total** kurang dari 12.213 liter. Pilihan: 0.039, 0.961, 0.059, 0.941.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Ubah total menjadi rataan: }12213/49 = 249.245\text{ ml} \\
> & z = (249.245 - 250)/(3/7) = -1.76\text{, }P(Z < -1.76) = 0.0392 \\
> & \text{Jawaban 0.039} \\
> & \text{Jebakan: lupa mengubah liter ke ml atau total ke rataan}
> \end{aligned}
> $$

#### UAS 2021/2022 Distribusi Sampel no. 3

Sampel 1: $n = 50$, $\bar x = 10.5$, variansi 1.3. Sampel 2: $n = 55$, $\bar x = 9.2$, variansi 2.5. Pilih pernyataan benar: (A) perkiraan selisih rataan 1 bulan; (B) simpangan baku selisih 0.15; (C) peluang selisih antara 1.2 dan 2 bulan sekitar 57%; (D) tidak bisa dibandingkan; (E) tidak ada yang benar.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Selisih rataan }1.3\text{ (A salah)} \\
> & \sigma = \sqrt{1.3/50 + 2.5/55} = 0.267\text{ (B salah)} \\
> & z_1 = (1.2-1.3)/0.267 = -0.37\text{, }z_2 = (2-1.3)/0.267 = 2.62 \\
> & P = 0.9956 - 0.3557 = 0.640\text{, sekitar 64\% (C salah)} \\
> & \text{Jawaban E}
> \end{aligned}
> $$

#### UAS 2020/2021 no. 2

Sebuah klaim menyatakan umur komponen 30 jam. Sampel $n = 20$ memberi $\bar x = 29$ dan $s = 3$. Pengguna puas bila nilai $t$ berada di antara $\pm t_{0.05}$. Tentukan batas atas yang benar, nilai $t$ sampel, dan apakah klaim dapat diterima.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & v = 19 \\
> & t_{0.05} = 1.729\text{ (bukan 2.093, yang adalah }t_{0.025}\text{)} \\
> & t = (29-30)/(3/\sqrt{20}) = -1.49 \\
> & \text{Karena }-1.729 < -1.49 < 1.729\text{, klaim dapat diterima} \\
> & \text{Batas atas yang benar adalah 1.729; nilai 2.093 adalah }t_{0.025}\text{, bukan }t_{0.05}
> \end{aligned}
> $$

#### UAS 2021/2022 Distribusi Sampel no. 4

Klaim waktu 5 detik. Sampel $n = 12$ memberi $\bar x = 3.5$ dan $s = 1.3$. Pengguna puas bila $t$ berada di antara $\pm t_{0.05}$. Cari pernyataan yang salah di antara pernyataan "batas atas nilai $t$ adalah 1.729" dan "klaim dapat dibenarkan".

> [!example]- Jawaban
> $$
> \begin{aligned}
> & v = 11 \\
> & t_{0.05} = 1.796 \\
> & t = (3.5-5)/(1.3/\sqrt{12}) = -3.997 \\
> & \text{Pernyataan "batas atas 1.729" salah, karena 1.729 adalah nilai untuk }v = 19 \\
> & \text{Pernyataan "klaim dapat dibenarkan" juga salah, karena }-3.997 < -1.796 \\
> & \text{Kedua pernyataan salah; saat menghadapi soal serupa, tuliskan alasan keduanya}
> \end{aligned}
> $$

#### UAS 2012/2013 no. 1

12 sampel dari populasi normal dengan variansi 3; peluang variansi sampel lebih dari 4.71.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \chi^2 = (11)(4.71)/3 = 17.27\text{, }v = 11 \\
> & \text{Tabel A.5 baris 11: kolom 0.10 = 17.275} \\
> & \text{Jadi }P(S^2 > 4.71) \approx 0.10
> \end{aligned}
> $$

## Latihan Estimasi Parameter Populasi

### Latihan dari buku

Soal di bawah ini adalah **parafrase** (bukan salinan) latihan buku teks yang ditunjuk sebagai PR, dengan data asli dipertahankan. Solusi adalah solusi penulis yang dihitung ulang secara independen dan dicocokkan dengan nilai tabel, bukan kunci resmi.

#### Latihan 1 (diadaptasi dari buku)

Diameter 16 kepingan logam (cm) diukur, lebih banyak daripada contoh diameter 9 kepingan di materi ($n = 9$, $\bar x = 1.0056$, $s = 0.0246$): 1.01, 0.97, 1.03, 1.04, 0.99, 0.98, 1.01, 1.03, 0.99, 1.00, 1.00, 0.99, 0.98, 1.01, 1.02, 0.99. Asumsikan normal. Hitung (a) selang kepercayaan 99% bagi rataan diameter; (b) interval prediksi 99% untuk diameter berikutnya; (c) limit toleransi 99% yang memuat 95% populasi diameter. Bandingkan dengan Studi Kasus 9.1.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & n = 16\text{, }\bar x = 1.0025\text{, }s = 0.0202\text{, }v = 15\text{, Tabel A.4 baris 15 kolom 0.005: }t = 2.947 \\
> & \text{(a) }1.0025 \pm 2.947(0.0202/4) = 1.0025 \pm 0.0149\text{, yaitu }(0.9876,\ 1.0174) \\
> & \text{(b) }1.0025 \pm 2.947(0.0202)\sqrt{1 + 1/16} = 1.0025 \pm 0.0613\text{, yaitu }(0.9412,\ 1.0638) \\
> & \text{(c) Tabel A.7 dua sisi, }\gamma = 0.01\text{, }1-\alpha = 0.95\text{, }n = 16\text{: }k = 3.421 \\
> & 1.0025 \pm 3.421(0.0202)\text{, yaitu }(0.9335,\ 1.0715) \\
> & \text{Perbandingan: ketiga selang lebih sempit daripada contoh diameter 9 kepingan (}n = 9\text{) karena }n\text{ lebih besar memperkecil }t\text{, } \\
> & \text{}k\text{, }\text{dan galat baku, }\text{dan }s\text{ sampel ini juga lebih kecil (0.0202 vs 0.0246)} \\
> & \text{Urutan lebar tetap sama: kepercayaan < prediksi < toleransi} \\
> & \text{Rubrik (12): statistik deskriptif 2; }\text{(a) }t\text{ dan selang 3; }\text{(b) faktor }\sqrt{1+1/n}\text{ 2; }\text{(c) pembacaan A.7 (empat masukan) 3; } \text{perbandingan beralasan 2}
> \end{aligned}
> $$

#### Latihan 2 (diadaptasi dari buku)

Waktu sembuh (hari) pasien yang diacak ke dua obat: obat 1 $n_1 = 14$, $\bar x_1 = 17$, $s_1^2 = 1.5$; obat 2 $n_2 = 16$, $\bar x_2 = 19$, $s_2^2 = 1.8$. Hitung selang kepercayaan 99% bagi $\mu_2 - \mu_1$, dengan asumsi populasi normal dan variansi sama.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Variansi sama }\to \text{ pooled} \\
> & s_p^2 = \dfrac{13(1.5) + 15(1.8)}{28} = 1.661\text{, }s_p = 1.289 \\
> & v = 28\text{, Tabel A.4 halaman kedua baris 28 kolom 0.005: }t = 2.763 \\
> & \text{Galat }2.763(1.289)\sqrt{1/14 + 1/16} = 1.303 \\
> & \text{Selang: }2 \pm 1.303\text{, yaitu }0.697 < \mu_2 - \mu_1 < 3.303 \\
> & \text{Seluruh selang positif: obat 2 rata-rata memerlukan waktu sembuh lebih lama} \\
> & \text{Rubrik (10): memilih pooled dengan alasan 2}\text{; }s_p^2\text{ 2}\text{; }v\text{ dan }t_{0.005}\text{ 2; selang 2; tafsiran 2}
> \end{aligned}
> $$

#### Latihan 3 (diadaptasi dari buku)

Waktu kering (jam) dua merek cat, 15 spesimen masing-masing.
Cat A: 3.5, 2.7, 3.9, 4.2, 3.6, 2.7, 3.3, 5.2, 4.2, 2.9, 4.4, 5.2, 4.0, 4.1, 3.4.
Cat B: 4.7, 3.9, 4.5, 5.5, 4.0, 5.3, 4.3, 6.0, 5.2, 3.7, 5.5, 6.2, 5.1, 5.4, 4.8.
Asumsikan normal dengan $\sigma_A = \sigma_B$. Hitung selang 95% bagi $\mu_B - \mu_A$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \bar x_A = 3.82\text{, }s_A^2 = 0.6074 \\
> & \bar x_B = 4.94\text{, }s_B^2 = 0.5683 \\
> & s_p^2 = (14 \cdot 0.6074 + 14 \cdot 0.5683)/28 = 0.5879\text{, }s_p = 0.7667 \\
> & v = 28\text{, }t_{0.025} = 2.048 \\
> & \text{Galat }2.048(0.7667)\sqrt{2/15} = 0.573 \\
> & \text{Selang: }1.12 \pm 0.573\text{, yaitu }0.547 < \mu_B - \mu_A < 1.693 \\
> & \text{Cat B rata-rata lebih lama kering} \\
> & \text{Rubrik (10): rataan dan variansi 3}\text{; }s_p\text{ 2}\text{; }t\text{ 2; selang 2; tafsiran 1}
> \end{aligned}
> $$

#### Latihan 4 (diadaptasi dari buku)

(a) Dari 200 pemilih acak, 114 mendukung suatu gugatan aneksasi. Hitung selang kepercayaan 96% bagi proporsi pendukung. (b) Dengan kepercayaan 96%, apa yang dapat dikatakan tentang besar galat bila proporsi ditaksir 0.57?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \hat p = 0.57\text{, }\hat q = 0.43 \\
> & \text{syarat }n\hat p = 114 \ge 5\text{, }n\hat q = 86 \ge 5\text{ terpenuhi. 96\% }\to \text{ }\alpha/2 = 0.02 \\
> & \text{Tabel A.3 luas kiri 0.98: entri terdekat 0.9798 di baris 2.0 kolom .05, jadi }z_{0.02} = 2.05 \\
> & \text{(a) }e = 2.05\sqrt{0.57(0.43)/200} = 0.0718 \\
> & \text{selang }0.498 < p < 0.642 \\
> & \text{(b) Dengan kepercayaan 96\%, galat tidak melebihi sekitar 0.072} \\
> & \text{Rubrik (8): syarat }\ge 5\text{ 1}\text{; }z_{0.02}\text{ dari tabel 2; selang 3; pernyataan galat 2}
> \end{aligned}
> $$

#### Latihan 5 (diadaptasi dari buku)

Dua merek truk: 12 truk merek V ($s_1 = 1.0$ km/l) dan 10 truk merek T ($s_2 = 0.8$ km/l), populasi normal. Hitung selang kepercayaan 98% bagi $\sigma_1/\sigma_2$. Tambahan penulis (tidak ada di soal buku): apakah asumsi variansi sama pada soal ini dibenarkan?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{98\% }\to \text{ }\alpha/2 = 0.01\text{, }v_1 = 11\text{, }v_2 = 9 \\
> & f_{0.01}(11, 9)\text{: halaman }\alpha = 0.01\text{, baris 9, kolom 11 tidak ada }\to \text{ interpolasi kolom 10 (5.26) dan 12 (5.11): 5.185} \\
> & f_{0.01}(9, 11)\text{: kolom 9, baris 11: 4.63} \\
> & s_1^2/s_2^2 = 1/0.64 = 1.5625 \\
> & \text{Selang }\sigma_1^2/\sigma_2^2\text{: }1.5625/5.185 = 0.301\text{ sampai }1.5625(4.63) = 7.234 \\
> & \text{Selang }\sigma_1/\sigma_2\text{: }0.549 < \sigma_1/\sigma_2 < 2.690 \\
> & \text{Selang memuat 1, jadi asumsi variansi sama dapat diterima} \\
> & \text{Rubrik (10): derajat bebas dan urutan }(v_1, v_2)\text{ 2; }\text{interpolasi 2; }\text{nilai tukar }(v_2, v_1)\text{ 2; } \text{selang dan akar 2; }\text{kesimpulan terhadap 1 2}
> \end{aligned}
> $$

#### Latihan 6 (dibuat penulis): pembacaan tabel

(a) $t_{0.025}$ untuk selang pooled dengan $n_1 = 10$, $n_2 = 12$. (b) Kedua nilai khi-kuadrat untuk selang 90% bagi $\sigma^2$ dengan $n = 16$. (c) Faktor $k$ satu sisi dengan keyakinan 95% untuk 90% populasi, $n = 10$. (d) Nilai yang dipakai di batas atas selang 90% bagi $\sigma_1^2/\sigma_2^2$ dengan $n_1 = 7$, $n_2 = 11$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{(a) }v = 20\text{ }\to \text{ 2.086} \\
> & \text{(b) }v = 15\text{: }\chi^2_{0.05} = 24.996\text{ dan }\chi^2_{0.95} = 7.261 \\
> & \text{(c) Tabel A.7 satu sisi, }\gamma = 0.05\text{, }1-\alpha = 0.90\text{, }n = 10\text{ }\to \text{ 2.355} \\
> & \text{(d) }f_{0.05}(v_2, v_1) = f_{0.05}(10, 6)\text{ = kolom 10, baris 6 = 4.06} \\
> & \text{Rubrik (4): satu poin per butir}
> \end{aligned}
> $$

### Soal UAS tahun lalu

Soal di bawah ini berasal dari soal UAS lama, dipilih yang termasuk materi estimasi parameter populasi. Teksnya diringkas, data dipertahankan. Soal asli tidak memuat kunci; jawaban adalah solusi penulis yang dihitung ulang dan dicocokkan dengan tabel. Pola yang terlihat: banyak soal adalah latihan atau contoh Walpole dengan konteks diganti. Lampiran tabel di soal lama sering terpotong (lihat peringatan tentang tabel terpotong pada materi Distribusi Sampel).

#### UAS 2024/2025 no. 2 dan UAS 2016/2017 no. 4

(a) Sekitar 2/3 dari 1600 orang dewasa menilai program pesawat ulang-alik investasi yang baik. Selang kepercayaan 95% bagi proporsinya. (b) Dengan keyakinan 95%, berapa galat bila proporsi ditaksir 2/3? (c) 32% dari 1600 orang ingin program menekankan eksplorasi ilmiah. Berapa sampel agar dengan keyakinan 95% taksiran berada dalam 2% dari nilai sebenarnya?

UAS 2016/2017 no. 4 memakai angka yang sama (2/3 dari 1600) dengan konteks lain (perusahaan yang menerapkan e-government) dan hanya bagian (a)–(b).

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{(a) }\hat p = 0.6667\text{, }e = 1.96\sqrt{0.6667(0.3333)/1600} = 0.0231 \\
> & \text{selang }0.644 < p < 0.690 \\
> & \text{(b) Galat tidak melebihi 0.0231 (sekitar 2.3\%)} \\
> & \text{(c) Ada taksiran awal }\hat p = 0.32\text{: }n = 1.96^2(0.32)(0.68)/0.02^2 = 2089.8\text{, dibulatkan ke atas 2090}
> \end{aligned}
> $$

#### UAS 2016/2017 no. 3

Umur baterai normal dengan $\sigma = 400$ jam; sampel 30 baterai memberi $\bar x = 7800$. Selang 95% bagi $\mu$; apakah klaim $\mu = 7900$ valid?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \sigma\text{ diketahui }\to \text{ }z \\
> & e = 1.96(400)/\sqrt{30} = 143.1 \\
> & \text{selang }7656.9 < \mu < 7943.1 \\
> & \text{Nilai 7900 berada di dalam selang, jadi klaim tidak bertentangan dengan data}
> \end{aligned}
> $$

#### UAS 2013/2014 no. 1

Printer A: 15 unit, simpangan baku 1; printer B: 12 unit, simpangan baku 0.8. Dengan selang 98%, dapatkah dianggap simpangan bakunya sama?

> [!example]- Jawaban
> $$
> \begin{aligned}
> & v_1 = 14\text{, }v_2 = 11\text{, }\alpha/2 = 0.01 \\
> & \text{Dari Tabel A.6 (interpolasi seperti pada contoh rasio variansi di materi): }f_{0.01}(14, 11) = 4.30\text{, }f_{0.01}(11, 14) = 3.87 \\
> & s_1^2/s_2^2 = 1/0.64 = 1.5625 \\
> & \text{Selang }\sigma_1^2/\sigma_2^2\text{: }0.363\text{ sampai }6.047 \\
> & \text{selang }\sigma_1/\sigma_2\text{: }0.603\text{ sampai }2.459 \\
> & \text{Memuat 1, jadi simpangan baku sama dapat diterima}
> \end{aligned}
> $$

#### UAS 2017/2018 no. 3

Waktu tunggu: 0.97, 0.98, 0.99, 0.99, 1.01, 1.01, 1.03, 1.03, 1.04 (normal). (a) Rataan dan variansi; (b) selang kepercayaan 99%; (c) selang prediksi 99%.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{(a) }\bar x = 1.0056\text{, }s^2 = 0.000603\text{, }s = 0.0246\text{ (sama dengan contoh diameter 9 kepingan di materi)} \\
> & v = 8\text{, }t_{0.005} = 3.355 \\
> & \text{(b) }(0.9781,\ 1.0330) \\
> & \text{(c) }(0.9187,\ 1.0924) \\
> & \text{Contoh itu menulis 0.9186 dan 1.0926 karena pembulatan antara yang berbeda} \\
> & \text{Bagian (c) soal menulis "selang prediksi untuk mean"; yang dihitung adalah interval prediksi untuk satu pengamatan baru}
> \end{aligned}
> $$

#### UAS 2017/2018 no. 4

Kelompok 1: $n = 15$, $\bar x = 3.84$, $s = 3.07$; kelompok 2: $n = 12$, $\bar x = 1.49$, $s = 0.80$. (a) Selang 95% bagi variansi masing-masing. (b) Selang 98% bagi rasio simpangan baku.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{(a) Kelompok 1, }v = 14\text{: }\chi^2_{0.025} = 26.119\text{, }\chi^2_{0.975} = 5.629 \\
> & \dfrac{14(9.4249)}{26.119} < \sigma_1^2 < \dfrac{14(9.4249)}{5.629}\text{, yaitu }5.052 < \sigma_1^2 < 23.441 \\
> & \text{Kelompok 2, }v = 11\text{: }\chi^2_{0.025} = 21.920\text{, }\chi^2_{0.975} = 3.816 \\
> & 0.321 < \sigma_2^2 < 1.845 \\
> & \text{(b) Sama dengan contoh rasio variansi ortofosfor di materi: }1.851 < \sigma_1/\sigma_2 < 7.549
> \end{aligned}
> $$

#### UAS 2008/2009 no. 3

Sebanyak 25 botol memiliki $\bar x = 325.05$ mg dan $s = 0.5$. Tentukan batas toleransi 95% yang memuat 90% populasi.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Tabel A.7 dua sisi, }\gamma = 0.05\text{, }1-\alpha = 0.90\text{, }n = 25\text{: }k = 2.208 \\
> & \text{Batas: }325.05 \pm 2.208(0.5) \\
> & \text{Selang: }(323.95,\ 326.15)
> \end{aligned}
> $$

#### UAS 2009/2010 no. 3

Lima belas data waktu kering: 3.4, 2.5, 4.8, 2.9, 3.6, 2.8, 3.3, 5.6, 3.7, 2.8, 4.4, 4.0, 5.2, 3.0, 4.8. Tentukan batas toleransi 99% yang memuat 95% populasi.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \bar x = 3.787\text{, }s = 0.971 \\
> & \text{Tabel A.7 dua sisi, }\gamma = 0.01\text{, }1-\alpha = 0.95\text{, }n = 15\text{: }k = 3.507 \\
> & \text{Batas: }(0.382,\ 7.192)
> \end{aligned}
> $$

#### UAS 2011/2012 no. 3

Server A: $n = 15$, $\bar x = 3.11$, $s = 0.771$. Server B: $n = 12$, $\bar x = 2.07$, $s = 0.448$. Variansi kedua populasi sama. Tentukan selang kepercayaan 90% bagi $\mu_1 - \mu_2$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & s_p = \sqrt{(14 \cdot 0.771^2 + 11 \cdot 0.448^2)/25} = 0.649 \\
> & v = 25 \\
> & t_{0.05} = 1.708 \\
> & 1.04 \pm 1.708(0.649)\sqrt{1/15 + 1/12} = 1.04 \pm 0.429 \\
> & \text{Selang: }0.611 < \mu_1 - \mu_2 < 1.469
> \end{aligned}
> $$

#### UAS 2012/2013 no. 3

Kota A dan B masing-masing $n = 12$ dengan $\bar x = 3.11$ dan $2.04$, serta $s = 0.771$ dan $0.448$. Variansi kedua populasi sama. Tentukan selang kepercayaan 99% bagi $\mu_1 - \mu_2$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & s_p = 0.631 \\
> & v = 22 \\
> & t_{0.005} = 2.819 \\
> & 1.07 \pm 2.819(0.631)\sqrt{2/12} = 1.07 \pm 0.726 \\
> & \text{Selang: }0.344 < \mu_1 - \mu_2 < 1.796
> \end{aligned}
> $$

#### UAS 2012/2013 no. 2

Diketahui $\sigma = 0.24$, $n = 36$, dan $\bar x = 4.6$. Tentukan selang kepercayaan 95% bagi $\mu$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \sigma/\sqrt n = 0.24/6 = 0.04 \\
> & 4.6 \pm 1.96(0.04) \\
> & \text{Selang: }4.522 < \mu < 4.678
> \end{aligned}
> $$

#### UAS 2020/2021 no. 6

Diketahui $\sigma = 0.0015$ dan galat paling besar 0.0005 dengan kepercayaan 95%. Tentukan ukuran sampel minimum.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & n = (1.96 \cdot 0.0015/0.0005)^2 = 34.57 \\
> & \text{Dibulatkan ke atas menjadi 35} \\
> & \text{Jebakan: membulatkan ke 34}
> \end{aligned}
> $$

#### UAS 2020/2021 no. 16

Sampel $n = 12$ dari populasi normal memberi $\bar x = 79.3$ dan $s = 7.8$. Tentukan selang kepercayaan 95% bagi $\mu$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \sigma\text{ tidak diketahui, sehingga memakai }t\text{: }t_{0.025}(11) = 2.201 \\
> & 79.3 \pm 4.956 \\
> & \text{Selang: 74.34 sampai 84.26} \\
> & \text{Hasil lain muncul bila memakai }z\text{ atau }v\text{ yang salah}
> \end{aligned}
> $$

#### UAS 2020/2021 no. 17

Sistem baru berhasil 34 kali dari 40 percobaan, sedangkan $p$ sistem lama 0.8. Tentukan selang kepercayaan 95% bagi $p$, lalu simpulkan apakah selang itu menunjukkan sistem baru lebih baik daripada 0.8.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \hat p = 0.85 \\
> & 0.85 \pm 1.96\sqrt{0.85(0.15)/40} \\
> & \text{Selang: }0.739 < p < 0.961 \\
> & \text{Selang memuat 0.8, sehingga tidak dapat disimpulkan bahwa sistem baru lebih baik}
> \end{aligned}
> $$

#### UAS 2021/2022 Estimasi no. 1

Isi tujuh botol: 8.8, 9.2, 8.8, 9.4, 8.4, 9.2, 9.2. Tentukan selang kepercayaan 95% bagi $\mu$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \bar x = 9.0\text{, }s = 0.346 \\
> & t_{0.025}(6) = 2.447 \\
> & 9.0 \pm 0.320 \\
> & \text{Selang: 8.68 sampai 9.32}
> \end{aligned}
> $$

#### UAS 2021/2022 Estimasi no. 2

Empat puluh pelamar memiliki $\bar x = 80$ dan $\sigma = 5$. Tentukan interval prediksi 95% untuk pelamar berikutnya.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & 80 \pm 1.96(5)\sqrt{1 + 1/40} \\
> & \text{Interval: 70.08 sampai 89.92}
> \end{aligned}
> $$

#### UAS 2021/2022 Estimasi no. 3

Kabel rusak 60 dari 1500 (proses lama) dan 75 dari 2000 (proses baru). Tentukan selang kepercayaan 95% bagi $p_1 - p_2$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & 0.0025 \pm 1.96(0.00661) \\
> & \text{Selang: }-0.0104\text{ sampai }0.0154
> \end{aligned}
> $$

#### UAS 2021/2022 Estimasi no. 4

Sebanyak 300 dari 500 orang memakai provider X. Tentukan ukuran sampel agar galat taksiran proporsi di bawah 0.03 dengan kepercayaan 95%.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & n = 1.96^2(0.6)(0.4)/0.03^2 = 1024.4 \\
> & \text{Dengan aturan buku, hasilnya dibulatkan ke atas menjadi 1025}
> \end{aligned}
> $$

#### UAS 2021/2022 Estimasi no. 5

Stasiun A: $n = 15$, $s = 0.7$. Stasiun B: $n = 12$, $s = 0.2$. Tentukan selang kepercayaan 98% bagi $\sigma_1/\sigma_2$.

> [!example]- Jawaban
> $$
> \begin{aligned}
> & \text{Rasio variansi: }0.49/0.04 = 12.25 \\
> & 12.25/4.30 = 2.849\text{ dan }12.25(3.87) = 47.41\text{ adalah selang variansi} \\
> & \text{Yang ditanya simpangan baku, sehingga kedua batas diakarkan} \\
> & \text{Selang: 1.69 sampai 6.89} \\
> & \text{Peringatan: selang 2.85 sampai 47.41 adalah selang variansi, bukan simpangan baku}
> \end{aligned}
> $$
