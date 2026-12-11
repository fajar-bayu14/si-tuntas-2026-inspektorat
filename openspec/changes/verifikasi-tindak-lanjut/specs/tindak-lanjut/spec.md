# Spec Delta

## ADDED Requirements

### Requirement: Anev dan Administrator dapat melihat detail tindak lanjut

Halaman `/tindak-lanjut` SHALL menyediakan tampilan detail yang memuat `GET /tindak-lanjut/{id}` untuk peran Anev dan Administrator, menampilkan uraian, status, alasan penolakan, daftar bukti yang dapat diunduh, dan riwayat verifikasi berurutan dari yang terlama.

#### Scenario: Membuka detail
- **WHEN** Anev atau Administrator memilih salah satu tindak lanjut
- **THEN** sistem memuat detail dan menampilkan uraian, status, bukti, serta riwayatnya

#### Scenario: Tindak lanjut tanpa riwayat
- **WHEN** detail tidak memiliki `riwayat`
- **THEN** tampilan riwayat menampilkan pesan bahwa belum ada riwayat verifikasi

#### Scenario: Detail gagal dimuat
- **WHEN** API membalas `401`, `403`, atau `404`
- **THEN** tampilan menampilkan pesan yang sesuai tanpa membuat aplikasi crash

### Requirement: Anev dan Administrator dapat memverifikasi tindak lanjut

Tampilan detail SHALL menyediakan aksi Terima dan Tolak untuk tindak lanjut berstatus `DIKIRIM`, mengirim `POST /tindak-lanjut/{id}/verifikasi` dengan `hasil` bernilai `diterima` atau `ditolak`. Alasan SHALL wajib diisi saat menolak dan maksimal 5000 karakter. Setelah berhasil, status, riwayat, dan daftar dimuat ulang.

#### Scenario: Menerima tindak lanjut
- **WHEN** Anev atau Administrator memilih Terima pada tindak lanjut berstatus `DIKIRIM`
- **THEN** sistem mengirim `hasil: diterima` dan menampilkan status `DITERIMA` beserta riwayat baru

#### Scenario: Menolak dengan alasan
- **WHEN** pengguna memilih Tolak dan mengisi alasan
- **THEN** sistem mengirim `hasil: ditolak` beserta `alasan` dan menampilkan status `DITOLAK` beserta alasan pada data

#### Scenario: Alasan kosong saat menolak
- **WHEN** pengguna memilih Tolak tanpa mengisi alasan
- **THEN** form menampilkan pesan bahwa alasan wajib diisi dan tidak mengirim request

#### Scenario: Status tidak lagi dapat diverifikasi
- **WHEN** API membalas `409` karena status bukan `DIKIRIM`
- **THEN** sistem menampilkan pesan konflik status dan memuat ulang detail

#### Scenario: Peran tidak sesuai
- **WHEN** API membalas `403`
- **THEN** sistem menampilkan pesan bahwa pengguna tidak berhak memverifikasi tindak lanjut tersebut

### Requirement: Aksi verifikasi hanya tersedia untuk peran yang berhak

Aksi verifikasi SHALL hanya ditampilkan untuk pengguna berperan Anev atau Administrator pada tindak lanjut berstatus `DIKIRIM`. Auditee dan status lain MUST NOT menampilkan aksi verifikasi.

#### Scenario: Auditee membuka tindak lanjut
- **WHEN** pengguna berperan Auditee melihat daftar tindak lanjut
- **THEN** tidak ada aksi verifikasi yang ditampilkan

#### Scenario: Tindak lanjut sudah diterima
- **WHEN** tindak lanjut berstatus `DITERIMA` atau `DITOLAK`
- **THEN** detail hanya menampilkan riwayat tanpa aksi verifikasi baru
