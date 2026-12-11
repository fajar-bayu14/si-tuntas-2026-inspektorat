# Proposal

## Why

Backend sudah menyediakan `GET /tindak-lanjut/{id}` (bukti + riwayat) dan `POST /tindak-lanjut/{id}/verifikasi` untuk Anev dan Administrator, tetapi SI-Tuntas belum punya halaman yang menampilkan bukti unggahan auditee maupun aksi terima/tolak. Tanpa itu, tindak lanjut berstatus `DIKIRIM` tidak pernah bisa selesai diverifikasi dari aplikasi ini.

## What Changes

- Halaman `/tindak-lanjut` mendapat tampilan detail tindak lanjut (sheet) untuk peran Anev/Administrator: uraian, status, daftar bukti dengan unduh, alasan penolakan, dan riwayat verifikasi dari `riwayat[]`.
- Aksi verifikasi untuk status `DIKIRIM`: Terima, atau Tolak dengan alasan wajib (maksimal 5000 karakter), dikirim ke `POST /tindak-lanjut/{id}/verifikasi`.
- Setelah verifikasi berhasil, daftar dan detail dimuat ulang sehingga status serta riwayat terbaru tampil.
- Endpoint dan UI dipakai bersama oleh Administrator dan Anev; keduanya sudah diizinkan backend.
- Pemetaan error: `403` peran tidak sesuai, `409` status bukan `DIKIRIM`, `422` validasi alasan.

Di luar lingkup: perubahan backend, notifikasi, dan halaman verifikasi terpisah di luar `/tindak-lanjut`.

## Capabilities

### New Capabilities

- (tidak ada)

### Modified Capabilities

- `tindak-lanjut`: menambah alur verifikasi oleh Anev/Administrator dan tampilan riwayat verifikasi.

## Impact

- **Kode diubah**: `src/components/tindak-lanjut/daftar-tindak-lanjut.tsx`, `src/lib/api.ts` (fungsi `verifikasiTindakLanjut`, tipe `RiwayatTindakLanjut`), `src/lib/api.test.ts`.
- **Kode baru**: `src/components/tindak-lanjut/detail-tindak-lanjut.tsx` (sheet detail + form verifikasi).
- **Ketergantungan**: memakai helper unduh bukti dan tipe `Bukti` dari change `bukti-tindak-lanjut`.
- **API**: `GET /tindak-lanjut/{id}`, `POST /tindak-lanjut/{id}/verifikasi`, `GET /tindak-lanjut/{id}/bukti/{bukti}`.
