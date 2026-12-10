# Spec Delta

## ADDED Requirements

### Requirement: Auditee dapat membuat tindak lanjut

Sistem SHALL menyediakan form isi tindak lanjut yang mengirim `rekomendasi_id`, `uraian` (wajib, maksimal 5000 karakter), dan `tenggat` (opsional) ke `POST /tindak-lanjut`. Setelah berhasil, status rekomendasi berubah menjadi `DIKIRIM` dan daftar dimuat ulang.

#### Scenario: Berhasil membuat tindak lanjut
- **WHEN** auditee mengisi uraian yang valid lalu menyimpan
- **THEN** sistem mengirim `POST /tindak-lanjut` dan menampilkan status `DIKIRIM` pada rekomendasi tersebut

#### Scenario: Rekomendasi sudah punya tindak lanjut
- **WHEN** API membalas `409`
- **THEN** form menampilkan pesan bahwa rekomendasi sudah ditindaklanjuti dan menawarkan muat ulang data

#### Scenario: Validasi gagal
- **WHEN** API membalas `422` atau uraian kosong
- **THEN** form menampilkan pesan kesalahan dan tidak menutup form

### Requirement: Auditee dapat mengubah tindak lanjut

Sistem SHALL menyediakan form ubah yang memuat `uraian` dan `tenggat` terkini dari `GET /tindak-lanjut/{id}` lalu mengirim perubahannya ke `PUT /tindak-lanjut/{id}`. Perubahan hanya ditawarkan saat status `DIKIRIM` atau `DITOLAK`.

#### Scenario: Berhasil mengubah
- **WHEN** auditee menyimpan perubahan pada tindak lanjut berstatus `DIKIRIM` atau `DITOLAK`
- **THEN** sistem mengirim `PUT /tindak-lanjut/{id}` dan menampilkan data terbaru

#### Scenario: Status tidak mengizinkan
- **WHEN** API membalas `409` karena status sudah berubah
- **THEN** form menampilkan pesan konflik status dan menyegarkan data

### Requirement: Auditee dapat menghapus tindak lanjut

Sistem SHALL menyediakan aksi hapus dengan konfirmasi untuk tindak lanjut berstatus `DIKIRIM` atau `DITOLAK`, mengirim `DELETE /tindak-lanjut/{id}`, lalu memuat ulang daftar.

#### Scenario: Berhasil menghapus
- **WHEN** auditee mengonfirmasi hapus pada tindak lanjut yang boleh dihapus
- **THEN** sistem mengirim `DELETE`, menerima `204`, dan rekomendasi kembali berstatus belum diisi

#### Scenario: Batal menghapus
- **WHEN** auditee membatalkan konfirmasi
- **THEN** tidak ada permintaan yang dikirim dan data tidak berubah

### Requirement: Auditee dapat mengirim ulang tindak lanjut ditolak

Sistem SHALL menyediakan aksi kirim ulang untuk tindak lanjut berstatus `DITOLAK` melalui `POST /tindak-lanjut/{id}/kirim-ulang`. Setelah berhasil, status kembali `DIKIRIM` dan alasan penolakan tidak lagi ditampilkan.

#### Scenario: Berhasil kirim ulang
- **WHEN** auditee mengirim ulang tindak lanjut berstatus `DITOLAK`
- **THEN** status menjadi `DIKIRIM` dan alasan penolakan dibersihkan

#### Scenario: Status sudah berubah
- **WHEN** API membalas `409`
- **THEN** sistem menampilkan pesan konflik status dan menyegarkan daftar

### Requirement: Aksi daftar tindak lanjut mengikuti status

Daftar `/tindak-lanjut` SHALL menampilkan aksi Ubah dan Hapus untuk status `DIKIRIM` atau `DITOLAK`, serta aksi Kirim Ulang khusus status `DITOLAK`. Status lain MUST NOT menampilkan aksi tulis.

#### Scenario: Tindak lanjut diterima
- **WHEN** baris memiliki status `DITERIMA`
- **THEN** tidak ada aksi tulis yang ditampilkan

#### Scenario: Sesi berakhir saat menyimpan
- **WHEN** API membalas `401` pada salah satu aksi
- **THEN** sistem menampilkan pesan sesi berakhir dan menyediakan tautan masuk kembali
