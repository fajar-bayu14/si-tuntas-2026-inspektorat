# Daftar Endpoint API SI-Tuntas

Dokumen ini untuk agent/AI yang perlu mengambil atau mengirim data SI-Tuntas tanpa menebak kontrak API. Backend adalah aplikasi Laravel e-audit-2026 (Sanctum), frontend SI-Tuntas hanya memanggilnya lewat HTTP.

- Base URL default: `http://localhost:8000/api`
- Base URL diatur lewat env `NEXT_PUBLIC_API_URL` (lihat `.env.local`)
- Semua response berformat JSON; request unggah berkas memakai `multipart/form-data`
- Semua ID berupa UUID
- Waktu berformat ISO 8601 (`created_at`, `updated_at`, `tenggat`, `verified_at`)
- Kecuali `tanggal_lhp` yang berformat `dd/mm/yyyy` mengikuti halaman internal

## Autentikasi

Gunakan header berikut di semua endpoint yang butuh login:

```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

`Accept: application/json` wajib. Tanpa header itu, request tanpa token bisa diarahkan (302) ke halaman login HTML, bukan mengembalikan 401 JSON.

Token Sanctum disimpan frontend di `localStorage` bila "Remember me" dicentang, atau di `sessionStorage` bila tidak. Key penyimpanannya `si-tuntas.token`.

### Peran yang boleh login

SI-Tuntas hanya dapat diakses oleh role portal berikut:

- Objek Pemeriksaan (auditee)
- Anev
- Administrator
- Super Admin

`Super Admin` diperlakukan sama seperti `Administrator`: akses data dan batasan tulisannya identik, tanpa kekuatan tambahan. Role lain di luar daftar ini ditolak dengan `403`.

## Ringkasan Endpoint

| Method | Path | Auth | Akses | Keterangan |
| --- | --- | --- | --- | --- |
| GET | `/captcha` | Tidak | Semua | Ambil captcha login |
| POST | `/login` | Tidak | Semua | Login, dapat token |
| POST | `/logout` | Ya | Semua | Hapus token aktif |
| GET | `/me` | Ya | Semua | Profil user saat ini |
| GET | `/tindak-lanjut` | Ya | Semua | Daftar tindak lanjut |
| POST | `/tindak-lanjut` | Ya | Auditee | Buat tindak lanjut, boleh lampirkan `bukti[]` |
| GET | `/tindak-lanjut/{id}` | Ya | Semua | Detail tindak lanjut beserta bukti dan riwayat |
| PUT | `/tindak-lanjut/{id}` | Ya | Auditee | Ubah tindak lanjut |
| DELETE | `/tindak-lanjut/{id}` | Ya | Auditee | Hapus tindak lanjut beserta berkas bukti |
| POST | `/tindak-lanjut/{id}/verifikasi` | Ya | Anev, Administrator | Terima atau tolak |
| POST | `/tindak-lanjut/{id}/kirim-ulang` | Ya | Auditee | Kirim ulang, boleh sekaligus perbaiki uraian dan bukti |
| POST | `/tindak-lanjut/{id}/bukti` | Ya | Auditee | Tambah berkas bukti |
| GET | `/tindak-lanjut/{id}/bukti/{bukti}` | Ya | Semua | Unduh berkas bukti |
| DELETE | `/tindak-lanjut/{id}/bukti/{bukti}` | Ya | Auditee | Hapus berkas bukti |
| GET | `/pelaporan-penugasan` | Ya | Auditee (objeknya), Anev, Administrator | Daftar LHP terbit berarsip aktif |
| GET | `/pelaporan-penugasan/{id}` | Ya | Auditee (objeknya), Anev, Administrator | Detail LHP, dokumen, temuan, rekomendasi |
| GET | `/pelaporan-penugasan/{id}/dokumen/stream` | Ya | Auditee (objeknya), Anev, Administrator | Pratinjau PDF LHP resmi (inline) |
| GET | `/pelaporan-penugasan/{id}/dokumen/unduh` | Ya | Auditee (objeknya), Anev, Administrator | Unduh PDF LHP resmi (attachment) |
| GET | `/rekomendasi` | Ya | Auditee | Daftar rekomendasi objek beserta status tindak lanjut |
| GET | `/nhp` | Ya | Auditee (objeknya), Anev, Administrator | Daftar NHP yang sudah disampaikan ke objek |
| GET | `/nhp/{id}` | Ya | Auditee (objeknya), Anev, Administrator | Detail NHP, Berita Acara, dan tanggapan |
| GET | `/nhp/{id}/dokumen/stream` | Ya | Auditee (objeknya), Anev, Administrator | Pratinjau PDF NHP resmi (inline) |
| GET | `/nhp/{id}/dokumen/unduh` | Ya | Auditee (objeknya), Anev, Administrator | Unduh PDF NHP resmi (attachment) |
| GET | `/nhp/{id}/berita-acara/stream` | Ya | Auditee (objeknya), Anev, Administrator | Pratinjau PDF Berita Acara NHP (inline) |
| GET | `/nhp/{id}/berita-acara/unduh` | Ya | Auditee (objeknya), Anev, Administrator | Unduh PDF Berita Acara NHP (attachment) |
| POST | `/nhp/{id}/tanggapan` | Ya | Auditee (objeknya) | Kirim surat tanggapan NHP, sekali saja |
| GET | `/nhp/{id}/tanggapan/stream` | Ya | Auditee (objeknya), Anev, Administrator | Pratinjau PDF tanggapan NHP (inline) |
| GET | `/nhp/{id}/tanggapan/unduh` | Ya | Auditee (objeknya), Anev, Administrator | Unduh PDF tanggapan NHP (attachment) |

Semua path di atas relatif terhadap base URL, misalnya `http://localhost:8000/api/login`. Di seluruh endpoint, `Super Admin` mengikuti akses `Administrator`.

