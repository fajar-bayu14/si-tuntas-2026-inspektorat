# tindak-lanjut Specification

## Purpose

Menampilkan daftar tindak lanjut dari API backend sebagai halaman baca-saja, sehingga pengguna dapat memantau status tindak lanjut sesuai hak aksesnya.

## Requirements

### Requirement: Halaman daftar tindak lanjut menampilkan data dari API

Halaman `/tindak-lanjut` SHALL mengambil data dari `GET /tindak-lanjut` saat dibuka dan menampilkan setiap item dengan judul temuan, uraian rekomendasi, objek pengawasan, status, tenggat, dan tanggal dibuat. Urutan mengikuti respons backend (terbaru lebih dulu).

#### Scenario: Data berhasil dimuat

- **WHEN** pengguna terautentikasi membuka `/tindak-lanjut`
- **THEN** halaman menampilkan tabel tindak lanjut dari respons API tanpa data statis

#### Scenario: Cakupan data mengikuti peran

- **WHEN** pengguna berperan Auditee membuka halaman
- **THEN** halaman hanya menampilkan tindak lanjut yang dikembalikan backend untuk objek pengawasannya, tanpa filter tambahan di frontend

### Requirement: Status tindak lanjut ditampilkan dengan label yang jelas

Setiap status dari API SHALL dipetakan ke label yang dapat dibaca: `DIKIRIM` → "Dikirim", `MENUNGGU_VERIFIKASI` → "Menunggu Verifikasi", `DITERIMA` → "Diterima", `DITOLAK` → "Ditolak". Status yang tidak dikenal SHALL ditampilkan apa adanya.

#### Scenario: Menampilkan keempat status

- **WHEN** daftar memuat item dengan status `DIKIRIM`, `MENUNGGU_VERIFIKASI`, `DITERIMA`, dan `DITOLAK`
- **THEN** masing-masing baris menampilkan label status yang sesuai, dibedakan dengan warna badge

### Requirement: Halaman menangani kondisi pemuatan, kosong, dan gagal

Halaman SHALL menampilkan indikator pemuatan saat request berjalan, pesan data kosong saat daftar kosong, dan pesan error yang dapat ditindaklanjuti saat request gagal. Untuk `401`, halaman SHALL menyediakan tautan untuk masuk kembali.

#### Scenario: Daftar kosong

- **WHEN** API mengembalikan `data` kosong
- **THEN** halaman menampilkan pesan bahwa belum ada tindak lanjut

#### Scenario: Sesi berakhir

- **WHEN** API mengembalikan `401`
- **THEN** halaman menampilkan pesan sesi berakhir beserta tombol "Masuk kembali" menuju `/login`

#### Scenario: Gagal jaringan

- **WHEN** request gagal karena jaringan
- **THEN** halaman menampilkan pesan tidak dapat terhubung ke server tanpa membuat aplikasi crash
