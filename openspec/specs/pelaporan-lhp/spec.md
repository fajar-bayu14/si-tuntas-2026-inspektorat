# pelaporan-lhp Specification

## Purpose

Menampilkan daftar LHP terbit beserta ringkasan temuan/rekomendasi, dan detail temuan dengan rekomendasinya untuk setiap LHP.

## Requirements

### Requirement: Daftar LHP menampilkan data terpaginasi dari API

Halaman `/lhp` SHALL mengambil `GET /pelaporan-penugasan` dan menampilkan nomor LHP, tanggal LHP, judul penugasan, nomor ST, objek pengawasan, jenis penugasan, serta jumlah temuan dan rekomendasi. Pencarian dan pagination SHALL diteruskan sebagai query `search`, `page`, dan `per_page`.

#### Scenario: Memuat halaman pertama
- **WHEN** pengguna membuka `/lhp`
- **THEN** halaman menampilkan LHP dari halaman pertama beserta kontrol pagination

#### Scenario: Mencari LHP
- **WHEN** pengguna mengirim kata kunci pencarian
- **THEN** halaman meminta data dengan `search` dan kembali ke halaman 1

### Requirement: Detail LHP menampilkan temuan dan rekomendasi

Halaman `/lhp/[id]` SHALL mengambil `GET /pelaporan-penugasan/{id}` dan menampilkan info LHP, setiap temuan (judul, uraian, pembuat, tanggal), serta rekomendasi di dalam temuan tersebut. Halaman SHALL menyediakan tautan kembali ke daftar LHP.

#### Scenario: Detail berhasil dimuat
- **WHEN** pengguna membuka detail LHP yang ada
- **THEN** seluruh temuan dan rekomendasi LHP tersebut ditampilkan

### Requirement: Halaman menangani kondisi pemuatan, kosong, dan error

Kedua halaman SHALL menampilkan indikator pemuatan, pesan kosong bila tidak ada data, dan pesan error yang sesuai: `401` menampilkan tautan masuk kembali, `403` menampilkan pesan tanpa akses, dan `404` (detail) menampilkan LHP tidak ditemukan.

#### Scenario: Auditee membuka daftar LHP
- **WHEN** API membalas `403`
- **THEN** halaman menampilkan pesan bahwa pengguna tidak memiliki akses

#### Scenario: Sesi berakhir
- **WHEN** API membalas `401`
- **THEN** halaman menampilkan pesan sesi berakhir dan tombol "Masuk kembali"
