# Tasks

## 1. Helper pengelompokan

- [x] 1.1 Buat `src/lib/rekomendasi-groups.ts` dengan `groupRekomendasiByLhp(items)` yang mengelompokkan per `pelaporan.id` lalu `temuan.id` (serta `totalRekomendasi`); verifikasi `npx tsc --noEmit` lulus.
- [x] 1.2 Tulis `src/lib/rekomendasi-groups.test.ts`: dua LHP, satu LHP dengan dua temuan, dan urutan grup mengikuti kemunculan pertama; verifikasi `npm test` hijau.

## 2. Ambil data dan state

- [x] 2.1 Ganti `getRekomendasiList` + state `page`/`Paginated` dengan `getAllRekomendasi`, state daftar datar, dan `selectedPelaporanId` di `daftar-rekomendasi.tsx`; verifikasi `npx tsc --noEmit` dan tidak ada kontrol pagination tersisa.
- [x] 2.2 Pertahankan alur error (`401`, `403`, jaringan), empty state, dan refresh setelah simpan (tetap berada di LHP yang sedang dipilih); verifikasi manual dengan respons error.

## 3. Tampilan daftar LHP & detail LHP

- [x] 3.1 Saat `groups.length > 1` dan belum ada LHP dipilih, render daftar LHP (`nomor_lhp`, `tanggal_lhp`, `judul_penugasan`, jumlah rekomendasi) dengan aksi pilih LHP; verifikasi objek dengan dua LHP menampilkan pilihan daftar LHP terlebih dahulu.
- [x] 3.2 Saat `groups.length === 1` atau LHP telah dipilih, render header LHP (judul penugasan, `nomor_lhp`, `tanggal_lhp`) serta tombol kembali ke daftar LHP (khusus `> 1 LHP`); verifikasi objek dengan 1 LHP langsung menampilkan detail tanpa layar pemilihan.
- [x] 3.3 Render blok temuan (judul + uraian `line-clamp-2`) dan rekomendasi bernomor `1.1`, `1.2`, `2.1` beserta status, alasan penolakan, dan tombol Isi/Perbaiki (`FormTindakLanjut`); verifikasi isi tindak lanjut memperbarui status tanpa reload dan tetap di LHP yang sama.
- [x] 3.4 Ganti animasi GSAP per baris dengan `Reveal` dan hapus import/ref yang tidak terpakai; verifikasi `npm run lint` bersih.

## 4. Verifikasi menyeluruh

- [x] 4.1 Jalankan `npx tsc --noEmit`, `npm run lint`, `npm test`, dan `npm run build`; verifikasi semuanya hijau.
- [x] 4.2 Uji manual dengan akun objek yang memiliki 1 LHP (langsung tampil detail LHP) dan akun objek dengan >1 LHP (pilih LHP → masuk detail → kembali ke daftar).
