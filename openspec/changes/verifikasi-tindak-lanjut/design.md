# Design

## Context

Lihat `proposal.md`. Kondisi yang membentuk pendekatan:

- `src/app/(app)/tindak-lanjut/page.tsx` merender `DaftarTindakLanjut`; belum ada tampilan detail per item.
- `GET /tindak-lanjut/{id}` sudah mengembalikan `bukti[]` dan `riwayat[]`; tidak perlu endpoint baru.
- Change `bukti-tindak-lanjut` sudah menambahkan tipe `Bukti` dan helper unduh yang dipakai bersama.
- Peran Anev dan Administrator sama-sama diizinkan backend; UI tidak perlu membedakan keduanya.

## Goals / Non-Goals

**Goals:**
- Detail tindak lanjut dapat dibuka dari daftar untuk Anev/Administrator dan menampilkan bukti serta riwayat.
- Verifikasi terima/tolak selesai dalam satu sheet tanpa pindah halaman.
- Error `403`/`409`/`422` dipetakan ke pesan yang bisa ditindaklanjuti.

**Non-Goals:**
- Halaman verifikasi terpisah atau antrean verifikasi khusus.
- Notifikasi ke auditee.
- Filter/pencarian daftar berdasarkan status.

## Decisions

### 1. Detail berupa sheet, bukan route baru

Satu komponen `detail-tindak-lanjut.tsx` berisi `Sheet` yang menerima `tindakLanjutId` dan memuat detail saat dibuka. Daftar membuka sheet ini saat baris diklik (Anev/Admin).

**Alternatif:** route `/tindak-lanjut/[id]`. Ditolak: menambah navigasi dan breadcrumb untuk satu aksi singkat, sementara pola `Sheet` sudah dipakai di halaman ini.

### 2. Tombol aksi di daftar tetap minimal

Baris hanya mendapat tombol "Detail"/"Verifikasi" untuk Anev/Admin; aksi terima/tolak berada di dalam sheet agar keputusan diambil setelah melihat bukti dan riwayat.

### 3. Form verifikasi memakai konfirmasi dua langkah untuk Tolak

Pilihan Terima/Tolak berupa dua tombol; memilih Tolak menampilkan `Textarea` alasan (wajib, maks 5000) dan tombol kirim. Ini mencegah penolakan tanpa alasan sebelum request dikirim.

### 4. Riwayat dirender apa adanya

`riwayat[]` sudah berurutan dari terlama. Badge status memakai `TindakLanjutStatusBadge` yang ada; `aktor.nama_lengkap` dan `created_at` diformat seperti kolom tanggal lain. Tidak ada pengurutan ulang di klien.

### 5. Muat ulang setelah verifikasi

Setelah `200`, sheet memuat ulang detail (riwayat dan status terbaru) dan memanggil `onSaved` agar daftar ikut refresh. Bila `409`, detail juga dimuat ulang supaya status baru terlihat.

## Risks / Trade-offs

- **[Pengguna menutup sheet saat request berjalan]** → Tombol dinonaktifkan dan penutupan ditahan selama `saving`.
- **[Riwayat panjang]** → Area detail dapat di-scroll; tidak ada pagination karena riwayat per tindak lanjut kecil.
- **[Ketergantungan ke change bukti]** → `Bukti` dan helper unduh harus sudah ada; change ini dikerjakan setelah `bukti-tindak-lanjut`.

## Migration Plan

Tidak ada migrasi data. Deploy frontend setelah change bukti; uji dengan akun Administrator pada tindak lanjut `DIKIRIM`, lalu ulangi dengan Anev.
