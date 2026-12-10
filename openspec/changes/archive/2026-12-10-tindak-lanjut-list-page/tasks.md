# Tasks

## 1. API client

- [x] 1.1 Tambah tipe `TindakLanjut` (+ relasi `rekomendasi`/`temuan`/`objek_pengawasan`) dan `getTindakLanjutList()` di `src/lib/api.ts` lewat `request()`; verifikasi `npx tsc --noEmit` lolos.

## 2. Halaman daftar

- [x] 2.1 Buat komponen `src/components/tindak-lanjut/daftar-tindak-lanjut.tsx` dengan state loading/error/kosong, tabel shadcn, dan pemetaan status + format tanggal; verifikasi tampil benar dengan data mock di dev.
- [x] 2.2 Tambah animasi `Reveal` (Motion) dan GSAP stagger baris tabel dengan guard `prefers-reduced-motion`; verifikasi animasi jalan dan mati saat reduced-motion aktif.
- [x] 2.3 Buat `src/app/(app)/tindak-lanjut/page.tsx` yang merender komponen daftar; verifikasi `/tindak-lanjut` dapat dibuka di shell dashboard.

## 3. Navigasi

- [x] 3.1 Ubah menu sidebar "Tindak Lanjut" ke `/tindak-lanjut` dan tambah judul breadcrumb `/tindak-lanjut`; verifikasi klik menu membuka halaman dan breadcrumb benar.

## 4. Verifikasi akhir

- [x] 4.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm test`; verifikasi semuanya hijau.
