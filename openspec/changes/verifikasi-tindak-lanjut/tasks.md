# Tasks

## 1. Klien API verifikasi

- [x] 1.1 Tambah tipe `RiwayatTindakLanjut` dan perluas detail `TindakLanjut` dengan `riwayat[]`; verifikasi `npx tsc --noEmit` lulus.
- [x] 1.2 Tambah `verifikasiTindakLanjut(id, { hasil, alasan? })` di `src/lib/api.ts`; verifikasi test memastikan body JSON `{ hasil, alasan }` terkirim ke `POST /tindak-lanjut/{id}/verifikasi`.
- [x] 1.3 Verifikasi test pemetaan error `403`, `409`, dan `422` pada aksi verifikasi.

## 2. Detail tindak lanjut

- [x] 2.1 Buat `src/components/tindak-lanjut/detail-tindak-lanjut.tsx` berupa `Sheet` yang memuat `GET /tindak-lanjut/{id}` saat dibuka; verifikasi data uraian, status, dan alasan penolakan tampil.
- [x] 2.2 Tampilkan daftar bukti dengan nama, ukuran, dan tombol unduh memakai helper dari change `bukti-tindak-lanjut`; verifikasi unduhan berhasil dengan akun admin.
- [x] 2.3 Tampilkan `riwayat[]` berurutan (status, alasan, aktor, tanggal) dan pesan kosong bila belum ada; verifikasi dengan data tanpa riwayat.

## 3. Aksi verifikasi

- [x] 3.1 Tampilkan tombol Terima dan Tolak hanya untuk Anev/Administrator saat status `DIKIRIM`, dan sembunyikan untuk auditee serta status lain; verifikasi dengan akun auditee tidak ada aksi.
- [x] 3.2 Tolak mewajibkan alasan (maks 5000 karakter) sebelum mengirim; verifikasi alasan kosong tidak mengirim request dan menampilkan pesan.
- [x] 3.3 Setelah `200`, muat ulang detail dan panggil `onSaved` untuk refresh daftar; verifikasi status serta riwayat terbaru tampil.
- [x] 3.4 Tangani `409` dengan memuat ulang detail, `403` dengan pesan peran, dan `401` dengan pesan sesi berakhir; verifikasi lewat test pemetaan error.

## 4. Integrasi daftar

- [x] 4.1 Hubungkan tombol Detail/Verifikasi di `daftar-tindak-lanjut.tsx` ke sheet detail; verifikasi sheet terbuka untuk baris yang dipilih.
- [x] 4.2 Pastikan refresh daftar setelah verifikasi memakai mekanisme `refreshKey` yang sudah ada; verifikasi status badge berubah tanpa reload halaman.

## 5. Verifikasi menyeluruh

- [x] 5.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npm run build`; verifikasi semuanya hijau.
- [ ] 5.2 Uji manual dengan backend: verifikasi Terima pada satu tindak lanjut `DIKIRIM`, lalu Tolak dengan alasan pada yang lain; verifikasi status, alasan, dan riwayat sesuai.

## Workflow follow-up

- Kerjakan setelah change `bukti-tindak-lanjut` selesai (butuh tipe `Bukti` dan helper unduh).
- Arsipkan change ini setelah review dan pengujian manual.
