# LAGAKAMI V2.0 — Phase 03

## Task 01 — Tournament Edit Bug

- Status: DONE
- Root cause: nilai tanggal Prisma pada jalur edit dapat terserialisasi sebagai string, tetapi halaman memanggil `toISOString()` langsung. Form juga mengubah tanggal kalender melalui UTC, sehingga tanggal dapat bergeser menurut zona waktu.
- Solusi: normalkan nilai tanggal bertipe Date/string menjadi tanggal kalender lokal; simpan tanggal kalender sebagai tengah malam UTC. Pertahankan nilai ISO lama.
- File: edit page, TournamentForm, tournament.service, helper tanggal dan regression test.
- Pengujian: 3/3 regression test lulus lewat `node --import tsx --test src/lib/calendar-date.test.ts`.
- Risiko/tersisa: end-to-end simpan/muat ulang melalui browser belum dijalankan.

## Task 02 — Publication Status

- Status: IN PROGRESS
- Root cause: audit menunjukkan acara DRAFT muncul pada daftar publik. Daftar, slug langsung, dan aksi registrasi perlu perlindungan konsisten.
- Solusi: menunggu pemeriksaan titik akses yang relevan dan uji regresi.
- File: belum ditentukan.
- Pengujian: belum dijalankan.
- Risiko/tersisa: tegaskan aturan publikasi sebelum perubahan perilaku.

## Task 03 — Public Registration UX

- Status: BLOCKED
- Root cause: audit menemukan pengulangan pesan berhasil dan instruksi biaya/tindak lanjut kurang jelas.
- Solusi: belum dikerjakan.
- File: belum ditentukan.
- Pengujian: belum dijalankan.
- Risiko/tersisa: belum ada.

## Task 04 — Mobile Quick Wins

- Status: BLOCKED
- Root cause: audit menemukan overflow pemilih/tab keuangan dan akses konten publik yang lambat.
- Solusi: belum dikerjakan.
- File: belum ditentukan.
- Pengujian/bukti visual: belum tersedia setelah perubahan.
