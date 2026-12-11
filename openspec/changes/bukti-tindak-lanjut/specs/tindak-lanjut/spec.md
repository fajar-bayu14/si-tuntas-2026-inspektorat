# Spec Delta

## MODIFIED Requirements

### Requirement: Auditee dapat membuat tindak lanjut

Sistem SHALL menyediakan form isi tindak lanjut yang mengirim `rekomendasi_id`, `uraian` (wajib, maksimal 5000 karakter), dan `bukti[]` opsional ke `POST /tindak-lanjut`, memakai `multipart/form-data` saat menyertakan berkas. Form MUST NOT meminta `tenggat` karena diabaikan server. Setelah berhasil, status rekomendasi berubah menjadi `DIKIRIM` dan daftar dimuat ulang.

#### Scenario: Berhasil membuat tindak lanjut
- **WHEN** auditee mengisi uraian yang valid lalu menyimpan
- **THEN** sistem mengirim `POST /tindak-lanjut` dan menampilkan status `DIKIRIM` pada rekomendasi tersebut

#### Scenario: Rekomendasi sudah punya tindak lanjut
- **WHEN** API membalas `409`
- **THEN** form menampilkan pesan bahwa rekomendasi sudah ditindaklanjuti dan menawarkan muat ulang data

#### Scenario: Validasi gagal
- **WHEN** API membalas `422` atau uraian kosong
- **THEN** form menampilkan pesan kesalahan dan tidak menutup form

#### Scenario: Membuat dengan bukti
- **WHEN** auditee melampirkan satu atau beberapa berkas yang valid lalu menyimpan
- **THEN** sistem mengirim `multipart/form-data` berisi `rekomendasi_id`, `uraian`, dan `bukti[]` dalam satu request, lalu menampilkan status `DIKIRIM` beserta daftar buktinya

#### Scenario: Berkas ditolak server
- **WHEN** API membalas `422` karena tipe, ukuran, atau jumlah berkas tidak valid
- **THEN** form menampilkan pesan validasi dari server dan tetap terbuka tanpa kehilangan uraian yang sudah diketik

### Requirement: Auditee dapat mengubah tindak lanjut

Sistem SHALL menyediakan form ubah yang memuat `uraian` terkini dari `GET /tindak-lanjut/{id}` lalu mengirim perubahannya ke `PUT /tindak-lanjut/{id}`. Berkas baru ditambahkan lewat `POST /tindak-lanjut/{id}/bukti` setelah uraian tersimpan. Perubahan hanya ditawarkan saat status `DIKIRIM` atau `DITOLAK`.

#### Scenario: Berhasil mengubah
- **WHEN** auditee menyimpan perubahan pada tindak lanjut berstatus `DIKIRIM` atau `DITOLAK`
- **THEN** sistem mengirim `PUT /tindak-lanjut/{id}` dan menampilkan data terbaru

#### Scenario: Status tidak mengizinkan
- **WHEN** API membalas `409` karena status sudah berubah
- **THEN** form menampilkan pesan konflik status dan menyegarkan data

#### Scenario: Menambah bukti saat mengubah
- **WHEN** auditee memilih berkas baru pada form ubah berstatus `DIKIRIM`
- **THEN** sistem menyimpan uraian lebih dulu, lalu mengirim berkas baru ke `POST /tindak-lanjut/{id}/bukti`

#### Scenario: Unggah bukti gagal setelah uraian tersimpan
- **WHEN** `PUT` berhasil tetapi unggah berkas gagal
- **THEN** form menampilkan pesan bahwa uraian tersimpan dan bukti gagal diunggah, tanpa mengklaim seluruh perubahan berhasil

### Requirement: Auditee dapat mengirim ulang tindak lanjut ditolak

Sistem SHALL menyediakan aksi kirim ulang untuk tindak lanjut berstatus `DITOLAK` melalui `POST /tindak-lanjut/{id}/kirim-ulang`, dengan `uraian` pengganti dan `bukti[]` tambahan opsional dalam satu request `multipart/form-data`. Setelah berhasil, status kembali `DIKIRIM` dan alasan penolakan tidak lagi ditampilkan.

#### Scenario: Berhasil kirim ulang
- **WHEN** auditee mengirim ulang tindak lanjut berstatus `DITOLAK`
- **THEN** status menjadi `DIKIRIM` dan alasan penolakan dibersihkan

