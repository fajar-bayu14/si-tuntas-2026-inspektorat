# Tasks

## 1. Klien API multipart dan tipe bukti

- [x] 1.1 Ubah `request()` di `src/lib/api.ts` agar tidak menyetel `Content-Type` dan tidak mem-`JSON.stringify` saat `body` berupa `FormData`; verifikasi dengan test yang memastikan header tanpa `Content-Type` dan `body` adalah instance `FormData`.
- [x] 1.2 Tambah tipe `Bukti` dan perluas `TindakLanjut` dengan `bukti[]`, `alasan_penolakan`, `created_by`, `verified_by`, `verified_at`; verifikasi `npx tsc --noEmit` lulus.
- [x] 1.3 Tambah `errors?: Record<string, string[]>` pada `ApiError` dan isi dari body `422`; verifikasi test `422` memetakan pesan field pertama.
- [x] 1.4 Ubah `createTindakLanjut` dan `kirimUlangTindakLanjut` agar menerima `bukti?: File[]` dan mengirim `FormData` bila ada berkas; verifikasi test body multipart berisi `bukti[]` dan `uraian`.
- [x] 1.5 Tambah `uploadBuktiTindakLanjut`, `deleteBuktiTindakLanjut`, `downloadBuktiTindakLanjut` (blob) memakai path relatif `API_BASE_URL` dan header Bearer; verifikasi test URL serta header Authorization.

## 2. Validasi berkas

- [x] 2.1 Buat `src/lib/tindak-lanjut-files.ts` berisi `MAX_BUKTI_FILES = 10`, `MAX_BUKTI_SIZE = 25 * 1024 * 1024`, daftar ekstensi yang diizinkan, dan `validateBuktiFiles(files, existingCount)`; verifikasi test unit untuk tipe salah, ukuran lebih, dan kuota penuh.
- [x] 2.2 Tulis `src/lib/tindak-lanjut-files.test.ts` mencakup batas tepat 25MB (lolos) dan 10 berkas (lolos); verifikasi `npm test` hijau.

## 3. Form tindak lanjut

- [x] 3.1 Ganti mode `buat`/`ubah`/`kirim-ulang` menjadi `buat`/`ubah`, hapus field `tenggat` dari state dan UI, dan sesuaikan label untuk status `DITOLAK`; verifikasi `npx tsc --noEmit` dan form tidak lagi menampilkan input tenggat.
- [x] 3.2 Tambah pemilihan multi-berkas dengan `accept` sesuai daftar ekstensi, daftar berkas terpilih (nama, ukuran, hapus), dan pemanggilan `validateBuktiFiles` sebelum menambah; verifikasi manual berkas salah tipe tidak masuk daftar.
- [x] 3.3 Kirim bukti saat `buat` dan saat `DITOLAK` (satu request `kirim-ulang` berisi `uraian` + `bukti[]`); verifikasi test/mock memastikan hanya satu request terkirim untuk kasus `DITOLAK`.
- [x] 3.4 Untuk `DIKIRIM`, kirim `PUT` uraian lalu `POST /{id}/bukti` untuk berkas baru, dengan pesan eksplisit bila unggah gagal setelah uraian tersimpan; verifikasi alur manual dengan mock error.
- [x] 3.5 Tampilkan bukti tersimpan dari detail: nama, ukuran, tombol unduh, dan tombol hapus (hanya status `DIKIRIM`/`DITOLAK`) dengan konfirmasi; verifikasi test/mock `DELETE` dan daftar berkurang setelah `204`.
- [x] 3.6 Tangani error `403`, `409`, `422`, `401`, dan jaringan dengan pesan yang sesuai, termasuk menampilkan pesan validasi berkas dari server; verifikasi test pemetaan error.

## 4. Daftar tindak lanjut

- [x] 4.1 Tambah kolom Bukti pada `src/components/tindak-lanjut/daftar-tindak-lanjut.tsx` berisi jumlah berkas dan sheet daftar unduhan; verifikasi kolom tampil untuk auditee dan admin.
- [x] 4.2 Pastikan aksi hapus bukti hanya dirender di form auditee (bukan admin) dan aksi tulis lain tidak berubah; verifikasi dengan akun admin.
- [x] 4.3 Sesuaikan pemanggilan `FormTindakLanjut` di `daftar-rekomendasi.tsx` dan `daftar-tindak-lanjut.tsx` dengan props mode baru; verifikasi `npx tsc --noEmit`.

## 5. Verifikasi menyeluruh

- [x] 5.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npm run build`; verifikasi semuanya hijau.
- [ ] 5.2 Uji manual dengan backend: buat dengan 2 berkas, unduh, hapus satu bukti, ubah uraian, lalu kirim ulang setelah ditolak; verifikasi status dan daftar bukti konsisten.

## Workflow follow-up

- Arsipkan `portal-auditee` lebih dulu agar requirement tulis masuk ke spec utama.
- Arsipkan change ini setelah review; `openspec validate` saat ini memberi info bahwa `MODIFIED` menunggu spec induk.
