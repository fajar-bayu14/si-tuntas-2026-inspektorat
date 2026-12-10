# Proposal

## Why

Dashboard SI-Tuntas masih menampilkan data statis. Backend e-audit-2026 sudah menyediakan `GET /tindak-lanjut` (daftar terbaru lebih dulu, otomatis terfilter per objek pengawasan untuk auditee), tetapi belum ada halaman yang menampilkannya. Objek Pemeriksaan dan Anev butuh satu halaman untuk melihat data tindak lanjut nyata tanpa harus menebak kontrak API.

## What Changes

- Menambah halaman **`/tindak-lanjut`** (read-only) di bawah shell `(app)` yang memanggil `GET /tindak-lanjut` lewat `src/lib/api.ts`.
- Menampilkan daftar tindak lanjut dalam tabel: judul temuan, uraian rekomendasi, objek pengawasan, status, tenggat, dan tanggal dibuat.
- Menambahkan state **loading** (skeleton), **error** (dengan aksi masuk kembali saat `401`), dan **kosong**.
- Menambahkan tipe data tindak lanjut + fungsi `getTindakLanjutList()` di `src/lib/api.ts` (memakai `request()` yang sudah mengirim `Authorization` dan `Accept: application/json`).
- Menghubungkan menu sidebar "Tindak Lanjut" ke `/tindak-lanjut` dan menambah judul breadcrumb.
- Mengikuti aturan animasi: `Reveal` (Motion) untuk entrance dan GSAP stagger untuk baris tabel; Lenis sudah aktif dari layout `(app)`.

Di luar lingkup (tidak dikerjakan pada change ini): create/update/delete tindak lanjut, verifikasi, kirim ulang, upload bukti, dan halaman detail. Endpoint tersebut sudah ada di `endpoint.md` tetapi belum diminta.

## Capabilities

### New Capabilities

- `tindak-lanjut`: menampilkan daftar tindak lanjut dari API, termasuk penanganan status, error autentikasi, dan data kosong.

### Modified Capabilities

<!-- Tidak ada capability yang diubah. -->

## Impact

- **Kode baru**: `src/app/(app)/tindak-lanjut/page.tsx`, `src/components/tindak-lanjut/daftar-tindak-lanjut.tsx`.
- **Kode diubah**: `src/lib/api.ts` (types + `getTindakLanjutList()`), `src/components/dashboard/app-sidebar.tsx`, `src/components/dashboard/site-header.tsx`.
- **API**: `GET /api/tindak-lanjut` (sudah tersedia di backend; SI-Tuntas hanya membaca).
- **Dependensi**: tidak ada dependensi baru — memakai `lenis`, `motion`, `gsap`, dan komponen shadcn yang sudah terpasang.
- **Data**: auditee melihat data milik objek pengawasannya saja; Anev/Admin/Super Admin melihat semua. Filtering dilakukan backend.