## Ambil Captcha

`GET /captcha`

Endpoint publik untuk mengambil captcha login. Tidak butuh token.

Response `200`:

```json
{
  "key": "$2y$12$...",
  "img": "data:image/jpeg;base64,..."
}
```

Tampilkan `img` sebagai gambar, lalu kirim `key` bersama jawaban yang terlihat pada gambar saat login. Captcha hanya dapat dipakai satu kali dan kedaluwarsa setelah 120 detik. Ambil captcha baru setelah setiap login gagal.

## 1. Login

`POST /login`

Body:

```json
{
  "login": "email-atau-username-atau-nip",
  "password": "kata-sandi",
  "captcha_key": "key-dari-GET-/captcha",
  "captcha": "jawaban-captcha"
}
```

Field `login` menerima email, username, atau NIP. `captcha_key` dan `captcha` wajib diambil dari endpoint captcha.

Response `200`:

```json
{
  "token": "1|xxxxxxxxxxxxxxxxxxxxxxxx",
  "user": {
    "id": "uuid",
    "nama_lengkap": "Nama Pengguna",
    "username": "username",
    "email": "user@example.com",
    "roles": ["Auditee"],
    "objek_pengawasan_id": "uuid-atau-null"
  }
}
```

Error:

- `401` `{"message": "Kredensial tidak valid."}`
- `403` akun nonaktif atau peran tidak diizinkan
- `422` validasi gagal (kredensial atau captcha wajib), captcha salah, kedaluwarsa, atau sudah dipakai

## 2. Profil Saat Ini

`GET /me`

Response `200`:

```json
{
  "user": {
    "id": "uuid",
    "nama_lengkap": "Nama Pengguna",
    "username": "username",
    "email": "user@example.com",
    "roles": ["Auditee"],
    "objek_pengawasan_id": "uuid-atau-null"
  }
}
```

## 3. Logout

`POST /logout`

Menghapus token yang sedang dipakai.

Response `200`:

```json
{ "message": "Berhasil logout." }
```

## 4. Daftar Tindak Lanjut

`GET /tindak-lanjut`

- Auditee: hanya tindak lanjut milik objek pengawasannya
- Anev/Administrator/Super Admin: semua data
- Urutan: terbaru lebih dulu

Response `200`:

```json
{
  "data": [
    {
      "id": "uuid",
      "rekomendasi_id": "uuid",
      "uraian": "Uraian tindak lanjut",
      "status": "DIKIRIM",
      "tenggat": "2026-12-31T00:00:00.000000Z",
      "created_by": "uuid",
      "verified_by": null,
      "verified_at": null,
      "alasan_penolakan": null,
      "created_at": "2026-12-10T00:00:00.000000Z",
      "updated_at": "2026-12-10T00:00:00.000000Z",
      "bukti": [
        {
          "id": "uuid",
          "tindak_lanjut_id": "uuid",
          "file_path": "bukti_tindak_lanjut/2026/12/uuid.enc",
          "original_name": "bukti.png",
          "mime_type": "image/png",
          "file_size": 102400,
          "file_hash": "sha256",
          "uploaded_by": "uuid",
          "is_encrypted": true,
          "created_at": "2026-12-10T00:00:00.000000Z",
          "updated_at": "2026-12-10T00:00:00.000000Z",
          "download_url": "http://localhost:8000/api/tindak-lanjut/<id>/bukti/<bukti_id>"
        }
      ],
      "rekomendasi": {
        "id": "uuid",
        "temuan_id": "uuid",
        "uraian_rekomendasi": "Uraian rekomendasi",
        "temuan": {
          "id": "uuid",
          "pelaporan_penugasan_id": "uuid",
          "judul_temuan": "Judul temuan",
          "uraian": "Uraian temuan",
          "pelaporan_penugasan": {
            "id": "uuid",
            "rencana_penugasan_id": "uuid",
            "status": "DRAFT_NHP",
            "nomor_lhp": null,
            "rencana_penugasan": {
              "id": "uuid",
              "objek_pengawasan_id": "uuid",
              "judul_rencana_penugasan": "Judul penugasan",
              "objek_pengawasan": {
                "id": "uuid",
                "kode": "KODE",
                "nama": "Nama Objek Pengawasan"
              }
            }
          }
        }
      }
    }
  ]
}
```

Nama relasi mengikuti model Laravel: `rekomendasi`, `temuan`, `pelaporan_penugasan`, `rencana_penugasan`, `objek_pengawasan`. Setiap model dikembalikan dengan seluruh kolomnya; contoh di atas hanya kolom penting.

Catatan berkas bukti: setiap item `bukti` memuat `download_url`. Berkas tidak dapat dipratinjau di browser; tautan itu selalu mengunduh. `file_path`, `file_hash`, dan `is_encrypted` adalah metadata internal dan tidak perlu ditampilkan di UI.

Status yang mungkin:

- `DIKIRIM`
- `MENUNGGU_VERIFIKASI` (belum dipakai backend saat ini)
- `DITERIMA`
- `DITOLAK`

## 5. Detail Tindak Lanjut

`GET /tindak-lanjut/{id}`

