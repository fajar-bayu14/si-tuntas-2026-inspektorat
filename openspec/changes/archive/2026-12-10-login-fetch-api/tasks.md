# Tasks

## 1. API Client dan Tipe

- [x] 1.1 Buat `src/lib/api.ts` berisi helper `request()` (base URL dari env, header JSON, parsing respons, lempar `ApiError` untuk non-2xx dan `NetworkError` untuk kegagalan fetch), tipe `User`/`LoginResponse`, dan fungsi `login()`; verifikasi `npx tsc --noEmit` bersih
- [x] 1.2 Tambahkan konfigurasi `NEXT_PUBLIC_API_URL` (`.env.local` dan `.env.example`, default `http://localhost:8000/api`); verifikasi base URL tidak di-hardcode di kode

## 2. Form Login

- [x] 2.1 Ubah `LoginForm` menjadi client component (`"use client"`) dengan state `loading`/`error` dan `onSubmit` yang memanggil `api.login()` dari nilai form; verifikasi `npm run build` hijau
- [x] 2.2 Petakan status error ke pesan Indonesia (`401` kredensial, `403` akun nonaktif/peran, jaringan) dan tampilkan inline; verifikasi lewat unit test pemetaan error
- [x] 2.3 Simpan token di `localStorage` setelah login sukses dan navigasi ke halaman tujuan; verifikasi token tersimpan dan halaman berpindah

## 3. Test

- [x] 3.1 Tambah Vitest beserta unit test untuk error handling `api.ts` (401, 403, dan kegagalan jaringan via mock `fetch`); verifikasi `npm test` hijau

## 4. Verifikasi Integrasi

- [x] 4.1 Jalankan `npm run lint`, `npm run build`, dan `npm test`; verifikasi semua hijau
