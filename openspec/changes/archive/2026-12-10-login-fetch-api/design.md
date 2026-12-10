# Design

## Context

SI-Tuntas adalah aplikasi Next.js 16 (App Router, TypeScript, Tailwind v4, shadcn Base UI) yang berjalan di domain terpisah dan memanggil API backend Laravel (e-audit-2026) lewat token Sanctum. Form login (`src/components/login-form.tsx`) masih server component statis tanpa handler submit. Endpoint `POST /api/login` sudah ada dan mengembalikan `{ token, user }`, dengan `401` untuk kredensial salah dan `403` untuk akun nonaktif/peran tidak diizinkan. Lihat `proposal.md` untuk motivasi.

## Goals / Non-Goals

**Goals:**
- Login form mengirim kredensial ke API dan menyimpan token hasilnya.
- Error (`401`/`403`/jaringan) ditampilkan sebagai pesan yang jelas.
- Akses API terpusat lewat satu modul bertipe (tidak ada `fetch` mentah tersebar).

**Non-Goals:**
- Logout, ganti kata sandi, atau daftar akun (fitur lanjutan).
- Halaman dashboard/tujuan setelah login (di luar scope ini).
- Migrasi token ke cookie httpOnly (hardening, dicatat di risiko).

## Decisions

### 1. Client-side fetch lewat API client bertipe (bukan server action / route handler)
API backend adalah Laravel terpisah yang mengembalikan bearer token di body JSON. Karena token harus sampai ke klien untuk dipakai pada request berikutnya, pendekatan paling pas adalah `fetch` di sisi klien yang terpusat di satu modul.
- **Alternatif ditolak**: server action — server action cocok untuk mutasi ke backend milik aplikasi itu sendiri, bukan API token eksternal; token tetap harus dikirim balik ke klien.
- **Alternatif ditolak (didefer)**: route handler proxy Next.js + cookie httpOnly — lebih aman tapi menambah satu hop dan konfigurasi cookie lintas domain.

### 2. Token disimpan di `localStorage`
Pragmatis untuk bearer token yang dikembalikan lewat body JSON. Risiko XSS dicatat dan mitigasi jangka panjang (cookie httpOnly) dibiarkan sebagai hardening terpisah.

### 3. Satu modul API client `src/lib/api.ts`
Berisi helper `request()` yang: membubuhkan base URL dari `NEXT_PUBLIC_API_URL`, menyetel header JSON, mem-parsing respons, dan melempar `ApiError` (status + `message` dari body) untuk non-2xx serta `NetworkError` untuk kegagalan `fetch`. Metode domain (`login`, dan kelak `me`/`logout`) dibangun di atasnya. Tipe `User` dan `LoginResponse` didefinisikan di modul yang sama.

### 4. Error dipetakan ke pesan berbahasa Indonesia
`401` → "kredensial tidak valid", `403` → "akun nonaktif/peran tidak diizinkan", jaringan → "tidak dapat terhubung ke server". Pemetaan ini di komponen, bukan di modul `api.ts`, agar modul tetap netral.

### 5. `LoginForm` jadi client component dengan state loading
Menambah `"use client"`, state `loading`/`error`, dan `onSubmit` yang memanggil `api.login()`. Tombol disabled saat loading untuk mencegah double-submit. Setelah sukses, token disimpan lalu navigasi dengan `useRouter().push(...)` (bukan `window.location`).

### 6. Base URL dari environment variable
`NEXT_PUBLIC_API_URL` (default `http://localhost:8000/api`). Tidak ada URL yang di-hardcode.

## Risks / Trade-offs

- **Token di `localStorage` rawan XSS** → mitigasi: token ber-`expiration`, hanya dipakai via HTTPS, dan cookie httpOnly direncanakan sebagai hardening.
- **CORS antar domain** → backend sudah mengizinkan subdomain; untuk dev `localhost:3000` perlu dipastikan `CORS_ALLOWED_ORIGINS` mencakup origin frontend.
- **Tujuan setelah login belum ada** → tidak ada halaman dashboard; navigasi setelah sukses untuk sementara mengarah ke placeholder dan menjadi open question.
- **Perubahan kontrak API** → tipe `LoginResponse`/`User` mengikuti respons backend; jika backend berubah, tipe disesuaikan di satu tempat (`api.ts`).

## Open Questions

- Tujuan redirect setelah login (belum ada halaman dashboard). Default sementara: arahkan ke `/dashboard` (placeholder, 404 sampai fitur dashboard dibuat).