Response `200`: satu item seperti pada daftar, ditambah `riwayat[]` berurutan dari peristiwa terlama. `404` jika tidak ada. Auditee mendapat `403` jika data bukan milik objek pengawasannya.

`riwayat` mencatat setiap verifikasi dan pengiriman ulang, sehingga alasan penolakan lama tetap tersedia meskipun `alasan_penolakan` pada data utama sudah dikosongkan:

```json
"riwayat": [
  {
    "id": "uuid",
    "tindak_lanjut_id": "uuid",
    "status": "DITOLAK",
    "alasan": "Bukti kurang jelas.",
    "aktor_id": "uuid",
    "created_at": "2026-12-10T00:00:00.000000Z",
    "updated_at": "2026-12-10T00:00:00.000000Z",
    "aktor": { "id": "uuid", "nama_lengkap": "Nama Pemeriksa" }
  },
  {
    "id": "uuid",
    "tindak_lanjut_id": "uuid",
    "status": "DIKIRIM",
    "alasan": null,
    "aktor_id": "uuid",
    "created_at": "2026-12-10T00:05:00.000000Z",
    "updated_at": "2026-12-10T00:05:00.000000Z",
    "aktor": { "id": "uuid", "nama_lengkap": "Nama Auditee" }
  }
]
```

Nilai `riwayat[].status`: `DITERIMA`, `DITOLAK`, atau `DIKIRIM`.

## 6. Buat Tindak Lanjut

`POST /tindak-lanjut`

Hanya Objek Pemeriksaan (auditee). Kirim sebagai `multipart/form-data` bila menyertakan berkas.

Body:

| Field | Wajib | Keterangan |
| --- | --- | --- |
| `rekomendasi_id` | Ya | UUID rekomendasi milik objek pengawasan |
| `uraian` | Ya | Teks, maksimal 5000 karakter |
| `bukti[]` | Tidak | Berkas bukti, maksimal 10 berkas |
| `tenggat` | Tidak | Diabaikan server |

Berkas `bukti[]` yang diterima: `pdf`, `doc`, `docx`, `xls`, `xlsx`, `jpg`, `jpeg`, `png`, `zip`, `rar`, `7z`; maksimal 25MB per berkas. Tipe berkas diperiksa dari isi, bukan dari nama.

Response `201`:

```json
{ "data": { "id": "uuid", "rekomendasi_id": "uuid", "uraian": "...", "status": "DIKIRIM", "bukti": [] } }
```

Error:

- `403` bukan auditee, akun belum terhubung objek pengawasan, atau rekomendasi milik objek lain
- `409` rekomendasi sudah punya tindak lanjut
- `422` validasi gagal, termasuk tipe atau ukuran berkas

Satu rekomendasi hanya boleh punya satu tindak lanjut.

## 7. Ubah Tindak Lanjut

`PUT /tindak-lanjut/{id}`

Hanya auditee dan hanya saat status `DIKIRIM` atau `DITOLAK`, serta hanya oleh akun pembuatnya.

Body:

```json
{
  "uraian": "Uraian baru",
  "tenggat": "2026-12-31"
}
```

`tenggat` diabaikan server. Response `200`: `{ "data": { ... } }`

Error:

- `403` bukan auditee, bukan pembuat, atau bukan data miliknya
- `409` status tidak mengizinkan perubahan

## 8. Hapus Tindak Lanjut

`DELETE /tindak-lanjut/{id}`

Hanya auditee, hanya oleh akun pembuat, dan hanya saat status `DIKIRIM` atau `DITOLAK`. Seluruh berkas bukti ikut dihapus dari penyimpanan.

Response `204` tanpa body.

Error: `403` atau `409` dengan aturan yang sama seperti ubah.

## 9. Verifikasi Tindak Lanjut

`POST /tindak-lanjut/{id}/verifikasi`

Hanya Anev atau Administrator. Hanya saat status `DIKIRIM`.

Body:

```json
{
  "hasil": "diterima",
  "alasan": "Wajib diisi jika hasil ditolak"
}
```

Nilai `hasil`: `diterima` atau `ditolak`. `alasan` wajib saat `ditolak`, maksimal 5000 karakter.

Response `200`: `{ "data": { ... } }` dengan status `DITERIMA` atau `DITOLAK`, plus `verified_by` dan `verified_at`. Setiap verifikasi menambah satu baris `riwayat` yang dapat dibaca lewat detail.

Error:

- `403` peran tidak sesuai
- `409` status bukan `DIKIRIM`
- `422` validasi gagal

## 10. Kirim Ulang Tindak Lanjut

`POST /tindak-lanjut/{id}/kirim-ulang`

Hanya auditee, hanya oleh akun pembuat, dan hanya saat status `DITOLAK`. Status kembali ke `DIKIRIM`, sedangkan `alasan_penolakan`, `verified_by`, dan `verified_at` dikosongkan. Alasan penolakan sebelumnya tetap tersimpan di `riwayat`.

Perbaikan dapat dikirim sekaligus dalam request ini. Kirim sebagai `multipart/form-data` bila menyertakan berkas.

Body (opsional):

| Field | Wajib | Keterangan |
| --- | --- | --- |
| `uraian` | Tidak | Uraian pengganti, maksimal 5000 karakter |
| `bukti[]` | Tidak | Berkas tambahan, aturan sama seperti buat tindak lanjut |

Response `200`: `{ "data": { ... } }` beserta `bukti` dan `riwayat`.

Error: `403` bukan pembuat atau data milik objek lain, `409` status bukan `DITOLAK`, `422` validasi gagal.

## 11. Tambah Bukti Tindak Lanjut

