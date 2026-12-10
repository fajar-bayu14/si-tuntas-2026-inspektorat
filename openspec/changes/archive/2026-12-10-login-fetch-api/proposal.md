# Proposal

## Why

Halaman login SI-Tuntas saat ini masih template statis tanpa handler submit, sedangkan backend API login (Sanctum, `POST /api/login`) sudah tersedia di sistem e-audit-2026. Fitur login perlu diaktifkan dengan menghubungkan form login ke API tersebut secara rapi dan sesuai best-practice, bukan `fetch` mentah yang tersebar di komponen.

## What Changes

- Menambah **modul API client** bertipe yang menjadi satu-satunya pintu akses ke backend (base URL terpusat, error handling konsisten).
- Mengubah `LoginForm` menjadi komponen interaktif yang mengirim `login` + `password` ke `POST /api/login`.
- Menyimpan **token** hasil login untuk mempertahankan sesi.
- Menampilkan **pesan error** yang jelas untuk kredensial salah (`401`), akun nonaktif/peran tidak diizinkan (`403`), dan kegagalan jaringan.
- Menambahkan konfigurasi **base URL API** via environment variable.

## Capabilities

### New Capabilities

- `authentication`: autentikasi pengguna frontend terhadap API backend (login, penyimpanan sesi, dan penanganan error).

### Modified Capabilities

<!-- Tidak ada capability yang diubah pada tahap ini. -->

## Impact

- **Kode baru**: `src/lib/api.ts` (API client + types), perubahan `src/components/login-form.tsx` (client component + submit handler).
- **Konfigurasi**: `NEXT_PUBLIC_API_URL` (environment variable, tanpa hardcode URL).
- **Penyimpanan**: token di `localStorage` (tahap awal; cookie httpOnly dicatat sebagai hardening berikutnya).
- **Backend**: tidak berubah — mengandalkan endpoint `/api/login` yang sudah ada.
