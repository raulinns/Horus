---
title: Markdown Extended Syntax Test
aliases: [Markdown Test, Syntax Showcase]
tags: [test/markdown, test/callout]
cssclasses: [markdown-syntax-test]
status: active
created: 2026-09-26
checkbox: true
number: 42
---

# Markdown Extended Syntax Test

Catatan ini menguji syntax Markdown standar, GitHub Flavored Markdown, ekstensi Obsidian, dan callout Primary v1.4.0 yang diadaptasi untuk vault ini.

## Heading

# Heading 1
## Heading 2
### Heading 3
#### Heading 4
##### Heading 5
###### Heading 6

## Paragraph dan line break

Ini paragraf pertama. Paragraf berikutnya dipisahkan oleh satu baris kosong.

Ini paragraf kedua dengan hard line break di akhir baris ini.  
Kalimat ini harus muncul pada baris baru tanpa menjadi paragraf baru.

---

## Format teks

Teks biasa, **bold**, *italic*, ***bold italic***, ~~strikethrough~~, ==highlight==, `inline code`, H~2~O, dan X^2^.

Kombinasi: **bold dengan *italic* dan ==highlight== di dalamnya**.

Karakter yang di-escape: \*bukan italic\*, \# bukan heading, dan \[bukan link\].

Entity HTML: &copy; &mdash; &rarr; &nbsp; selesai.

## Link

