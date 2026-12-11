# Proposal

## Why

Backend `e-audit-2026` kini membuka akses endpoint `GET /pelaporan-penugasan` dan `GET /pelaporan-penugasan/{id}` untuk semua role (Auditee atas objeknya, Anev, Administrator) serta menambahkan metadata `dokumen` dan endpoint stream/unduh PDF LHP resmi. Di frontend SI-Tuntas, halaman `/lhp/[id]` belum menampilkan dokumen PDF resmi tersebut, sedangkan Auditee masih memakai halaman `/rekomendasi` terpisah sehingga tidak memiliki akses langsung ke dokumen LHP resmi pada alur detail LHP.

## What Changes

- Menambahkan tipe `DokumenLhp` pada `PelaporanLhpDetailResponse` serta helper `fetchDokumenLhpBlob` (untuk stream pratinjau dan unduh PDF dengan header `Authorization: Bearer` dan `Accept: application/pdf`) di `src/lib/api.ts`.
- Menambahkan bagian "Dokumen Resmi LHP" (nama berkas, versi, tanggal surat, status bertanda tangan `is_signed`, dialog pratinjau PDF via `<iframe>` blob URL, serta tombol unduh PDF) di halaman detail `/lhp/[id]` (`DetailLhp`) untuk semua role.
- Menyatukan alur LHP untuk role Auditee ke `/lhp` dan `/lhp/[id]` (Pola 2):
  - Mengganti menu sidebar Auditee dari "Rekomendasi" (`/rekomendasi`) menjadi "Daftar LHP" (`/lhp`).
  - Menambahkan tombol aksi tindak lanjut ("Isi" / "Perbaiki") di `DetailLhp` khusus untuk role Auditee menggunakan `FormTindakLanjut` yang sudah ada.
  - Mengarahkan rute `/rekomendasi` ke `/lhp` agar tautan lama tetap berfungsi.
  - Menyesuaikan pesan error `403` di `DaftarLhp` agar tidak lagi menyebut halaman hanya untuk Anev dan Administrator.

## Capabilities

### New Capabilities

### Modified Capabilities
- `pelaporan-lhp`: Memperbarui cakupan akses agar mencakup Auditee (untuk LHP objeknya), menambahkan tampilan/pratinjau/unduh dokumen PDF resmi LHP di `/lhp/[id]`, serta menyediakan aksi pengisian/perbaikan tindak lanjut bagi Auditee di halaman detail tersebut.

## Impact

- `src/lib/api.ts` & `src/lib/api.test.ts`
- `src/components/lhp/detail-lhp.tsx` & `src/components/lhp/daftar-lhp.tsx`
- `src/components/dashboard/app-sidebar.tsx`
- `src/app/(app)/rekomendasi/page.tsx`
- `openspec/specs/pelaporan-lhp/spec.md` (melalui delta spec)
