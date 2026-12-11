# Tasks

## 1. API Client & Unit Test

- [x] 1.1 Tambahkan tipe `DokumenNhp`, `Nhp`, dan `NhpDetailResponse` di `src/lib/api.ts` sesuai payload `GET /nhp` dan `GET /nhp/{id}`; verifikasi `npx tsc --noEmit`
- [x] 1.2 Tambahkan `getNhpList`, `getNhpDetail`, dan `kirimTanggapanNhp` (multipart `file_tanggapan` + `catatan`) di `src/lib/api.ts`; verifikasi tidak ada `Content-Type` manual pada request FormData
- [x] 1.3 Tambahkan unit test di `src/lib/api.test.ts` untuk query pencarian/paginasi, detail dengan id ter-encode, dan multipart tanggapan; verifikasi `npm test`

## 2. Halaman Daftar NHP

- [x] 2.1 Buat rute `src/app/(app)/nhp/page.tsx` dengan metadata dan komponen `DaftarNhp`; verifikasi halaman dapat dibuka setelah login
- [x] 2.2 Implementasikan pencarian nomor ST/judul, paginasi, indikator pemuatan, kondisi kosong, error `401`/`403`, dan animasi baris sesuai pola `DaftarLhp`; verifikasi tiap state tampil benar
- [x] 2.3 Tampilkan kolom Surat Tugas, Uraian Pengawasan (judul + tanggal NHP + objek), status turunan flag (`has_tanggapan`, `is_dianggap_setuju`/`is_tenggat_expired`, `can_kirim_tanggapan`), dan tombol Detail; verifikasi semua varian status

## 3. Halaman Detail NHP

- [x] 3.1 Buat rute `src/app/(app)/nhp/[id]/page.tsx` dan komponen `DetailNhp`; verifikasi `params` async dipakai konsisten dengan detail LHP
- [x] 3.2 Tampilkan hero status/tenggat, kartu informasi penugasan (nomor ST, objek, jenis, tanggal NHP, tenggat, catatan terakhir), serta skeleton dan pesan error `401`/`403`/`404`; verifikasi data dari API tampil
- [x] 3.3 Tampilkan kartu dokumen NHP dan Berita Acara dengan pratinjau/unduh PDF ber-Bearer memakai object URL dan revoke saat dialog ditutup; verifikasi `401`/`403`/`404` dan kegagalan jaringan tertangani

## 4. Tanggapan Auditee

- [x] 4.1 Tampilkan kartu tanggapan terkirim (metadata + pratinjau/unduh), kartu ajakan kirim saat `can_kirim_tanggapan`, dan banner kuning saat `is_dianggap_setuju`/`is_tenggat_expired`; verifikasi hanya satu state yang tampil
- [x] 4.2 Buat dialog kirim tanggapan dengan berkas PDF wajib maksimal 20MB dan catatan opsional; verifikasi tombol kirim nonaktif tanpa berkas dan pesan validasi tampil
- [x] 4.3 Setelah `201`, tutup dialog, reset form, dan muat ulang detail; petakan `409` ke pesan tenggat/sudah ditanggapi dan `422` ke pesan backend; verifikasi perubahan status serta dokumen tanggapan

## 5. Navigasi & Verifikasi

- [x] 5.1 Tambahkan item menu NHP ke navigasi Auditee dan Anev/Administrator di `src/components/dashboard/app-sidebar.tsx`; verifikasi status aktif mengikuti `/nhp`
- [x] 5.2 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npm run build`; verifikasi semuanya hijau
