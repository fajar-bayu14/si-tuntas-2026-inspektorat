# Spec Delta

## Purpose

Menyediakan portal khusus Objek Pemeriksaan (auditee): dashboard ringkasan, daftar rekomendasi per LHP, navigasi sesuai peran, dan akses ke alur pengisian tindak lanjut.

## ADDED Requirements

### Requirement: Dashboard menyesuaikan peran pengguna

Halaman `/dashboard` SHALL menampilkan ringkasan auditee untuk pengguna berperan Auditee dan rekapitulasi admin yang sudah ada untuk Anev, Administrator, atau Super Admin. Pengguna dengan peran campuran SHALL melihat tampilan admin.

#### Scenario: Auditee membuka dashboard
- **WHEN** pengguna berperan Auditee membuka `/dashboard`
- **THEN** halaman menampilkan ringkasan rekomendasi dan tindak lanjut milik objek pengawasannya

#### Scenario: Anev membuka dashboard
- **WHEN** pengguna berperan Anev atau Administrator membuka `/dashboard`
- **THEN** halaman menampilkan rekapitulasi admin yang sudah ada

### Requirement: Ringkasan auditee dihitung dari seluruh rekomendasi

Dashboard auditee SHALL menampilkan jumlah total rekomendasi, belum diisi, menunggu verifikasi (`DIKIRIM` dan `MENUNGGU_VERIFIKASI`), perlu revisi (`DITOLAK`), dan diterima. Hitungan MUST mencakup seluruh rekomendasi objek, bukan hanya halaman pertama.

#### Scenario: Rekomendasi berhasil dimuat
- **WHEN** auditee membuka dashboard dan rekomendasinya berhasil dimuat
- **THEN** setiap kartu menampilkan jumlah yang sesuai dengan status masing-masing rekomendasi

#### Scenario: Belum ada rekomendasi
- **WHEN** API mengembalikan daftar rekomendasi kosong
- **THEN** dashboard menampilkan angka nol dan pesan bahwa belum ada rekomendasi

#### Scenario: Sesi berakhir
- **WHEN** API membalas `401` saat memuat ringkasan
- **THEN** dashboard menampilkan pesan sesi berakhir beserta tautan masuk kembali

### Requirement: Daftar rekomendasi dikelompokkan per LHP

Halaman `/rekomendasi` SHALL menampilkan seluruh rekomendasi objek auditee dari `GET /rekomendasi`, dikelompokkan berdasarkan LHP, beserta nomor LHP, tanggal LHP, judul penugasan, judul temuan, uraian rekomendasi, status tindak lanjut, dan alasan penolakan bila ada. Halaman SHALL menyediakan pagination.

#### Scenario: Rekomendasi dari beberapa LHP
- **WHEN** auditee membuka `/rekomendasi`
- **THEN** rekomendasi ditampilkan berurutan dengan header LHP setiap kali `pelaporan.id` berubah

#### Scenario: Rekomendasi belum ditindaklanjuti
- **WHEN** sebuah rekomendasi memiliki `tindak_lanjut` bernilai `null`
- **THEN** baris tersebut menampilkan status belum diisi dan tombol untuk mengisi tindak lanjut

#### Scenario: Daftar kosong
- **WHEN** API mengembalikan daftar rekomendasi kosong
- **THEN** halaman menampilkan pesan bahwa belum ada rekomendasi

#### Scenario: Tidak berhak mengakses
- **WHEN** API membalas `403` untuk pengguna bukan Auditee
- **THEN** halaman menampilkan pesan tanpa akses, bukan daftar kosong

### Requirement: Navigasi dan identitas mengikuti peran

Sidebar SHALL menampilkan menu Auditee (Dashboard, Rekomendasi, Tindak Lanjut, Profil Saya) untuk Auditee dan menu admin (Dashboard, Daftar LHP, Tindak Lanjut, Profil Saya) untuk Anev/Administrator. Header dan footer SHALL menampilkan nama serta peran pengguna dari `GET /me`. Menu yang tidak memiliki halaman atau endpoint MUST NOT ditampilkan.

#### Scenario: Menu auditee
- **WHEN** pengguna berperan Auditee melihat sidebar
- **THEN** hanya menu Dashboard, Rekomendasi, Tindak Lanjut, dan Profil Saya yang tampil

#### Scenario: Menu admin
- **WHEN** pengguna berperan Anev atau Administrator melihat sidebar
- **THEN** menu Daftar LHP tampil dan menu Rekomendasi tidak tampil

#### Scenario: Identitas pengguna
- **WHEN** data `GET /me` berhasil dimuat
- **THEN** header dan footer menampilkan nama serta label peran pengguna, bukan label statis

### Requirement: Aksi pada rekomendasi mengikuti status tindak lanjut

Setiap rekomendasi SHALL menawarkan aksi yang sesuai statusnya: `null` menawarkan isi tindak lanjut, `DITOLAK` menawarkan perbaikan dan kirim ulang, sedangkan `DIKIRIM`, `MENUNGGU_VERIFIKASI`, dan `DITERIMA` hanya menampilkan status.

#### Scenario: Rekomendasi ditolak
- **WHEN** rekomendasi memiliki tindak lanjut berstatus `DITOLAK`
- **THEN** baris menampilkan alasan penolakan dan aksi untuk memperbaiki lalu mengirim ulang

#### Scenario: Rekomendasi sudah diterima
- **WHEN** rekomendasi memiliki tindak lanjut berstatus `DITERIMA`
- **THEN** baris hanya menampilkan badge status tanpa aksi tulis
