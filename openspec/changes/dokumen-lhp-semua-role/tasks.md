# Tasks

## 1. API Client & Unit Test

- [x] 1.1 Tambahkan tipe `DokumenLhp` dan properti `dokumen?: DokumenLhp | null` pada `PelaporanLhpDetailResponse` di `src/lib/api.ts`
- [x] 1.2 Tambahkan helper `fetchDokumenLhpBlob(url: string)` di `src/lib/api.ts` dengan header `Authorization: Bearer` dan `Accept: application/pdf`
- [x] 1.3 Tambahkan unit test di `src/lib/api.test.ts` untuk `fetchDokumenLhpBlob` (sukses blob, header `Accept: application/pdf`, dan error API/jaringan)

## 2. Penyatuan Navigasi & Rute Auditee

- [x] 2.1 Ubah item menu Auditee di `src/components/dashboard/app-sidebar.tsx` dari `/rekomendasi` ("Rekomendasi") menjadi `/lhp` ("Daftar LHP")
- [x] 2.2 Perbarui `src/app/(app)/rekomendasi/page.tsx` agar melakukan `redirect("/lhp")`
- [x] 2.3 Sesuaikan pesan error `403` pada `src/components/lhp/daftar-lhp.tsx` agar akurat untuk semua role

## 3. Detail LHP: Dokumen PDF & Aksi Auditee

- [x] 3.1 Tambahkan kartu "Dokumen Resmi LHP" (metadata + tombol Pratinjau PDF & Unduh PDF) dan dialog pratinjau `<iframe>` blob URL dengan `URL.revokeObjectURL` di `src/components/lhp/detail-lhp.tsx`
- [x] 3.2 Tambahkan tombol aksi `Isi` / `Perbaiki` tindak lanjut di `src/components/lhp/detail-lhp.tsx` khusus untuk role Auditee menggunakan `FormTindakLanjut` dan refresh data setelah simpan

## 4. Verifikasi

- [x] 4.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm run build`, dan `npm test` dan pastikan semuanya lulus
