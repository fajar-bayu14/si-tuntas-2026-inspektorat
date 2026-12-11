# Proposal

## Why

Backend `e-audit-2026` sekarang menyediakan `GET /nhp` dan `GET /nhp/{id}` beserta pratinjau/unduh NHP, Berita Acara, dan surat tanggapan, serta `POST /nhp/{id}/tanggapan`. SI-Tuntas belum punya halaman NHP sama sekali, sehingga Objek Pemeriksaan tidak bisa membaca NHP resmi maupun mengirim tanggapan dari portal, dan Anev/Administrator tidak bisa menelusuri NHP yang sudah disampaikan.

## What Changes

- Halaman `/nhp` menampilkan daftar NHP terkirim dengan pencarian nomor ST/judul penugasan dan paginasi.
- Halaman `/nhp/[id]` menampilkan informasi penugasan, status NHP, tenggat tanggapan, dokumen NHP resmi, dan Berita Acara bila ada.
- Pratinjau dan unduh PDF memakai fetch ber-Bearer dengan object URL, bukan `iframe src` langsung.
- Auditee dapat mengirim satu surat tanggapan PDF (maksimal 20MB) beserta catatan opsional saat `can_kirim_tanggapan` bernilai `true`.
- Menu samping mendapat item NHP untuk Auditee, Anev, dan Administrator.
- `src/lib/api.ts` mendapat tipe dan fungsi NHP beserta unit test.

Di luar lingkup: pembuatan, unggah, revisi, review, dan pengiriman NHP ke objek (tetap di e-audit), notifikasi, verifikasi tanggapan, serta perubahan backend.

## Capabilities

### New Capabilities

- `nhp`: daftar dan detail Naskah Hasil Pemeriksaan, pratinjau/unduh dokumen PDF, serta pengiriman tanggapan auditee melalui API portal.

### Modified Capabilities

- (tidak ada)

## Impact

- **Kode baru**: `src/app/(app)/nhp/page.tsx`, `src/app/(app)/nhp/[id]/page.tsx`, `src/components/nhp/daftar-nhp.tsx`, `src/components/nhp/detail-nhp.tsx`.
- **Kode diubah**: `src/lib/api.ts`, `src/lib/api.test.ts`, `src/components/dashboard/app-sidebar.tsx`.
- **API**: `GET /nhp`, `GET /nhp/{id}`, `POST /nhp/{id}/tanggapan`, `GET /nhp/{id}/dokumen/*`, `GET /nhp/{id}/berita-acara/*`, `GET /nhp/{id}/tanggapan/*`.
- **Ketergantungan**: tidak ada pustaka baru.
