# Tasks

## 1. Penyimpanan Token dan Aturan Redirect

- [x] 1.1 Ubah `src/lib/auth.ts`: `setToken(token, remember)` menulis ke `localStorage` atau `sessionStorage`, menghapus token dari storage satunya, `getToken()` memeriksa keduanya, dan `clearToken()` menghapus keduanya; verifikasi unit test dengan storage di-stub
- [x] 1.2 Tambah fungsi murni `getAuthRedirect(pathname, token)` yang mengembalikan `/login`, `/dashboard`, atau `null`; verifikasi unit test untuk empat kombinasi path dan token
- [x] 1.3 Hubungkan checkbox "Remember me" di `src/components/login-form.tsx` ke `setToken(token, remember)`; verifikasi manual: centang bertahan setelah browser ditutup, tidak centang hilang setelah tab ditutup

## 2. Guard Halaman

- [x] 2.1 Buat `src/components/auth-guard.tsx` yang memakai `getAuthRedirect`, `usePathname`, dan `router.replace`, lalu bungkus children di `src/app/layout.tsx`; verifikasi manual: `/dashboard` tanpa token diarahkan ke `/login`, dan `/login` dengan token diarahkan ke `/dashboard`
- [x] 2.2 Pastikan guard tidak merender isi halaman terlindungi selama pengecekan; verifikasi manual: tidak ada kedipan konten dashboard sebelum redirect

## 3. Captcha pada Login

- [x] 3.1 Tambah `getCaptcha()` dan tipe respons `{key, img}` di `src/lib/api.ts`; verifikasi unit test `fetch` di-stub mengembalikan data dan melempar error saat gagal
- [x] 3.2 Perluas payload `login()` dengan `captcha_key` dan `captcha`; verifikasi unit test memastikan body permintaan memuat kedua field
- [x] 3.3 Tampilkan gambar captcha, kolom jawaban, dan tombol muat ulang di `src/components/login-form.tsx`; nonaktifkan submit selama captcha belum tersedia; verifikasi manual di browser
- [x] 3.4 Muat ulang captcha setelah setiap login gagal (`422`, `401`, `403`) dan tampilkan pesan error dari backend; verifikasi unit test pemetaan `422` dan verifikasi manual captcha baru muncul setelah gagal

## 4. Verifikasi Integrasi

- [x] 4.1 Jalankan `npm test` dan pastikan seluruh test hijau
- [x] 4.2 Jalankan `npx tsc --noEmit` dan `npm run build`; pastikan tidak ada error tipe atau build
- [x] 4.3 Verifikasi end-to-end dengan backend captcha aktif: buka login, isi captcha, login berhasil, buka `/dashboard` tanpa token diarahkan ke login, dan coba remember me dengan dan tanpa centang
- [x] 4.4 Perbarui `endpoint.md` dengan `GET /api/captcha` dan field baru pada `POST /api/login`

## Workflow follow-up

- Change ini bergantung pada `api-login-captcha` di e-audit-2026; implementasikan dan deploy backend lebih dulu dengan `CAPTCHA_DISABLE=true`.
- Archive change ini setelah implementasi dan review selesai.