`POST /tindak-lanjut/{id}/bukti`

Hanya auditee, hanya oleh akun pembuat, dan hanya saat status `DIKIRIM` atau `DITOLAK`.

Body `multipart/form-data`:

| Field | Wajib | Keterangan |
| --- | --- | --- |
| `bukti[]` | Ya | Minimal 1 berkas, maksimal 10 berkas per request |

Jumlah total berkas pada satu tindak lanjut dibatasi 10. Aturan tipe dan ukuran sama seperti buat tindak lanjut.

Response `201`: `{ "data": { ... } }` dengan daftar `bukti` terbaru.

Error: `403`, `409` status tidak mengizinkan, `422` validasi gagal atau jumlah berkas melebihi batas.

## 12. Hapus Bukti Tindak Lanjut

`DELETE /tindak-lanjut/{id}/bukti/{bukti}`

Hanya auditee, hanya oleh akun pembuat, dan hanya saat status `DIKIRIM` atau `DITOLAK`. Berkas fisik ikut dihapus.

Response `204` tanpa body. `404` bila `bukti` bukan milik tindak lanjut tersebut. Error: `403` atau `409`.

## 13. Unduh Bukti Tindak Lanjut

`GET /tindak-lanjut/{id}/bukti/{bukti}`

Akses sama seperti detail: auditee hanya untuk objek pengawasannya, Anev/Administrator/Super Admin untuk semua.

Response `200` berupa isi berkas dengan header:

- `Content-Type: application/octet-stream`
- `Content-Disposition: attachment`
- `X-Content-Type-Options: nosniff`

Gunakan `bukti[].download_url` dari detail atau daftar. Peramban akan mengunduh berkas, bukan menampilkannya. Jangan membuat tautan langsung ke `file_path`; berkas tersimpan terenkripsi dan hanya bisa diunduh lewat endpoint ini.

Error: `403` beda objek pengawasan, `404` bila `bukti` bukan milik tindak lanjut tersebut.

## 14. Daftar Pelaporan LHP Terbit

`GET /pelaporan-penugasan`

Dapat diakses Auditee, Anev, Administrator, dan Super Admin. Untuk Auditee, daftar dibatasi pada pelaporan dari objek pengawasannya sendiri; Auditee tanpa `objek_pengawasan_id` mendapat `403`.

Hanya mengembalikan pelaporan berstatus `LHP_TERBIT`, rencana penugasannya `ACCEPTED`, dan memiliki arsip LHP berstatus `AKTIF`.

Query parameter (opsional):

- `search`: mencocokkan nomor LHP, judul penugasan, nomor ST, atau nama objek pengawasan
- `page`: halaman, default `1`
- `per_page`: jumlah per halaman, default `10`, minimum `5`, maksimum `50`

Response `200`:

```json
{
  "current_page": 1,
  "data": [
    {
      "id": "uuid",
      "rencana_penugasan_id": "uuid",
      "nomor_lhp": "LHP-001",
      "tanggal_lhp": "01/12/2026",
      "judul_penugasan": "Audit Kinerja",
      "no_st": "ST-001/2026",
      "objek_pengawasan": "NAMA OBJEK",
      "jenis_penugasan": "Audit Kinerja",
      "temuan_count": 3,
      "rekomendasi_count": 7
    }
  ],
  "first_page_url": "...",
  "from": 1,
  "last_page": 1,
  "last_page_url": "...",
  "links": [],
  "next_page_url": null,
  "path": "...",
  "per_page": 10,
  "prev_page_url": null,
  "to": 1,
  "total": 1
}
```

Pakai `id` pelaporan ini pada endpoint detail di bawah.

## 15. Detail LHP, Temuan, dan Rekomendasi

`GET /pelaporan-penugasan/{id}`

Dapat diakses Auditee (hanya objeknya), Anev, dan Administrator. Pelaporan yang belum `LHP_TERBIT`, rencananya belum `ACCEPTED`, atau milik objek lain mendapat `403`; pelaporan tanpa arsip LHP `AKTIF` dan id yang tidak ada mendapat `404`.

Response `200`:

```json
{
  "pelaporan": {
    "id": "uuid",
    "rencana_penugasan_id": "uuid",
    "nomor_lhp": "LHP-001",
    "tanggal_lhp": "01/12/2026",
    "judul_penugasan": "Audit Kinerja",
    "no_st": "ST-001/2026",
    "objek_pengawasan": "NAMA OBJEK",
    "jenis_penugasan": "Audit Kinerja"
  },
  "dokumen": {
    "original_name": "LHP_final_ttd.pdf",
    "versi": 1,
    "tanggal_surat": "01/12/2026",
    "is_signed": true,
    "stream_url": "http://localhost:8000/api/pelaporan-penugasan/<id>/dokumen/stream",
    "download_url": "http://localhost:8000/api/pelaporan-penugasan/<id>/dokumen/unduh"
  },
  "temuan": [
    {
      "id": "uuid",
      "judul_temuan": "Judul temuan",
      "uraian": "Uraian temuan",
      "created_by": "Nama Pengguna",
      "created_at": "01/12/2026 10:00",
      "rekomendasi": [
        {
          "id": "uuid",
          "uraian_rekomendasi": "Uraian rekomendasi",
          "created_by": "Nama Pengguna",
          "created_at": "01/12/2026 10:05",
          "tindak_lanjut": {
            "id": "uuid",
            "status": "DITOLAK",
            "alasan_penolakan": "Bukti belum lengkap."
          }
        }
      ]
    }
  ]
}
```

