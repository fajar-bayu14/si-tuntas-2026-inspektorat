# Tasks

## 1. API client

- [ ] 1.1 Tambah tipe `Rekomendasi`, `RekomendasiTindakLanjut`, dan `getRekomendasiList()` di `src/lib/api.ts`; verifikasi lewat unit test yang memeriksa path, query `page`/`per_page`, dan hasil `Paginated`.
- [ ] 1.2 Tambah `getAllRekomendasi()` yang meloop halaman sampai `last_page` dengan `per_page=50`; verifikasi lewat unit test dua halaman yang memastikan hasil digabung dan query benar.
- [ ] 1.3 Tambah `getTindakLanjutDetail()`, `createTindakLanjut()`, `updateTindakLanjut()`, `deleteTindakLanjut()`, dan `kirimUlangTindakLanjut()`; verifikasi lewat unit test method/path/body serta `DELETE` `204` tanpa error.
- [ ] 1.4 Jalankan `npm test` dan pastikan seluruh test `src/lib/api.test.ts` hijau.

## 2. Shell dashboard sadar peran

- [ ] 2.1 Buat `UserProvider` yang memanggil `me()` sekali, mengekspos `{ user, loading, error }`, dan pada `401` membersihkan token lalu mengarahkan ke `/login`; verifikasi dengan memuat ulang `/dashboard` dan memastikan identitas tampil tanpa request ganda.
- [ ] 2.2 Bungkus `(app)/layout.tsx` dengan `UserProvider`; verifikasi semua halaman `(app)` tetap dapat dirender.
- [ ] 2.3 Pindahkan `getInitials` ke `src/lib/utils.ts` dan pakai ulang di `AppSidebar`, `SiteHeader`, dan halaman profil; verifikasi inisial konsisten di ketiga tempat.
- [ ] 2.4 Filter menu `AppSidebar` berdasarkan peran, hapus item `Verifikasi`, `Laporan`, dan `Pengaturan`, dan tampilkan skeleton selama `loading`; verifikasi menu Auditee dan menu Anev/Admin sesuai daftar di spec.
- [ ] 2.5 Ganti label statis di footer sidebar dan header dengan nama serta peran dari provider; verifikasi header menampilkan nama pengguna yang login.

## 3. Dashboard auditee

- [ ] 3.1 Ekstrak kartu statistik admin menjadi `src/components/dashboard/stat-card.tsx` dan pakai di dashboard admin; verifikasi tampilan admin tidak berubah.
- [ ] 3.2 Buat `src/components/dashboard/dashboard-auditee.tsx` berisi hero, empat kartu (total, belum diisi, menunggu, perlu revisi, diterima sesuai spec), tabel "Perlu Tindakan", distribusi status, serta state loading/kosong/error; verifikasi angka cocok dengan daftar `/rekomendasi`.
- [ ] 3.3 Cabangkan `/dashboard/page.tsx` berdasarkan peran dari provider; verifikasi Auditee melihat dashboard auditee dan Anev/Admin tetap melihat rekapitulasi lama.
- [ ] 3.4 Verifikasi `401` pada ringkasan menampilkan tautan masuk kembali dan tidak membuat halaman crash.

## 4. Form tindak lanjut

- [ ] 4.1 Tambah komponen `src/components/ui/textarea.tsx` bergaya shadcn; verifikasi form dapat memakai textarea dengan fokus dan border yang konsisten.
- [ ] 4.2 Buat `src/components/rekomendasi/form-tindak-lanjut.tsx` dengan mode buat, ubah, dan kirim ulang, validasi uraian wajib maksimal 5000 karakter, tenggat opsional, serta pemetaan error `401`/`403`/`409`/`422`; verifikasi tiap pesan muncul saat API membalas status tersebut.
- [ ] 4.3 Hubungkan mode buat ke `POST /tindak-lanjut` dan segarkan daftar setelah sukses; verifikasi status rekomendasi berubah menjadi `DIKIRIM`.
- [ ] 4.4 Hubungkan mode ubah ke `GET /tindak-lanjut/{id}` lalu `PUT /tindak-lanjut/{id}`, dan pada status `DITOLAK` lanjutkan dengan `kirim-ulang`; verifikasi uraian terisi dan status kembali `DIKIRIM`.
- [ ] 4.5 Tambah konfirmasi hapus dua langkah di sheet yang mengirim `DELETE /tindak-lanjut/{id}`; verifikasi batal tidak mengirim request dan konfirmasi mengosongkan status rekomendasi.
- [ ] 4.6 Jalankan `npm test` dan pastikan test API tetap hijau setelah penambahan form.

## 5. Halaman rekomendasi

- [ ] 5.1 Buat `src/app/(app)/rekomendasi/page.tsx` dengan metadata yang sesuai; verifikasi route dapat dibuka.
- [ ] 5.2 Buat `src/components/rekomendasi/daftar-rekomendasi.tsx` yang mengambil `getRekomendasiList()`, menyisipkan header LHP saat `pelaporan.id` berubah, dan menyediakan pagination serta state loading/kosong/error; verifikasi grup LHP dan halaman kedua.
- [ ] 5.3 Tampilkan aksi sesuai status (`null` → isi, `DITOLAK` → perbaiki & kirim ulang, status lain hanya badge) dan hubungkan ke form; verifikasi ketiga jalur aksi.
- [ ] 5.4 Tampilkan pesan tanpa akses untuk pengguna non-Auditee tanpa memanggil ulang API berkali-kali; verifikasi dengan akun Anev.

## 6. Aksi di halaman tindak lanjut

- [ ] 6.1 Tambah kolom aksi pada `daftar-tindak-lanjut.tsx`: Ubah dan Hapus untuk `DIKIRIM`/`DITOLAK`, Kirim Ulang untuk `DITOLAK`; verifikasi aksi tidak muncul untuk `DITERIMA`/`MENUNGGU_VERIFIKASI`.
- [ ] 6.2 Hubungkan seluruh aksi ke `form-tindak-lanjut` dan segarkan daftar setelah sukses; verifikasi data berubah tanpa reload penuh.
- [ ] 6.3 Verifikasi `409` saat status berubah menampilkan pesan konflik dan memuat ulang daftar.

## 7. Verifikasi integrasi

- [ ] 7.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm run build`, dan `npm test`; pastikan semuanya hijau.
- [ ] 7.2 Uji manual alur Auditee: login → dashboard → isi TL → ubah → kirim ulang setelah ditolak → hapus; verifikasi setiap status tampil benar.
- [ ] 7.3 Uji manual alur Anev/Admin: login → dashboard admin → Daftar LHP → Tindak Lanjut; verifikasi menu Rekomendasi tidak tampil.

## Workflow follow-up

- Arsipkan change setelah verifikasi dan review terpenuhi.
- Periksa hasil arsip pada `openspec/specs/portal-auditee/spec.md` dan delta `tindak-lanjut`.
