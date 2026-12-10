# Tasks

## 1. API client

- [x] 1.1 Tambah tipe `PelaporanLhp`, `PelaporanLhpDetail`, `TemuanLhp`, `RekomendasiLhp`, `Paginated<T>` dan fungsi `getPelaporanLhpList()` / `getPelaporanLhpDetail()` di `src/lib/api.ts`; verifikasi unit test baru di `src/lib/api.test.ts` hijau.

## 2. Halaman daftar LHP

- [x] 2.1 Buat `src/components/lhp/daftar-lhp.tsx`: pencarian, tabel ringkasan, pagination, state loading/empty/error, `Reveal` + GSAP stagger; verifikasi `npx tsc --noEmit`.
- [x] 2.2 Buat `src/app/(app)/lhp/page.tsx` dengan metadata; verifikasi `/lhp` ter-generate di `npm run build`.

## 3. Halaman detail LHP

- [x] 3.1 Buat `src/components/lhp/detail-lhp.tsx`: info LHP, temuan + rekomendasi, kembali ke daftar, state loading/error (`401`/`403`/`404`); verifikasi `npx tsc --noEmit`.
- [x] 3.2 Buat `src/app/(app)/lhp/[id]/page.tsx`; verifikasi `/lhp/[id]` ter-generate di `npm run build`.

## 4. Navigasi

- [x] 4.1 Sidebar: hapus menu Temuan dan Rekomendasi, tambah "Daftar LHP" → `/lhp`; tambah judul breadcrumb `/lhp` dan detail LHP; verifikasi build hijau.

## 5. Verifikasi akhir

- [x] 5.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm test`; verifikasi semuanya hijau.