`dokumen` berasal dari arsip LHP berstatus `AKTIF`. `original_name` adalah nama berkas asli, `versi` adalah versi arsip, `is_signed` menandai berkas resmi bertanda tangan, dan `stream_url`/`download_url` adalah URL siap pakai untuk pratinjau dan unduhan. Jangan menyusun URL sendiri.

Endpoint ini hanya untuk menampilkan. Tidak ada endpoint tulis temuan/rekomendasi; pengelolaannya tetap di web internal Anev.

`tindak_lanjut` pada setiap rekomendasi berisi `{ id, status, alasan_penolakan }` atau `null` bila belum diisi. Status yang mungkin: `DIKIRIM`, `MENUNGGU_VERIFIKASI`, `DITERIMA`, `DITOLAK`.

## 16. Daftar Rekomendasi Objek Pemeriksaan

`GET /rekomendasi`

Hanya Objek Pemeriksaan (auditee). Anev/Administrator/Super Admin `403`, akun auditee tanpa `objek_pengawasan_id` juga `403`.

Mengembalikan **seluruh** rekomendasi milik objek pengawasan pengguna dari pelaporan berstatus `LHP_TERBIT` dan rencana `ACCEPTED`, termasuk yang sudah maupun belum punya tindak lanjut. Bentuknya satu daftar datar, tidak dikelompokkan per LHP.

Query parameter (opsional): `page` dan `per_page` (default `10`, minimum `5`, maksimum `50`).

Urutan: `tanggal_lhp` terbaru, lalu urutan temuan, lalu urutan rekomendasi. Rekomendasi dari LHP yang sama selalu bersebelahan, jadi frontend bisa menyisipkan header grup berdasarkan perubahan `pelaporan.id`.

Response `200`:

```json
{
  "current_page": 1,
  "data": [
    {
      "id": "uuid",
      "uraian_rekomendasi": "Uraian rekomendasi",
      "temuan": {
        "id": "uuid",
        "judul_temuan": "Judul temuan",
        "uraian": "Uraian temuan"
      },
      "pelaporan": {
        "id": "uuid",
        "nomor_lhp": "LHP-001",
        "tanggal_lhp": "01/12/2026",
        "judul_penugasan": "Audit Kinerja"
      },
      "tindak_lanjut": {
        "id": "uuid",
        "status": "DITOLAK",
        "alasan_penolakan": "Bukti belum lengkap."
      }
    }
  ],
  "first_page_url": "...",
  "from": 1,
  "last_page": 1,
  "last_page_url": "...",
  "links": [],
  "next_page_url": null,
  "path": "...",
  "per_page": 10,
  "prev_page_url": null,
  "to": 1,
  "total": 1
}
```

- `tindak_lanjut` bernilai `null` bila rekomendasi belum diisi.
- Pakai `id` rekomendasi sebagai `rekomendasi_id` saat `POST /tindak-lanjut`.
- Jangan mengirim `POST /tindak-lanjut` bila `tindak_lanjut` sudah terisi; endpoint itu akan membalas `409` (satu rekomendasi hanya boleh punya satu tindak lanjut). Untuk status `DITOLAK`, gunakan `POST /tindak-lanjut/{id}/kirim-ulang` dengan `id` dari `tindak_lanjut.id`.
- Bukti tindak lanjut tidak bisa dipratinjau. Selalu pakai `bukti[].download_url`, jangan menyusun URL sendiri. Unggah berkas memakai `multipart/form-data`, bukan JSON.
- `alasan_penolakan` dikosongkan setelah kirim ulang. Riwayat penolakan ada di `riwayat[]` pada detail tindak lanjut.
- `kirim-ulang`, ubah, dan hapus hanya boleh oleh akun pembuat tindak lanjut, bukan sekadar akun lain pada objek yang sama.
- Status `MENUNGGU_VERIFIKASI` belum dipakai backend; abaikan nilai itu.

## 17. Pratinjau dan Unduh Berkas PDF LHP

> Menunggu deploy change `api-lhp-dokumen-pdf` di backend e-audit-2026. Sampai backend terpasang, endpoint di bagian ini belum aktif.

`GET /pelaporan-penugasan/{id}/dokumen/stream`

Mengirim berkas PDF LHP resmi secara inline untuk ditampilkan di peramban. Akses sama seperti detail: Auditee hanya untuk objeknya, Anev/Administrator/Super Admin untuk semua. Pelaporan harus `LHP_TERBIT`, rencana `ACCEPTED`, dan memiliki arsip LHP `AKTIF`.

Response `200`:

- `Content-Type: application/pdf`
- `Content-Disposition: inline; filename="..."`

`GET /pelaporan-penugasan/{id}/dokumen/unduh`

Mengirim berkas yang sama sebagai lampiran.

Response `200`:

- `Content-Type: application/pdf`
- `Content-Disposition: attachment; filename="..."`

Kedua endpoint memakai `Cache-Control: no-store, no-cache, must-revalidate`. Error: `401` tanpa token, `403` role atau objek tidak berhak atau LHP belum terbit, `404` arsip LHP tidak ada.

Pratinjau tidak bisa memakai URL API langsung sebagai `src` karena header `Authorization` tidak ikut pada `<iframe>` atau `<embed>`. Ambil berkas dengan `fetch` ber-Bearer, jadikan blob, lalu pakai object URL:

```ts
const response = await fetch(dokumen.stream_url, {
  headers: {
    Authorization: `Bearer ${token}`,
    Accept: "application/pdf",
  },
})
const blob = await response.blob()
const objectUrl = URL.createObjectURL(blob)
// pasang objectUrl ke <iframe src>, lalu URL.revokeObjectURL(objectUrl) saat unmount
```

