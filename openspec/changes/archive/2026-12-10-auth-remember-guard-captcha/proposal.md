# Proposal

## Why

Setelah login, SI-Tuntas tidak memeriksa token saat membuka halaman: `/dashboard` dapat diakses langsung tanpa autentikasi. Checkbox "Remember me" juga sudah ada tetapi tidak pernah dibaca, sehingga token selalu disimpan permanen di `localStorage`. Sementara itu backend e-audit-2026 akan mewajibkan captcha pada `POST /api/login`, dan form login SI-Tuntas belum mendukung kontrak baru tersebut.

## What Changes

- Menambah guard client-side di root layout yang melindungi semua halaman kecuali `/login`.
- Mengaktifkan "Remember me": dicentang menyimpan token di `localStorage`, tidak dicentang menyimpan di `sessionStorage`.
- Menambah pengambilan captcha dari `GET /api/captcha` dan menampilkannya pada form login.
- Mengirim `captcha_key` dan jawaban `captcha` bersama kredensial saat login.
- Memuat ulang captcha setelah setiap login gagal dan menampilkan pesan error untuk captcha yang salah atau kedaluwarsa.
- Memperluas unit test untuk penyimpanan token, aturan redirect, dan payload login.

Di luar scope: logout, masa berlaku token di backend, header `Authorization` untuk endpoint terproteksi (belum ada halaman yang mengambil data), captcha audio, dan migrasi token ke cookie httpOnly.

## Capabilities

### New Capabilities

- `authentication`: perilaku autentikasi frontend SI-Tuntas, melanjutkan capability `authentication` dari change `login-fetch-api` dengan tambahan guard halaman, pilihan ingat saya, dan verifikasi captcha saat login.

### Modified Capabilities

<!-- Tidak ada capability durable yang sudah ada di openspec/specs/. -->

## Impact

- **Kode**: `src/app/layout.tsx`, `src/components/login-form.tsx`, `src/components/auth-guard.tsx` (baru), `src/lib/api.ts`, `src/lib/auth.ts`.
- **Kontrak API**: login membutuhkan `GET /api/captcha` dan field `captcha_key` + `captcha`; bergantung pada change `api-login-captcha` di e-audit-2026.
- **Test**: `src/lib/auth.test.ts` (baru), `src/lib/api.test.ts` (diperluas).
- **Tidak terdampak**: backend SI-Tuntas (tidak ada), konfigurasi Vite, dependensi baru.
