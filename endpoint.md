# Daftar Endpoint API SI-Tuntas

Dokumen ini untuk agent/AI yang perlu mengambil atau mengirim data SI-Tuntas tanpa menebak kontrak API. Backend adalah aplikasi Laravel e-audit-2026 (Sanctum), frontend SI-Tuntas hanya memanggilnya lewat HTTP.

- Base URL default: `http://localhost:8000/api`
- Base URL diatur lewat env `NEXT_PUBLIC_API_URL` (lihat `.env.local`)
- Semua request dan response berformat JSON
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

- Objek Pemeriksaan (auditee)
- Anev
- Super Admin
- Administrator

## Ringkasan Endpoint

| Method | Path | Auth | Akses | Keterangan |
| --- | --- | --- | --- | --- |
| GET | `/captcha` | Tidak | Semua | Ambil captcha login |
| POST | `/login` | Tidak | Semua | Login, dapat token |
| POST | `/logout` | Ya | Semua | Hapus token aktif |
| GET | `/me` | Ya | Semua | Profil user saat ini |
| GET | `/tindak-lanjut` | Ya | Semua | Daftar tindak lanjut |
| POST | `/tindak-lanjut` | Ya | Auditee | Buat tindak lanjut |
| GET | `/tindak-lanjut/{id}` | Ya | Semua | Detail tindak lanjut |
| PUT | `/tindak-lanjut/{id}` | Ya | Auditee | Ubah tindak lanjut |
| DELETE | `/tindak-lanjut/{id}` | Ya | Auditee | Hapus tindak lanjut |
| POST | `/tindak-lanjut/{id}/verifikasi` | Ya | Anev, Administrator | Terima atau tolak |
| POST | `/tindak-lanjut/{id}/kirim-ulang` | Ya | Auditee | Kirim ulang setelah ditolak |
| GET | `/pelaporan-penugasan` | Ya | Anev, Administrator, Super Admin | Daftar LHP terbit untuk dipilih |
| GET | `/pelaporan-penugasan/{id}` | Ya | Anev, Administrator, Super Admin | Detail temuan dan rekomendasi per LHP |
| GET | `/rekomendasi` | Ya | Auditee | Daftar rekomendasi objek beserta status tindak lanjut |

Semua path di atas relatif terhadap base URL, misalnya `http://localhost:8000/api/login`.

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
- Anev/Admin/Super Admin: semua data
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

Status yang mungkin:

- `DIKIRIM`
- `MENUNGGU_VERIFIKASI`
- `DITERIMA`
- `DITOLAK`

## 5. Detail Tindak Lanjut

`GET /tindak-lanjut/{id}`

Response `200` sama seperti satu item pada daftar. `404` jika tidak ada. Auditee mendapat `403` jika data bukan milik objek pengawasannya.

## 6. Buat Tindak Lanjut

`POST /tindak-lanjut`

Hanya Objek Pemeriksaan (auditee).

Body:

```json
{
  "rekomendasi_id": "uuid",
  "uraian": "Uraian tindak lanjut, maksimal 5000 karakter",
  "tenggat": "2026-12-31"
}
```

`tenggat` opsional.

Response `201`:

```json
{ "data": { "id": "uuid", "rekomendasi_id": "uuid", "uraian": "...", "status": "DIKIRIM" } }
```

Error:

- `403` bukan auditee, akun belum terhubung objek pengawasan, atau rekomendasi milik objek lain
- `409` rekomendasi sudah punya tindak lanjut
- `422` validasi gagal

Satu rekomendasi hanya boleh punya satu tindak lanjut.

## 7. Ubah Tindak Lanjut

`PUT /tindak-lanjut/{id}`

Hanya auditee dan hanya saat status `DIKIRIM` atau `DITOLAK`.

Body:

```json
{
  "uraian": "Uraian baru",
  "tenggat": "2026-12-31"
}
```