Untuk tombol unduh, ambil `dokumen.download_url` dengan cara yang sama lalu picu unduhan dari blob. Gunakan `dokumen.original_name` sebagai nama berkas.

## 18. Daftar NHP

`GET /nhp`

Dapat diakses Auditee, Anev, Administrator, dan Super Admin. Auditee hanya melihat NHP milik objek pengawasannya sendiri; Auditee tanpa `objek_pengawasan_id` mendapat `403`.

Hanya mengembalikan NHP yang sudah resmi disampaikan ke objek pemeriksaan, yaitu pelaporan yang sudah mencapai `NHP_DISAMPAIKAN` atau tahap LHP setelahnya, rencana penugasannya `ACCEPTED`, dan memiliki arsip NHP berstatus `AKTIF`. NHP yang masih disusun, direviu, atau menunggu tanda tangan tidak muncul.

Query parameter (opsional):

- `search`: mencocokkan nomor ST atau judul penugasan
- `page`: halaman, default `1`
- `per_page`: jumlah per halaman, default `10`, minimum `5`, maksimum `50`

Response `200`:

```json
{
  "current_page": 1,
  "data": [
    {
      "id": "uuid",
      "rencana_penugasan_id": "uuid",
      "no_st": "ST-001/2026",
      "tanggal_no_st": "20/11/2026",
      "judul_penugasan": "Audit Kinerja",
      "objek_pengawasan": "NAMA OBJEK",
      "jenis_penugasan": "Audit Kinerja",
      "tanggal_nhp": "01/12/2026",
      "status": "NHP_DISAMPAIKAN",
      "status_label": "NHP Disampaikan ke Objek",
      "tenggat_tanggapan": "04/12/2026",
      "sisa_hari_tanggapan": 2,
      "is_tenggat_expired": false,
      "is_dianggap_setuju": false,
      "can_kirim_tanggapan": true,
      "has_berita_acara": true,
      "has_tanggapan": false
    }
  ],
  "first_page_url": "...",
  "from": 1,
  "last_page": 1,
  "last_page_url": "...",
  "links": [],
  "next_page_url": null,
  "path": "...",
  "per_page": 10,
  "prev_page_url": null,
  "to": 1,
  "total": 1
}
```

Pakai `id` pelaporan ini pada endpoint detail dan dokumen di bawah.

- `tenggat_tanggapan`: batas akhir tanggapan, dihitung 3 hari kerja dari tanggal NHP dikirim. `null` bila tanggal kirim belum tercatat.
- `sisa_hari_tanggapan`: sisa hari kerja menuju tenggat. Bernilai `0` bila tenggat sudah lewat atau tidak ada tenggat.
- `is_tenggat_expired`: `true` bila status masih `NHP_DISAMPAIKAN` tetapi tenggat sudah lewat.
- `is_dianggap_setuju`: `true` bila NHP sudah otomatis dianggap disetujui karena tenggat lewat tanpa tanggapan.
- `can_kirim_tanggapan`: `true` hanya untuk Auditee pemilik objek, saat status `NHP_DISAMPAIKAN` dan tenggat belum lewat. Selalu `false` untuk Anev/Administrator/Super Admin.
- `has_berita_acara`, `has_tanggapan`: menandai apakah arsip aktif tersedia.

Saat daftar dimuat, backend ikut memproses NHP `NHP_DISAMPAIKAN` yang tenggatnya sudah lewat: status berubah menjadi `DRAFT_LHP`, `catatan_terakhir` diperbarui, dan log `NHP_DIANGGAP_SETUJU` ditulis. Jadi `status` pada response bisa sudah berubah dari kondisi sebelumnya.

## 19. Detail NHP

`GET /nhp/{id}`

Akses sama seperti daftar. Pelaporan yang statusnya masih tahap NHP (belum `NHP_DISAMPAIKAN`) atau milik objek lain mendapat `403`; id yang tidak ada atau pelaporan tanpa arsip NHP `AKTIF` mendapat `404`.

Response `200`:

```json
{
  "rencana": {
    "id": "uuid",
    "no_st": "ST-001/2026",
    "tanggal_no_st_keluar": "20/11/2026",
    "judul_penugasan": "Audit Kinerja",
    "objek_pengawasan": "NAMA OBJEK",
    "jenis_penugasan": "Audit Kinerja"
  },
  "pelaporan": {
    "id": "uuid",
    "status": "NHP_DISAMPAIKAN",
    "status_label": "NHP Disampaikan ke Objek",
    "tanggal_nhp": "01/12/2026",
    "catatan_terakhir": "NHP dikirim ke objek pemeriksaan.",
    "tenggat_tanggapan": "04/12/2026",
    "sisa_hari_tanggapan": 2,
    "is_tenggat_expired": false,
    "is_dianggap_setuju": false
  },
  "dokumen": {
    "id": "uuid",
    "versi": 1,
    "tanggal_surat": "01/12/2026",
    "original_name": "NHP_final_ttd.pdf",
    "keterangan": null,
    "is_signed": true,
    "stream_url": "http://localhost:8000/api/nhp/<id>/dokumen/stream",
    "download_url": "http://localhost:8000/api/nhp/<id>/dokumen/unduh"
  },
  "berita_acara": {
    "id": "uuid",
    "versi": 1,
    "tanggal_surat": "01/12/2026",
    "original_name": "Berita_Acara_NHP_ttd.pdf",
    "keterangan": null,
    "is_signed": true,
    "stream_url": "http://localhost:8000/api/nhp/<id>/berita-acara/stream",
    "download_url": "http://localhost:8000/api/nhp/<id>/berita-acara/unduh"
  },
  "tanggapan": null,
  "can_kirim_tanggapan": true
}
```

