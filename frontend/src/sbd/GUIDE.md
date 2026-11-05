# Panduan Catatan Sistem Basis Data

## Identitas mata kuliah

| Field | Nilai |
| --- | --- |
| Kode | IF3140 |
| Nama | Sistem Basis Data |
| Pengajar | Not provided |
| Institusi | Not provided |
| Semester/periode | Not provided |
| Bobot SKS | Not provided |

## Ringkasan

Catatan UTS ini menghubungkan struktur DBMS, storage dan indeks, performance tuning, query processing/optimization, transaksi, dan lock-based concurrency control. Urutannya mengikuti enam material `M1`–`M6` dari sumber HTML dan menekankan alasan desain serta penelusuran query, indeks, schedule, dan lock.

## Sumber utama

- [HTML asli: halaman utama](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#home)
- Path lokal: `/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html`
- Daftar lengkap sumber turunan: [SOURCES.md](SOURCES.md)

## Outline

1. [Introduction to Database System](01-pengantar.md): DBMS, storage manager, query processor, transaction management, arsitektur aplikasi, pengguna dan DBA. Sumber: [`#M1`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#M1).
2. [Storage and File Structure; Indexing](02-storage-indeks.md): media dan page, organisasi record/file, catalog, klasifikasi indeks, B+-tree, hash, bitmap, dan SQL index. Sumber: [`#M2`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#M2).
3. [Database Performance Tuning](03-performance-tuning.md): workload, level tuning, hardware/RAID, benchmark, splitting, denormalisasi, materialized view, indeks, dan transaksi. Sumber: [`#M3`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#M3).
4. [Query Processing, Optimization, dan SQL Tuning](04-query-sql.md): selection/sort/join, materialization/pipelining, equivalence, statistics, join order, decorrelation, sargability, SQL, dan `EXPLAIN`. Sumber: [`#M4`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#M4).
5. [Transaction](05-transaksi.md): ACID, state, schedule, conflict/view serializability, recoverability, cascadeless, isolation phenomena, dan SQL transaction. Sumber: [`#M5`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#M5).
6. [Concurrency Control: Lock-Based Protocol](06-concurrency.md): S/X lock, 2PL, conversion, automatic acquisition, deadlock, prevention, lock manager, tree protocol, multiple granularity, intention lock, dan escalation. Sumber: [`#M6`](/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/index.html#M6).

## Knowledge graph

```mermaid
graph LR
  DBMS[DBMS] --> Storage[Storage and Indexing]
  Storage --> Tuning[Performance Tuning]
  Storage --> Query[Query Processing and Optimization]
  Tuning --> Query
  DBMS --> Transaction[Transactions]
  Transaction --> Locking[Lock-based Concurrency Control]
  Query --> Transaction
```
