# Delta Specification: pelaporan-lhp

## MODIFIED Requirements

### Requirement: Daftar LHP menampilkan data terpaginasi dari API

Halaman `/lhp` SHALL dapat diakses oleh Auditee (untuk LHP objeknya), Anev, dan Administrator melalui `GET /pelaporan-penugasan` dengan query `search`, `page`, dan `per_page`. Navigasi utama semua role SHALL mengarah ke `/lhp`, dan `/rekomendasi` SHALL diarahkan ke `/lhp`.

#### Scenario: Memuat halaman pertama
- **WHEN** pengguna (Auditee, Anev, atau Administrator) membuka `/lhp`
- **THEN** halaman menampilkan LHP dari halaman pertama beserta kontrol pagination

#### Scenario: Mencari LHP
- **WHEN** pengguna mengirim kata kunci pencarian
- **THEN** halaman meminta data dengan `search` dan kembali ke halaman 1

### Requirement: Detail LHP menampilkan temuan dan rekomendasi

Halaman `/lhp/[id]` SHALL mengambil `GET /pelaporan-penugasan/{id}` dan menampilkan info LHP, temuan, rekomendasi, serta tautan kembali ke daftar LHP. Khusus Auditee (non-admin/anev), setiap rekomendasi SHALL menyediakan tombol `Isi` atau `Perbaiki` tindak lanjut.

#### Scenario: Detail berhasil dimuat
- **WHEN** pengguna membuka detail LHP yang ada
- **THEN** seluruh temuan dan rekomendasi LHP tersebut ditampilkan

#### Scenario: Auditee mengisi atau memperbaiki tindak lanjut dari detail LHP
- **WHEN** Auditee menekan tombol `Isi` atau `Perbaiki` pada rekomendasi di `/lhp/[id]`
- **THEN** form tindak lanjut terbuka dan setelah berhasil disimpan detail LHP diperbarui

## ADDED Requirements

### Requirement: Detail LHP menyediakan pratinjau dan unduh dokumen PDF resmi

Bila `dokumen` tersedia pada `GET /pelaporan-penugasan/{id}`, `/lhp/[id]` SHALL menampilkan metadata berkas (`original_name`, `versi`, `tanggal_surat`, `is_signed`) serta tombol pratinjau dan unduh PDF menggunakan fetch ber-Bearer (`Accept: application/pdf`) dan object URL blob yang dibersihkan saat unmount/tutup.

#### Scenario: Pratinjau PDF LHP dibuka
- **WHEN** pengguna menekan tombol pratinjau PDF pada detail LHP
- **THEN** aplikasi mengambil blob PDF dari `dokumen.stream_url` dengan header `Authorization: Bearer` dan menampilkannya di dalam dialog pratinjau

#### Scenario: Unduh PDF LHP
- **WHEN** pengguna menekan tombol unduh PDF pada detail LHP
- **THEN** aplikasi mengambil blob PDF dari `dokumen.download_url` dengan header `Authorization: Bearer` dan memicu unduhan dengan nama berkas `dokumen.original_name`

#### Scenario: Gagal mengambil dokumen PDF
- **WHEN** permintaan stream atau unduh PDF gagal (`401`, `403`, `404`, atau gangguan jaringan)
- **THEN** halaman menampilkan pesan error yang sesuai tanpa merusak tampilan detail LHP