- `dokumen` selalu ada karena detail hanya terbuka bila arsip NHP aktif tersedia.
- `berita_acara` dan `tanggapan` bernilai `null` bila arsipnya belum ada. Setelah Auditee mengirim tanggapan, `tanggapan` berisi payload dokumen dengan `stream_url`/`download_url` untuk pratinjau dan unduhan.
- Jangan menyusun URL dokumen sendiri; selalu pakai `stream_url` dan `download_url`.
- Sama seperti daftar, endpoint ini dapat memproses NHP yang tenggatnya lewat dan mengubah statusnya menjadi `DRAFT_LHP`.

## 20. Pratinjau dan Unduh PDF NHP, Berita Acara, dan Tanggapan

Mengirim berkas PDF dari arsip aktif dengan aturan akses yang sama seperti detail.

| Endpoint | Isi | `Content-Disposition` |
| --- | --- | --- |
| `GET /nhp/{id}/dokumen/stream` | PDF NHP | `inline` |
| `GET /nhp/{id}/dokumen/unduh` | PDF NHP | `attachment` |
| `GET /nhp/{id}/berita-acara/stream` | PDF Berita Acara | `inline` |
| `GET /nhp/{id}/berita-acara/unduh` | PDF Berita Acara | `attachment` |
| `GET /nhp/{id}/tanggapan/stream` | PDF surat tanggapan | `inline` |
| `GET /nhp/{id}/tanggapan/unduh` | PDF surat tanggapan | `attachment` |

Response `200`:

- `Content-Type: application/pdf`
- `Content-Disposition: inline; filename="..."` atau `attachment; filename="..."`
- `Cache-Control: no-store, no-cache, must-revalidate`

Error: `401` tanpa token, `403` role/objek tidak berhak atau NHP belum disampaikan, `404` arsip dokumen yang diminta tidak ada. Pratinjau tetap memakai `fetch` blob ber-Bearer seperti pada bagian 17; jangan pasang URL API langsung ke `src`.

## 21. Kirim Tanggapan NHP

`POST /nhp/{id}/tanggapan`

Hanya Auditee pemilik objek pengawasan. Anev/Administrator/Super Admin, Auditee objek lain, atau Auditee tanpa `objek_pengawasan_id` mendapat `403`.

Body `multipart/form-data`:

| Field | Wajib | Aturan |
| --- | --- | --- |
| `file_tanggapan` | Ya | Berkas PDF, maksimal 20MB |
| `catatan` | Tidak | Teks maksimal 3000 karakter |

```bash
curl -s -X POST "$BASE/nhp/<pelaporan_id>/tanggapan" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -F 'file_tanggapan=@/path/ke/surat-tanggapan.pdf' \
  -F 'catatan=Tanggapan resmi objek pemeriksaan'
```

Response `201` memakai bentuk yang sama dengan detail NHP, dengan `pelaporan.status` sudah menjadi `DRAFT_LHP` dan `tanggapan` terisi.

Aturan bisnis:

- Tanggapan hanya bisa dikirim saat status `NHP_DISAMPAIKAN` dan tenggat belum lewat. Selain itu balasan `409`.
- Tanggapan hanya boleh dikirim sekali. Percobaan kedua setelah status berubah mendapat `409`.
- Berkas disimpan sebagai arsip `TANGGAPAN_NHP` aktif; status pelaporan berubah ke `DRAFT_LHP` dan log `KIRIM_TANGGAPAN_NHP` ditulis.
- Tenggat lewat tanpa tanggapan membuat NHP otomatis dianggap disetujui (`NHP_DIANGGAP_SETUJU`) dan statusnya menjadi `DRAFT_LHP`. Setelah itu `tanggapan` tetap `null` dan `is_dianggap_setuju` bernilai `true`.

Error:

- `403` bukan Auditee, objek lain, atau belum terhubung ke objek
- `409` status bukan `NHP_DISAMPAIKAN` atau tenggat sudah lewat
- `422` berkas tidak ada, bukan PDF, lebih dari 20MB, atau `catatan` lebih dari 3000 karakter

Tidak ada endpoint untuk membuat, mengunggah, merevisi, atau mengubah NHP/Berita Acara dari SI-Tuntas. Semua pengelolaan NHP tetap di web internal e-audit; satu-satunya aksi tulis di portal adalah mengirim tanggapan.

## Contoh Alur dengan curl

