# Proposal

## Why

Menu "Temuan" dan "Rekomendasi" di sidebar masih mengarah ke `#` dan dashboard memakai data statis. Backend e-audit-2026 sudah menyediakan `GET /pelaporan-penugasan` (daftar LHP terbit + jumlah temuan/rekomendasi) dan `GET /pelaporan-penugasan/{id}` (temuan beserta rekomendasinya). Anev/Admin butuh satu pintu "Daftar LHP" untuk memilih LHP lalu menelusuri temuan dan rekomendasinya tanpa membuka dua menu terpisah.

## What Changes

- Menghapus menu **Temuan** dan **Rekomendasi** dari sidebar.
- Menambah menu **Daftar LHP** ke `/lhp`.
- Halaman `/lhp`: daftar LHP terbit dengan pencarian (`search`), pagination (`page`, `per_page`), ringkasan jumlah temuan/rekomendasi, dan tautan detail.
- Halaman `/lhp/[id]`: detail satu LHP berisi info LHP, daftar temuan, dan rekomendasi di dalam tiap temuan.
- Menambah tipe + fungsi API `getPelaporanLhpList()` dan `getPelaporanLhpDetail()` di `src/lib/api.ts` lewat `request()`.
- State loading/empty/error konsisten (`401` → masuk kembali, `403` → tanpa akses, `404` → LHP tidak ditemukan).
- Animasi mengikuti aturan proyek: `Reveal` untuk section dan GSAP stagger untuk baris/kartu; Lenis dari layout `(app)`.

Di luar lingkup: tulis/ubah temuan dan rekomendasi (tidak ada endpoint tulis), serta menu `GET /rekomendasi` khusus auditee.

## Capabilities

### New Capabilities

- `pelaporan-lhp`: menampilkan daftar LHP terbit dan detail temuan/rekomendasi per LHP dari API.

### Modified Capabilities

<!-- Tidak ada capability yang diubah. -->

## Impact

- **Kode baru**: `src/app/(app)/lhp/page.tsx`, `src/app/(app)/lhp/[id]/page.tsx`, `src/components/lhp/daftar-lhp.tsx`, `src/components/lhp/detail-lhp.tsx`.
- **Kode diubah**: `src/lib/api.ts`, `src/lib/api.test.ts`, `src/components/dashboard/app-sidebar.tsx`, `src/components/dashboard/site-header.tsx`.
- **API**: `GET /pelaporan-penugasan`, `GET /pelaporan-penugasan/{id}` (hanya Anev/Administrator/Super Admin; Auditee `403`).