#### Scenario: Status sudah berubah
- **WHEN** API membalas `409`
- **THEN** sistem menampilkan pesan konflik status dan menyegarkan daftar

#### Scenario: Kirim ulang sekaligus perbaikan
- **WHEN** auditee menyunting uraian atau menambahkan berkas pada tindak lanjut berstatus `DITOLAK` lalu menyimpan
- **THEN** sistem mengirim satu request `POST /tindak-lanjut/{id}/kirim-ulang` berisi `uraian` dan `bukti[]`, lalu status menjadi `DIKIRIM`

#### Scenario: Perbaikan ditolak server
- **WHEN** API membalas `422` pada kirim ulang
- **THEN** status tetap `DITOLAK`, form tetap terbuka, dan pesan validasi server ditampilkan

## ADDED Requirements

### Requirement: Berkas bukti dibatasi tipe, ukuran, dan jumlah

Berkas bukti yang dapat dilampirkan SHALL dibatasi pada `pdf`, `doc`, `docx`, `xls`, `xlsx`, `jpg`, `jpeg`, `png`, `zip`, `rar`, dan `7z`, maksimal 25MB per berkas dan maksimal 10 berkas per tindak lanjut. Form SHALL menolak berkas yang melanggar batas sebelum mengirim request, dan tetap menampilkan pesan validasi server bila ditolak.

#### Scenario: Berkas melebihi ukuran
- **WHEN** auditee memilih berkas lebih dari 25MB
- **THEN** berkas tidak ditambahkan ke daftar dan form menampilkan pesan ukuran maksimal

#### Scenario: Tipe berkas tidak didukung
- **WHEN** auditee memilih berkas dengan tipe di luar daftar yang diizinkan
- **THEN** berkas tidak ditambahkan dan form menampilkan tipe yang didukung

#### Scenario: Kuota berkas penuh
- **WHEN** tindak lanjut sudah memiliki 10 berkas
- **THEN** form menonaktifkan pemilihan berkas baru dan menampilkan bahwa jumlah maksimal tercapai

#### Scenario: Server menolak berkas
- **WHEN** API membalas `422` karena tipe, ukuran, atau jumlah berkas
- **THEN** form menampilkan pesan validasi dari server

### Requirement: Auditee dapat menghapus bukti tersimpan

Form SHALL menampilkan bukti tersimpan beserta aksi hapus untuk akun pembuat saat status `DIKIRIM` atau `DITOLAK`, mengirim `DELETE /tindak-lanjut/{id}/bukti/{bukti}` setelah konfirmasi, lalu memperbarui daftar bukti.

#### Scenario: Berhasil menghapus bukti
- **WHEN** pembuat mengonfirmasi hapus pada salah satu bukti
- **THEN** sistem mengirim `DELETE`, menerima `204`, dan berkas hilang dari daftar

#### Scenario: Status tidak mengizinkan
- **WHEN** API membalas `409` karena status sudah berubah
- **THEN** form menampilkan pesan konflik dan memuat ulang detail tindak lanjut

#### Scenario: Bukan pembuat
- **WHEN** pengguna bukan akun pembuat tindak lanjut
- **THEN** aksi hapus bukti tidak ditampilkan

### Requirement: Bukti dapat dilihat dan diunduh oleh peran berhak

Daftar dan form tindak lanjut SHALL menampilkan nama asli dan ukuran setiap bukti, serta aksi unduh yang memakai `GET /tindak-lanjut/{id}/bukti/{bukti}` dengan header `Authorization`. Berkas MUST diunduh sebagai lampiran, bukan dipratinjau. Auditee hanya dapat mengunduh bukti milik objeknya; Anev dan Administrator dapat mengunduh semua bukti.

#### Scenario: Auditee mengunduh bukti
- **WHEN** auditee menekan unduh pada bukti milik objeknya
- **THEN** peramban mengunduh berkas dengan nama aslinya

#### Scenario: Administrator melihat bukti auditee
- **WHEN** Administrator membuka daftar tindak lanjut yang memiliki bukti
- **THEN** berkas tampil dengan nama dan ukuran, dan dapat diunduh tanpa aksi hapus

#### Scenario: Unduh gagal
- **WHEN** endpoint unduh membalas `403` atau `404`
- **THEN** sistem menampilkan pesan bahwa berkas tidak dapat diunduh tanpa membuat aplikasi crash
