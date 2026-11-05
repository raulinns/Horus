# Sumber proyek Quatro

## PRD

- [Quatro: Knowledge Management System — PRD](https://docs.google.com/document/d/1VfSgp_yPn3dtzL5Jkswjk1pqTU-w52u3yQ957UtHtD0/edit?tab=t.lk9365gnacmv)
- Dokumen berstatus draft; gunakan dokumen sumber untuk persyaratan dan keputusan terkini.

## ERD logical awal

ERD logical yang diberikan pemilik proyek menjadi masukan desain, bukan skema fisik yang sudah dikunci. Capture dan Resource dimodelkan sebagai satu aggregate `LibraryItem`; external event terpisah dari Task dan Calendar Projection.

- Project mengelompokkan Task; Task dapat memiliki parent dan aturan perulangan.
- Calendar Account memiliki External Event, Calendar Projection, dan sync cursor. Projection menghubungkan Task dengan kalender target.
- Meeting dapat dikaitkan dengan Project dan Task, memiliki revisi catatan, serta menghasilkan Action Item yang dapat dikonversi menjadi Task.
- Knowledge Source mengindeks Knowledge Note. Library Item mempertahankan Source Reference; Attachment dapat ditautkan ke Task, Meeting, Knowledge Note, atau Library Item.
- AI Processing Job menargetkan satu revisi meeting note, knowledge note, atau library item dan menghasilkan AI Processing Result. Integration Operation menggunakan Outbox Message untuk dispatch.

### Invarian yang diusulkan

1. Hanya satu Project aktif boleh memiliki `is_general = true`; setiap Task wajib memiliki Project.
2. Subtask harus memiliki Project yang sama dengan parent dan hierarkinya tidak boleh membentuk cycle.
3. Waktu akhir harus setelah waktu mulai pada jadwal Task, Meeting, dan External Event.
4. Satu occurrence Task hanya boleh memiliki satu Calendar Projection aktif per kalender target.
5. External Event read-only terhadap domain PKMS; cancellation hanya mengubah status event lokal.
6. Satu Action Item dikonversi menjadi paling banyak satu Task; penerimaan hasil AI tidak memperbarui atau menghapus raw Meeting Note revision.
7. Library Item berpindah dari `INBOX` ke `CLASSIFIED` tanpa disalin menjadi row Resource baru dan mempertahankan setidaknya satu Source Reference.
8. Tepat satu target FK terisi pada setiap AttachmentLink dan AIProcessingJob.
9. Hasil AI tidak boleh mengubah data domain sebelum schema validation dan review pengguna berhasil.
10. Kombinasi scope integrasi dan `idempotency_key` unik; mutable aggregate menggunakan `version` untuk mencegah silent overwrite.

### Lifecycle awal

- Library Item: `INBOX` → `CLASSIFIED` → `ARCHIVED`, dengan sumber tetap dipertahankan.
- AI Processing Job: `PENDING` → `RUNNING` → `VALIDATING` → `AWAITING_REVIEW` → `ACCEPTED`, dengan kemungkinan gagal, retry, ditolak, atau dibatalkan.
- Calendar Projection: `PENDING` → `SYNCING` → `SYNCED`, dengan kemungkinan gagal, retry, konflik, atau dibatalkan.

Daftar enum, index, delete policy, PostgreSQL constraint, pemisahan `jsonb`, dan rincian diagram lengkap masih perlu diputuskan; ringkasan ini tidak menggantikan diagram logical asli dari pemilik proyek.
