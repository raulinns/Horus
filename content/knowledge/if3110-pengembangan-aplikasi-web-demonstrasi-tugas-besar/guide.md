---
title: Panduan IF3110
---

## Identitas mata kuliah

| Atribut | Keterangan |
| --- | --- |
| Kode | IF3110 |
| Mata kuliah | Pengembangan Aplikasi Web |
| Beban | 3 SKS |
| Semester | 5, 2026/2027 |
| Dosen | Dr. techn. Muhammad Zuhri Catur Candra, S.T., M.T.; Muhamad Koyimatu, S.Si., M.Si., M.Sc., Ph.D. |

## Ringkasan

Catatan ini mengidentifikasi konsep pengembangan aplikasi web yang dituntut Milestone 2 tugas besar IF3110 dan menunjukkan letak implementasinya pada aplikasi Tocatdz. Tocatdz adalah modular monolith berbahasa Go dengan server API, worker, dan frontend SPA React dalam satu binary. Tiga gagasan mengikat desainnya: negara disimpan di database, keberhasilan tidak sama dengan kebenaran, dan kegagalan harus dapat dibuktikan. Setelah membaca catatan ini, pembaca dapat menjelaskan setiap konsep beserta bukti kodenya saat demo.

## Outline

1. Approval: four-eyes approval oleh leader setiap group.
2. Database dan Integritas Data: migration sebagai fitur domain, transaksi, invariant, connection pool, validasi SQL, dan hak akses minimum.
3. Asinkron dan Konkurensi: job queue, SKIP LOCKED, lease, advisory lock, idempotency, retry, rekonsiliasi, batch, saga, shutdown, dan primitif Go.
4. API dan Arsitektur Backend: REST dan OpenAPI, middleware, optimistic concurrency, dan pagination.
5. Frontend: SPA dan SSR, routing, state server, klien API, desain responsif, code splitting, dan cache HTTP.
6. Observability: structured logging, tracing, metrik, dashboard, ID korelasi, dan penyamaran data.
7. Pengujian dan Pengiriman: unit dan integration test, test double, E2E, k6, CodeQL, kontainer, dan CI.

## Knowledge graph

Belum tersedia.

## Prioritas

Belum diberikan.