Response `200`: `{ "data": { ... } }`

Error:

- `403` bukan auditee atau bukan data miliknya
- `409` status tidak mengizinkan perubahan

## 8. Hapus Tindak Lanjut

`DELETE /tindak-lanjut/{id}`

Hanya auditee dan hanya saat status `DIKIRIM` atau `DITOLAK`.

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

Response `200`: `{ "data": { ... } }` dengan status `DITERIMA` atau `DITOLAK`, plus `verified_by` dan `verified_at`.

Error:

- `403` peran tidak sesuai
- `409` status bukan `DIKIRIM`
- `422` validasi gagal

## 10. Kirim Ulang Tindak Lanjut

`POST /tindak-lanjut/{id}/kirim-ulang`

Hanya auditee dan hanya saat status `DITOLAK`. Status kembali ke `DIKIRIM`, `alasan_penolakan`, `verified_by`, dan `verified_at` dikosongkan.

Body: kosong.

Response `200`: `{ "data": { ... } }`

Error: `403` atau `409`.

## 11. Daftar Pelaporan LHP Terbit

`GET /pelaporan-penugasan`

Hanya Anev, Administrator, dan Super Admin. Auditee mendapat `403`.

Hanya mengembalikan pelaporan berstatus `LHP_TERBIT` yang rencana penugasannya `ACCEPTED`.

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

## 12. Detail Temuan dan Rekomendasi per LHP

`GET /pelaporan-penugasan/{id}`

Hanya Anev, Administrator, dan Super Admin. Auditee `403`. Pelaporan yang belum `LHP_TERBIT` atau rencananya belum `ACCEPTED` juga `403`; id yang tidak ada `404`.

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

Endpoint ini hanya untuk menampilkan. Tidak ada endpoint tulis temuan/rekomendasi; pengelolaannya tetap di web internal Anev.

`tindak_lanjut` pada setiap rekomendasi berisi `{ id, status, alasan_penolakan }` atau `null` bila belum diisi. Status yang mungkin: `DIKIRIM`, `MENUNGGU_VERIFIKASI`, `DITERIMA`, `DITOLAK`.

## 13. Daftar Rekomendasi Objek Pemeriksaan

`GET /rekomendasi`

Hanya Objek Pemeriksaan (auditee). Anev/Administrator `403`, akun auditee tanpa `objek_pengawasan_id` juga `403`.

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

# Anev/Admin: pilih LHP lalu lihat temuan dan rekomendasinya
curl -s "$BASE/pelaporan-penugasan?search=LHP" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

curl -s "$BASE/pelaporan-penugasan/<pelaporan_id>" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json'

# Verifikasi (Anev/Administrator)
curl -s -X POST "$BASE/tindak-lanjut/<id>/verifikasi" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d '{"hasil":"diterima"}'
```

## Catatan untuk Agent

- Jangan mengarang data. Ambil dari endpoint di atas.
- Di kode frontend, jangan menulis `fetch` mentah di komponen. Semua akses API lewat `src/lib/api.ts`; `request()` sudah mengirim `Authorization: Bearer` bila token tersedia.
- Captcha login bersifat sekali pakai. Ambil `GET /captcha` baru setelah setiap login gagal.
- Selalu kirim `Accept: application/json`.
- `422` = validasi, `401` = belum/tidak terautentikasi, `403` = peran atau kepemilikan data, `404` = data tidak ada, `409` = konflik status/bisnis.
- Backend dan SI-Tuntas memakai satu database yang sama, tetapi SI-Tuntas tetap harus lewat API, bukan koneksi database langsung.
- Sumber kontrak: `routes/api.php`, `app/Http/Controllers/Api/ApiAuthController.php`, `app/Http/Controllers/Api/CaptchaController.php`, `app/Http/Controllers/Api/TindakLanjutController.php`, `app/Http/Controllers/Api/TemuanRekomendasiController.php` di project e-audit-2026.