```bash
BASE=http://localhost:8000/api

# 1. Ambil captcha
CAPTCHA=$(curl -s "$BASE/captcha" -H 'Accept: application/json')
CAPTCHA_KEY=$(printf '%s' "$CAPTCHA" | jq -r '.key')
# Tampilkan gambar: printf '%s' "$CAPTCHA" | jq -r '.img' > captcha.txt

# 2. Login dengan jawaban yang terlihat pada gambar
TOKEN=$(curl -s -X POST "$BASE/login" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "{\"login\":\"auditee@example.com\",\"password\":\"rahasia\",\"captcha_key\":\"$CAPTCHA_KEY\",\"captcha\":\"jawaban-captcha\"}" \
  | jq -r '.token')

# Profil
curl -s "$BASE/me" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Daftar tindak lanjut
curl -s "$BASE/tindak-lanjut" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Auditee: daftar rekomendasi objek (sumber rekomendasi_id)
curl -s "$BASE/rekomendasi" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Anev/Admin/Super Admin/Auditee: pilih LHP lalu lihat dokumen, temuan, dan rekomendasinya
curl -s "$BASE/pelaporan-penugasan?search=LHP" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

curl -s "$BASE/pelaporan-penugasan/<pelaporan_id>" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Pratinjau PDF LHP
curl -sL "$BASE/pelaporan-penugasan/<pelaporan_id>/dokumen/stream" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/pdf' \
  -o lhp.pdf

# Unduh PDF LHP
curl -sL "$BASE/pelaporan-penugasan/<pelaporan_id>/dokumen/unduh" \
  -H "Authorization: Bearer $TOKEN" \
  -o lhp.pdf

# Anev/Admin/Super Admin/Auditee: daftar NHP yang sudah disampaikan
curl -s "$BASE/nhp?search=ST-001" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Detail NHP beserta Berita Acara dan tanggapan
curl -s "$BASE/nhp/<pelaporan_id>" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Pratinjau dan unduh PDF NHP / Berita Acara / tanggapan
curl -sL "$BASE/nhp/<pelaporan_id>/dokumen/stream" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/pdf' \
  -o nhp.pdf

curl -sL "$BASE/nhp/<pelaporan_id>/berita-acara/unduh" \
  -H "Authorization: Bearer $TOKEN" \
  -o berita-acara-nhp.pdf

curl -sL "$BASE/nhp/<pelaporan_id>/tanggapan/unduh" \
  -H "Authorization: Bearer $TOKEN" \
  -o tanggapan-nhp.pdf

# Auditee: kirim tanggapan NHP (sekali saja, saat tenggat belum lewat)
curl -s -X POST "$BASE/nhp/<pelaporan_id>/tanggapan" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -F 'file_tanggapan=@/path/ke/surat-tanggapan.pdf' \
  -F 'catatan=Tanggapan resmi objek pemeriksaan'

# Verifikasi (Anev/Administrator/Super Admin)
curl -s -X POST "$BASE/tindak-lanjut/<id>/verifikasi" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"hasil":"diterima"}'

# Auditee: kirim ulang sambil melampirkan bukti perbaikan
curl -s -X POST "$BASE/tindak-lanjut/<id>/kirim-ulang" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -F 'uraian=Uraian yang sudah diperbaiki' \
  -F 'bukti[]=@/path/ke/bukti.pdf'

# Auditee: tambah bukti pada tindak lanjut yang masih dapat diubah
curl -s -X POST "$BASE/tindak-lanjut/<id>/bukti" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -F 'bukti[]=@/path/ke/bukti.png'

# Unduh bukti (selalu attachment, tidak dipratinjau)
curl -sL "$BASE/tindak-lanjut/<id>/bukti/<bukti_id>" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -o bukti.png
```

## Catatan untuk Agent

- Jangan mengarang data. Ambil dari endpoint di atas.
- Di kode frontend, jangan menulis `fetch` mentah di komponen. Semua akses API lewat `src/lib/api.ts`; `request()` sudah mengirim `Authorization: Bearer` bila token tersedia.
- SI-Tuntas hanya untuk role portal: Auditee, Anev, Administrator, dan Super Admin. `Super Admin` mengikuti akses `Administrator`. Role lain ditolak `403`.
- Captcha login bersifat sekali pakai. Ambil `GET /captcha` baru setelah setiap login gagal.
- Selalu kirim `Accept: application/json`, kecuali untuk endpoint PDF yang memakai `Accept: application/pdf`.
- LHP resmi selalu ditampilkan lewat `dokumen.stream_url` dan `dokumen.download_url` dari detail, bukan `file_path` arsip.
- NHP, Berita Acara, dan surat tanggapan juga memakai `stream_url`/`download_url` dari response; jangan susun URL sendiri.
- NHP hanya muncul setelah resmi disampaikan. Jangan tampilkan data NHP dari sumber lain sebelum statusnya lewat `NHP_DISAMPAIKAN`.
- `GET /nhp` dan `GET /nhp/{id}` dapat mengubah status NHP yang tenggatnya sudah lewat menjadi `DRAFT_LHP` (dianggap disetujui). Muat ulang daftar/detail setelah memanggilnya bila perlu data terbaru.
- Satu-satunya aksi tulis NHP di portal adalah `POST /nhp/{id}/tanggapan` oleh Auditee pemilik objek. Tidak ada endpoint unggah, revisi, atau persetujuan NHP.
- Pratinjau PDF butuh `fetch` blob ber-Bearer lalu `URL.createObjectURL`. Jangan memasang URL API langsung ke `src` karena header `Authorization` tidak terkirim.
- `422` = validasi, `401` = belum/tidak terautentikasi, `403` = peran atau kepemilikan data, `404` = data tidak ada, `409` = konflik status/bisnis.
- Backend dan SI-Tuntas memakai satu database yang sama, tetapi SI-Tuntas tetap harus lewat API, bukan koneksi database langsung.
- Sumber kontrak: `routes/api.php`, `app/Http/Controllers/Api/ApiAuthController.php`, `app/Http/Controllers/Api/CaptchaController.php`, `app/Http/Controllers/Api/TindakLanjutController.php`, `app/Http/Controllers/Api/TemuanRekomendasiController.php`, `app/Http/Controllers/Api/LhpDokumenController.php`, dan `app/Http/Controllers/Api/NhpController.php` di project e-audit-2026.
