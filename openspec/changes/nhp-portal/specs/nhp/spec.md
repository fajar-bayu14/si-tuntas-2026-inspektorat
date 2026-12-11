# Delta Specification: nhp

## ADDED Requirements

### Requirement: Daftar NHP menampilkan data terpaginasi dari API

Halaman `/nhp` SHALL mengambil data dari `GET /nhp` dengan query `search`, `page`, dan `per_page`, serta menampilkan nomor Surat Tugas, tanggal Surat Tugas, judul penugasan, tanggal NHP, objek pengawasan, dan status untuk setiap baris.

#### Scenario: Memuat daftar NHP

- **WHEN** pengguna terautentikasi membuka `/nhp`
- **THEN** halaman menampilkan NHP dari halaman pertama beserta kontrol pagination

#### Scenario: Mencari NHP

- **WHEN** pengguna mengirim kata kunci pencarian
- **THEN** halaman meminta data dengan `search` dan kembali ke halaman 1

#### Scenario: Cakupan data mengikuti peran

- **WHEN** Auditee membuka `/nhp`
- **THEN** halaman hanya menampilkan NHP yang dikembalikan backend untuk objek pengawasannya, tanpa filter tambahan di frontend

### Requirement: Status NHP ditampilkan dengan label yang jelas

Setiap baris SHALL memakai `has_tanggapan`, `is_dianggap_setuju`, `is_tenggat_expired`, `can_kirim_tanggapan`, dan `status_label` dari backend untuk menentukan badge: "Tanggapan Terkirim", "Dianggap Disetujui", "Sisa N Hari Kerja", atau label status apa adanya.

#### Scenario: NHP sudah ditanggapi

- **WHEN** baris memiliki `has_tanggapan` bernilai `true`
- **THEN** baris menampilkan badge "Tanggapan Terkirim"

#### Scenario: Tenggat tanggapan berakhir

- **WHEN** baris memiliki `is_dianggap_setuju` atau `is_tenggat_expired` bernilai `true`
- **THEN** baris menampilkan badge "Dianggap Disetujui"

### Requirement: Detail NHP menampilkan informasi dan dokumen resmi

Halaman `/nhp/[id]` SHALL mengambil `GET /nhp/{id}` dan menampilkan informasi penugasan, status pelaporan, tanggal NHP, tenggat tanggapan, catatan terakhir, dokumen NHP, serta Berita Acara bila tersedia.

#### Scenario: Detail berhasil dimuat

- **WHEN** pengguna membuka detail NHP yang ada
- **THEN** seluruh informasi penugasan dan dokumen yang tersedia ditampilkan

#### Scenario: Menangani akses dan data tidak ditemukan

- **WHEN** API mengembalikan `401`, `403`, atau `404`
- **THEN** halaman menampilkan pesan yang sesuai tanpa crash, dan `401` menyediakan tautan masuk kembali

### Requirement: Pratinjau dan unduh dokumen PDF NHP

Tombol pratinjau dan unduh SHALL mengambil blob PDF memakai header `Authorization: Bearer` dan `Accept: application/pdf` dari `stream_url` atau `download_url`, lalu menampilkan object URL di dialog atau memicu unduhan dengan `original_name`. Object URL SHALL di-`revoke` saat dialog ditutup dan saat komponen unmount.

#### Scenario: Pratinjau PDF dibuka

- **WHEN** pengguna menekan tombol pratinjau pada dokumen NHP atau Berita Acara
- **THEN** aplikasi menampilkan PDF di dalam dialog pratinjau

#### Scenario: Gagal mengambil dokumen

- **WHEN** permintaan PDF gagal karena `401`, `403`, `404`, atau jaringan
- **THEN** halaman menampilkan pesan error tanpa merusak tampilan detail

### Requirement: Auditee dapat mengirim tanggapan NHP

Saat `can_kirim_tanggapan` bernilai `true`, halaman SHALL menampilkan aksi "Kirim Tanggapan" yang membuka dialog berisi berkas `file_tanggapan` wajib berformat PDF maksimal 20MB dan `catatan` opsional, lalu mengirim `POST /nhp/{id}/tanggapan` sebagai multipart.

#### Scenario: Tanggapan berhasil dikirim

- **WHEN** Auditee mengirim berkas PDF yang valid
- **THEN** dialog ditutup, form direset, dan detail dimuat ulang sehingga tanggapan serta status terbaru tampil

#### Scenario: Tenggat berakhir atau sudah ditanggapi

- **WHEN** API mengembalikan `409`
- **THEN** dialog menampilkan pesan bahwa batas waktu tanggapan telah berakhir atau NHP sudah ditanggapi

#### Scenario: Validasi berkas gagal

- **WHEN** berkas bukan PDF, melebihi 20MB, atau API mengembalikan `422`
- **THEN** dialog menampilkan pesan validasi dan tidak menutup form

#### Scenario: Pengguna tidak berhak menanggapi

- **WHEN** `can_kirim_tanggapan` bernilai `false`
- **THEN** halaman tidak menampilkan aksi kirim tanggapan, tetapi tetap menampilkan tanggapan yang sudah ada atau banner tenggat berakhir
