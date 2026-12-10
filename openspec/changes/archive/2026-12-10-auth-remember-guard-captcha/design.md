# Design

## Context

Lihat `proposal.md` untuk motivasi. SI-Tuntas adalah Next.js 16 App Router dengan token Sanctum di browser. `src/lib/api.ts` saat ini hanya punya `login()` dan tidak mengirim header autentikasi; `src/lib/auth.ts` selalu memakai `localStorage`; `/dashboard` tidak dijaga; form login sudah punya checkbox "Remember me" yang belum dibaca. Backend akan menyediakan `GET /api/captcha` dan mewajibkan `captcha_key` + `captcha` pada `POST /api/login` (change `api-login-captcha`).

## Goals / Non-Goals

**Goals:**

- Semua halaman selain `/login` hanya dapat dibuka bila token tersedia.
- "Remember me" menentukan token bertahan setelah browser ditutup atau hanya selama sesi.
- Login hanya dapat dikirim setelah captcha berhasil dimuat, dan captcha diperbarui setelah kegagalan.

**Non-Goals:**

- Otorisasi berbasis peran di UI.
- Logout, header `Authorization` untuk endpoint terproteksi, dan penanganan `401` terpusat.
- Masa berlaku token di backend.
- Guard di `proxy.ts` atau cookie httpOnly.

## Decisions

### 1. Guard client-side di root layout

Token berada di `localStorage`/`sessionStorage`, yang tidak dapat dibaca `proxy.ts` (server). Karena itu guard dibuat sebagai client component di `src/app/layout.tsx` dengan allowlist `["/login"]`. Semua path lain dianggap terlindungi; halaman publik baru harus ditambahkan eksplisit ke allowlist.

Selama pengecekan, guard merender `null` agar isi halaman terlindungi tidak berkedip sebelum redirect. Konsekuensinya halaman login juga kosong sesaat; ini diterima untuk aplikasi internal.

Aturan redirect diekstrak menjadi fungsi murni `getAuthRedirect(pathname, token)` agar dapat diuji tanpa React:

| Path | Token | Hasil |
| --- | --- | --- |
| `/login` | ada | `/dashboard` |
| `/login` | tidak ada | `null` (tetap) |
| path lain | ada | `null` (tetap) |
| path lain | tidak ada | `/login` |

Alternatif yang ditolak:

- **`proxy.ts` + cookie**: memungkinkan redirect server-side, tetapi memerlukan penyimpanan token di cookie dan tidak mendukung `sessionStorage` untuk pilihan tanpa remember. Perubahan arsitektur terlalu besar untuk kebutuhan ini.
- **Guard hanya di layout dashboard**: halaman baru di luar dashboard akan lolos. Root layout lebih aman sebagai default.

### 2. Penyimpanan token mengikuti pilihan remember

`setToken(token, remember)` menulis ke `localStorage` bila dicentang dan `sessionStorage` bila tidak, sekaligus menghapus token dari storage satunya. `getToken()` memeriksa `localStorage` lalu `sessionStorage`. `clearToken()` menghapus keduanya. Checkbox default tidak dicentang (opt-in), karena perangkat bersama lebih aman tidak meninggalkan sesi permanen.

Konsekuensi `sessionStorage`: sesi tidak terbawa ke tab baru. Ini perilaku yang diharapkan dari pilihan "jangan ingat saya".

### 3. Captcha diambil dari backend dan diperbarui setiap gagal

`getCaptcha()` ditambahkan ke `src/lib/api.ts` dan memanggil `GET /api/captcha`, mengembalikan `{key, img}`. Form login mengambil captcha saat mount, menampilkan `img` sebagai gambar, dan menyediakan tombol muat ulang. Tombol submit dinonaktifkan selama captcha belum tersedia.

Payload login menjadi `{login, password, captcha_key, captcha}`. Setelah setiap respons gagal (`422`, `401`, `403`), form memuat captcha baru — bukan hanya saat `422` — karena backend memakai captcha sekali pakai dan menghanguskannya pada percobaan pertama.

Pesan `422` memakai `message` dari backend melalui `ApiError` yang sudah ada. Tidak perlu pemetaan khusus kecuali bila pesan backend tidak informatif.

### 4. Tidak menambah dependency frontend

Captcha ditampilkan sebagai gambar data URI dari backend, sehingga tidak perlu library captcha di frontend. Ini juga menghindari kunci rahasia atau verifikasi di sisi klien.

### 5. Test tanpa React Testing Library

Proyek hanya memakai Vitest dengan environment `node`. Test difokuskan pada logika yang dapat diuji murni:

- `setToken`/`getToken`/`clearToken` dengan `window` dan storage di-stub.
- `getAuthRedirect` untuk empat kombinasi path dan token.
- `getCaptcha` dan payload login melalui `fetch` yang di-stub.
- Pesan error `422` pada `getLoginErrorMessage`.

Perilaku guard dan tampilan captcha diverifikasi manual lewat browser.

## Risks / Trade-offs

- **Guard dapat dilewati** → Halaman hanya berisi data statis dan otorisasi sebenarnya tetap di API. Jangan menaruh data sensitif di halaman tanpa pengambilan data terproteksi.
- **Deploy backend dan frontend saling bergantung** → Backend yang mewajibkan captcha akan memutus frontend lama, sedangkan frontend baru butuh endpoint captcha. Mitigasi: deploy backend dengan `CAPTCHA_DISABLE=true`, deploy frontend, lalu ubah ke `false`.
- **Captcha tidak dapat diakses semua pengguna** → Captcha gambar tidak punya alternatif audio. Mitigasi: mode matematika, tombol muat ulang, dan teks bantuan. Captcha audio dapat ditambahkan terpisah.
- **Captcha kedaluwarsa saat pengguna lambat** → Masa berlaku backend 120 detik; kegagalan akan memuat captcha baru. Tidak perlu timer di frontend.
- **`sessionStorage` per tab** → Membuka tab baru berarti login ulang bila "Remember me" tidak dicentang. Ini konsisten dengan pilihan pengguna.
- **Token tetap tidak kedaluwarsa** → Remember me hanya mengatur persistensi. Hardening umur token adalah perubahan backend terpisah.
- **Flash halaman login** → Guard merender kosong sesaat. Diterima; alternatif cookie/proxy ditolak.

## Migration Plan

1. Deploy backend `api-login-captcha` dengan `CAPTCHA_DISABLE=true` agar endpoint captcha tersedia tanpa memutus klien lama.
2. Deploy frontend SI-Tuntas.
3. Set `CAPTCHA_DISABLE=false` di backend dan verifikasi login membutuhkan captcha.
4. Rollback: kembalikan `CAPTCHA_DISABLE=true` bila frontend bermasalah, lalu revert frontend.
