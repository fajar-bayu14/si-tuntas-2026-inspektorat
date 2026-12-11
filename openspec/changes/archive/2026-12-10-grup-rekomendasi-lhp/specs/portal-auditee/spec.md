# Spec Delta

## MODIFIED Requirements

### Requirement: Daftar rekomendasi dikelompokkan per LHP

Halaman `/rekomendasi` SHALL mengambil seluruh rekomendasi objek auditee dari `GET /rekomendasi` (seluruh halaman, tanpa pagination server) dan mengelompokkannya per LHP (`pelaporan.id`) dan per temuan (`temuan.id`). Bila auditee memiliki lebih dari satu LHP, halaman SHALL menampilkan daftar LHP terlebih dahulu untuk dipilih sebelum menampilkan detail temuan dan rekomendasi LHP terpilih, disertai navigasi kembali ke daftar LHP. Bila auditee hanya memiliki satu LHP, halaman SHALL langsung menampilkan header LHP (nomor LHP, tanggal LHP, dan `judul_penugasan`) beserta blok per temuan berisi judul dan uraian temuan serta rekomendasi bernomor (`1.1`, `1.2`, dst.), status tindak lanjut, alasan penolakan bila ada, dan aksi Isi/Perbaiki tanpa tahap pemilihan LHP.

#### Scenario: Satu objek memiliki beberapa LHP
- **WHEN** auditee dengan dua LHP atau lebih membuka `/rekomendasi`
- **THEN** halaman menampilkan daftar LHP (`nomor_lhp`, `judul_penugasan`, `tanggal_lhp`, jumlah rekomendasi) tanpa terpotong pagination, dan memilih salah satu LHP akan menampilkan blok temuan serta rekomendasinya beserta tombol kembali ke daftar LHP

#### Scenario: Satu objek hanya memiliki satu LHP
- **WHEN** auditee yang hanya memiliki satu LHP membuka `/rekomendasi`
- **THEN** halaman langsung menampilkan judul LHP / `judul_penugasan` (beserta nomor dan tanggal LHP) dan daftar temuan serta rekomendasinya tanpa layar pemilihan LHP

#### Scenario: Hierarki temuan dan rekomendasi
- **WHEN** satu LHP yang sedang dibuka memiliki beberapa temuan yang masing-masing memiliki rekomendasi
- **THEN** setiap temuan tampil sebagai sub-blok dengan judul dan uraiannya, dan rekomendasinya bernomor `1.1`, `1.2`, `2.1`, dan seterusnya

#### Scenario: Rekomendasi belum ditindaklanjuti
- **WHEN** sebuah rekomendasi memiliki `tindak_lanjut` bernilai `null`
- **THEN** baris tersebut menampilkan status belum diisi dan tombol untuk mengisi tindak lanjut

#### Scenario: Simpan atau perbaiki tindak lanjut pada LHP terpilih
- **WHEN** auditee menyimpan atau memperbaiki tindak lanjut dari dalam LHP yang sedang dibuka
- **THEN** data dimuat ulang untuk memperbarui status dan tampilan tetap berada pada LHP tersebut

#### Scenario: LHP tanpa rekomendasi
- **WHEN** sebuah LHP belum memiliki rekomendasi
- **THEN** LHP tersebut tidak ditampilkan karena `GET /rekomendasi` hanya mengembalikan rekomendasi

#### Scenario: Daftar kosong
- **WHEN** API mengembalikan daftar rekomendasi kosong
- **THEN** halaman menampilkan pesan bahwa belum ada rekomendasi

#### Scenario: Tidak berhak mengakses
- **WHEN** API membalas `403` untuk pengguna bukan Auditee
- **THEN** halaman menampilkan pesan tanpa akses, bukan daftar kosong
