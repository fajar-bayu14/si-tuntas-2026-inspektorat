# Proposal

## Why

Pengguna Objek Pemeriksaan (auditee) sudah bisa login, tetapi langsung mendarat di dashboard bergaya admin dengan angka statis, menu Daftar LHP yang membalas `403`, dan tanpa cara mengisi tindak lanjut. Backend sebenarnya sudah menyediakan seluruh alur auditee lewat `GET /rekomendasi` dan endpoint tulis `/tindak-lanjut`. SI-Tuntas perlu portal auditee yang memakai kontrak API itu dan menyembunyikan menu yang bukan haknya.

## What Changes

- Dashboard `/dashboard` menampilkan konten berbeda berdasarkan peran: dashboard ringkasan untuk Auditee, dashboard lama tetap untuk Anev/Administrator.
- Shell dashboard sadar peran: `me()` diambil sekali lewat provider, lalu sidebar, header, dan footer memakai nama/peran asli.
- Menu disesuaikan:
  - Auditee: Dashboard, Rekomendasi, Tindak Lanjut, Profil Saya.
  - Anev/Admin: Dashboard, Daftar LHP, Tindak Lanjut, Profil Saya.
  - Menu mati `Verifikasi`, `Laporan`, dan `Pengaturan` dihapus.
- Halaman baru `/rekomendasi` menampilkan seluruh rekomendasi objek auditee, dikelompokkan per LHP, beserta status tindak lanjut.
- Form tindak lanjut (sheet) untuk membuat, mengubah, menghapus, dan mengirim ulang tindak lanjut sesuai aturan status backend.
- Halaman `/tindak-lanjut` mendapat kolom aksi Ubah/Hapus/Kirim Ulang sesuai status.
- Menambah tipe dan fungsi API: `getRekomendasiList`, `getAllRekomendasi`, `getTindakLanjutDetail`, `createTindakLanjut`, `updateTindakLanjut`, `deleteTindakLanjut`, `kirimUlangTindakLanjut`.

Di luar lingkup: mengubah dashboard admin menjadi data nyata, halaman Verifikasi Anev, unggah bukti file (tidak ada kontrak di `endpoint.md`), dan menampilkan nama objek pengawasan (tidak tersedia dari `/me` maupun `/rekomendasi`).

## Capabilities

### New Capabilities

- `portal-auditee`: dashboard ringkasan auditee, navigasi berdasarkan peran, dan daftar rekomendasi objek pemeriksaan.

### Modified Capabilities

- `tindak-lanjut`: menambah alur tulis auditee (buat, ubah, hapus, kirim ulang) selain daftar baca-saja yang sudah ada.

## Impact

- **Kode baru**: `src/components/user-provider.tsx`, `src/components/dashboard/dashboard-auditee.tsx`, `src/components/dashboard/stat-card.tsx`, `src/app/(app)/rekomendasi/page.tsx`, `src/components/rekomendasi/daftar-rekomendasi.tsx`, `src/components/rekomendasi/form-tindak-lanjut.tsx`, `src/components/ui/textarea.tsx`.
- **Kode diubah**: `src/lib/api.ts`, `src/lib/api.test.ts`, `src/lib/utils.ts`, `src/app/(app)/layout.tsx`, `src/app/(app)/dashboard/page.tsx`, `src/components/dashboard/app-sidebar.tsx`, `src/components/dashboard/site-header.tsx`, `src/components/tindak-lanjut/daftar-tindak-lanjut.tsx`.
- **API**: `GET /me`, `GET /rekomendasi`, `GET /tindak-lanjut`, `GET /tindak-lanjut/{id}`, `POST /tindak-lanjut`, `PUT /tindak-lanjut/{id}`, `DELETE /tindak-lanjut/{id}`, `POST /tindak-lanjut/{id}/kirim-ulang`.
- **Ketergantungan**: tidak ada pustaka baru.