- External link: [Obsidian](https://obsidian.md)
- Autolink: <https://obsidian.md>
- Email: <mailto:example@example.com>
- Internal link: [[Dashboard]]
- Internal link dengan alias: [[Dashboard|Buka Dashboard]]
- Link ke heading: [[Dashboard#Permanent Link]]
- Link ke heading dalam catatan ini: [[#Callout Primary kustom]]
- Link ke block: [[#^syntax-block]]

Paragraf ini memiliki block ID untuk pengujian referensi blok. ^syntax-block

## Embed

### Embed gambar lokal

![[folder-projects.png|240]]

### Embed catatan

![[Dashboard#Permanent Link]]

### Embed block

![[#^syntax-block]]

## Blockquote

> Blockquote tingkat pertama.
>
> Paragraf kedua dalam blockquote.
>
>> Blockquote tingkat kedua.
>>
>>> Blockquote tingkat ketiga.

## Daftar

### Unordered list

- Item pertama
- Item kedua
  - Item bersarang
    - Item tingkat ketiga
- Item ketiga

### Ordered list

1. Langkah pertama
2. Langkah kedua
   1. Sub-langkah pertama
   2. Sub-langkah kedua
3. Langkah ketiga

### Mixed list

1. Tahap perencanaan
   - Tentukan tujuan
   - Catat risiko
2. Tahap pelaksanaan
   - Jalankan pekerjaan
   - Verifikasi hasil

## Task list dan alternate checkbox

- [ ] Belum dikerjakan
- [x] Selesai
- [ ] Dibatalkan
- [/] Sedang dikerjakan
- [>] Dijadwalkan ulang
- [?] Pertanyaan
- [!] Penting
- [*] Berbintang
- [<] Dijadwalkan
- ["] Kutipan
- [l] Lokasi
- [b] Bookmark
- [i] Informasi
- [S] Tabungan
- [p] Pro
- [c] Kontra
- [f] Api
- [k] Kunci
- [w] Menang
- [u] Naik
- [d] Turun

## Tabel

| Alignment kiri | Alignment tengah | Alignment kanan | Teks panjang untuk wrapping |
| :--- | :---: | ---: | --- |
| Alpha | Tengah | 100 | Kalimat panjang ini menguji pembungkusan isi sel tanpa clipping atau overflow horizontal. |
| Beta | Tengah | 2.500 | KataSuperPanjangTanpaSpasiUntukMengujiOverflowWrapPadaSelTabel |
| **Bold** | `code` | $42$ | [[Dashboard|Internal link dalam tabel]] |

## Footnote

Kalimat ini menggunakan footnote biasa.[^1] Kalimat ini menggunakan footnote bernama.[^catatan] Obsidian juga mendukung inline footnote.^[Ini adalah footnote inline.]

Oi[^9]

[^9]: Kapan?
[^1]: Isi footnote pertama.
[^catatan]: Footnote bernama dapat berisi **format teks**, `kode`, dan [link](https://obsidian.md).

## Comment

Teks sebelum comment. %%Teks ini seharusnya disembunyikan dalam reading view.%% Teks setelah comment.

%%
Comment multiline:
- tidak tampil dalam reading view
- tetap tersedia dalam source mode
%%

## Code

```javascript
const topics = ["Markdown", "Obsidian", "Callout"];
for (const topic of topics) console.log(topic);
```

```python
def wrap_text(text: str, width: int) -> list[str]:
    return [text[index:index + width] for index in range(0, len(text), width)]

print(wrap_text("obsidian", 3))
```

```json
{
  "name": "Markdown Extended Syntax Test",
  "enabled": true,
  "count": 42
}
```

````markdown
```text
Isi code block bersarang.
```
````

## MathJax

Inline math: $E = mc^2$ dan $\sum_{i=1}^{n} i = \frac{n(n+1)}{2}$.

$$
\int_{a}^{b} f(x)\,dx = F(b) - F(a)
$$

$$
\begin{aligned}
a^2 + b^2 &= c^2 \\
x &= \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
\end{aligned}
$$

## Mermaid

```mermaid
flowchart LR
    A[Source mode] --> B{Syntax valid?}
    B -->|Ya| C[Reading view]
    B -->|Tidak| D[Perbaiki Markdown]
    D --> A
```

```mermaid
sequenceDiagram
    participant U as Pengguna
    participant O as Obsidian
    U->>O: Membuka catatan
    O-->>U: Merender extended Markdown
```

## HTML

<details>
<summary>Elemen details yang dapat dibuka</summary>

Konten HTML dapat memuat **Markdown** ketika dipisahkan oleh baris kosong.

</details>

Tekan <kbd>Ctrl</kbd> + <kbd>P</kbd>. <mark>Highlight HTML</mark>, <ins>inserted text</ins>, dan <del>deleted text</del>.

## Tag

#markdown #obsidian/test #extended-syntax

## Callout standar

> [!note] Note
> Callout catatan umum.

> [!abstract] Abstract
> Ringkasan abstrak.

> [!summary] Summary
> Ringkasan utama.

> [!tldr] TLDR
> Versi sangat singkat.

> [!info] Info
> Informasi netral.

> [!todo] Todo
> Tugas yang perlu dikerjakan.

> [!tip] Tip
> Saran praktis.

> [!hint] Hint
> Petunjuk untuk menemukan jawaban.

> [!important] Important
> Informasi yang perlu diperhatikan.

> [!warning] Warning
> Peringatan risiko.

> [!success] Success
> Hasil yang berhasil.

> [!check] Check
> Pemeriksaan berhasil.

> [!done] Done
> Pekerjaan selesai.

> [!question] Question
> Pertanyaan yang perlu dijawab.

> [!help] Help
> Bantuan yang dibutuhkan.

> [!faq] FAQ
> Pertanyaan yang sering diajukan.

> [!caution] Caution
> Gunakan dengan hati-hati.

> [!attention] Attention
> Memerlukan perhatian segera.

> [!failure] Failure
> Proses gagal.

> [!fail] Fail
> Alias callout failure.

> [!missing] Missing
> Informasi belum tersedia.

> [!danger] Danger
> Risiko tinggi.

> [!error] Error
> Terjadi kesalahan.

> [!bug] Bug
> Perilaku tidak sesuai harapan.

> [!example] Example
> Contoh penggunaan.

> [!quote] Quote
> Kutipan dari sumber.

> [!cite] Cite
> Sitasi atau atribusi.

## Callout Primary kustom

> [!idea] Idea
> Ide baru yang perlu dieksplorasi.

> [!morning] Morning
> Refleksi atau meditasi pagi.

> [!pro] Pro
> Keuntungan dari keputusan ini.

> [!con] Con
> Kerugian atau trade-off dari keputusan ini.

> [!celebrate] Celebrate
> Callout perayaan.

## Callout foldable

> [!info]- Tertutup secara default
> Konten ini muncul setelah judul diklik.

> [!tip]+ Terbuka secara default
> Konten ini terlihat dan tetap dapat dilipat.

## Callout dengan konten kompleks

> [!example] Konten kompleks
> Callout dapat memuat beberapa komponen.
>
> - Item daftar pertama
> - Item daftar kedua
>
> | Kolom | Nilai |
> | --- | ---: |
> | Alpha | 10 |
> | Beta | 20 |
>
> ```text
> Code block di dalam callout.
> ```

## Nested callout

> [!info] Callout luar
> Konten callout luar.
>
>> [!warning] Callout dalam
>> Konten callout bersarang.

## Selesai

Contoh ini adalah file Markdown mandiri, bukan paket learning-workflow.
