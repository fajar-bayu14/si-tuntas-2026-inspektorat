# Design

## Context

Lihat `proposal.md`. Kondisi kode yang membentuk pendekatan:

- `request()` di `src/lib/api.ts` adalah satu-satunya pintu fetch dan selalu menulis `Content-Type: application/json` + `JSON.stringify(body)`. Tidak ada jalur multipart.
- `FormTindakLanjut` dipakai dua tempat (`daftar-rekomendasi.tsx` untuk buat, `daftar-tindak-lanjut.tsx` untuk ubah/hapus/kirim ulang) dengan tiga mode. Saat ini mode `ubah` pada status `DITOLAK` melakukan dua request berurutan.
- `GET /tindak-lanjut` sudah mengembalikan `bukti[]` per item, jadi daftar tidak perlu request tambahan per baris.
- Unduhan butuh header `Authorization`, sehingga `<a href={download_url}>` tidak bisa dipakai.
- `download_url` absolut dari server memakai host backend; frontend harus memakai `API_BASE_URL` sendiri agar tidak bergantung host yang dikirim.

## Goals / Non-Goals

**Goals:**
- Satu jalur multipart yang dipakai semua endpoint unggah.
- Satu komponen form yang konsisten untuk buat, ubah, dan kirim ulang.
- Validasi berkas di klien yang murah diuji, dengan server tetap otoritatif.

**Non-Goals:**
- Pratinjau berkas (backend selalu `attachment`).
- Unggah bertahap/progress bar (berkas maksimal 25MB; `fetch` tanpa progress sudah cukup).
- Antrean/retry otomatis saat unggah gagal.

## Decisions

### 1. `request()` mendeteksi `FormData`

`RequestOptions.body` menjadi `unknown`, dan `request()` mengecek `body instanceof FormData`. Bila `FormData`, header `Content-Type` tidak diset (browser menulis `boundary`) dan body dikirim apa adanya; selain itu tetap JSON seperti sekarang.

**Alternatif:** fungsi `requestForm()` terpisah. Ditolak karena menduplikasi penanganan token, error, dan parsing JSON.

### 2. Respons biner ditangani di luar `request()`

Unduh memakai `fetch` langsung di `api.ts` (bukan `request<T>`) karena `request()` mem-parse JSON. Fungsi `downloadBuktiTindakLanjut(id, bukti)` mengembalikan `Blob`; komponen membuat object URL, memicu `<a download={original_name}>`, lalu `URL.revokeObjectURL`.

**Alternatif:** membuka tab baru dengan `download_url`. Ditolak: tanpa header Bearer akan 401.

### 3. Form memakai dua mode, bukan tiga

Mode `ubah` menangani status `DIKIRIM` dan `DITOLAK`; label tombol berubah ("Simpan Perubahan" vs "Perbaiki & Kirim Ulang"). `DITOLAK` memanggil `POST /{id}/kirim-ulang` dengan `uraian` + `bukti[]` sekaligus. Mode `kirim-ulang` yang lama dihapus.

**Alasan:** perilaku backend berbeda berdasarkan status, bukan berdasarkan niat pengguna. Satu mode = satu jalur kode, hilang risiko dua request setengah jadi. `daftar-tindak-lanjut.tsx` menyesuaikan pemanggilannya.

**Konsekuensi:** untuk `DIKIRIM`, uraian (`PUT`) dan berkas baru (`POST /{id}/bukti`) tetap dua request karena kontrak memang memisahkannya. Bila unggah gagal, pesan harus jujur bahwa uraian sudah tersimpan.

### 4. Batas berkas divalidasi di klien lewat helper murni

`src/lib/tindak-lanjut-files.ts` mengekspor konstanta (`MAX_BUKTI_FILES = 10`, `MAX_BUKTI_SIZE = 25 * 1024 * 1024`, `BUKTI_EXTENSIONS`) dan `validateBuktiFiles(files, existingCount)` yang mengembalikan pesan error pertama atau `null`. Komponen memanggilnya sebelum menambah berkas ke state; `422` tetap ditampilkan dari server.

**Alternatif:** validasi inline di komponen. Ditolak karena sulit diuji tanpa DOM.

### 5. Field tenggat dihapus dari form

Server mengabaikan `tenggat`; menyimpannya di UI menyesatkan. `TindakLanjutInput` menyusut menjadi `{ uraian: string }`, dan payload buat/kirim ulang tidak lagi mengirim `tenggat`. Tipe respons tetap memuat `tenggat` (data lama dari backend).

### 6. `ApiError` menyimpan detail validasi

`ApiError` mendapat properti opsional `errors?: Record<string, string[]>`. `request()` mengisinya dari body `422`. Pesan utama tetap `message`; form menampilkan `message` dan, bila ada, satu pesan field pertama. Ini cukup untuk kasus berkas tanpa membangun form error per-field penuh.

### 7. Bukti di daftar ditampilkan lewat sheet

Kolom **Bukti** menampilkan jumlah berkas dan tombol yang membuka `Sheet` berisi daftar nama, ukuran, dan tombol unduh. Aksi hapus hanya muncul di form (auditee, pembuat) dan hanya untuk status `DIKIRIM`/`DITOLAK`.

**Alasan:** maksimal 10 tautan per baris tidak muat di tabel; `Sheet` sudah dipakai form sehingga tidak menambah pola UI baru.

## Risks / Trade-offs

- **[Uraian tersimpan, bukti gagal]** → Pesan eksplisit dan muat ulang detail; pengguna bisa mencoba unggah lagi dari form yang sama.
- **[Payload daftar membesar]** karena `bukti[]` ikut di setiap item (terutama admin) → Diterima; dibatasi 10 berkas/tindak lanjut. Bila menjadi masalah, backend perlu ringkasan bukti.
- **[Perbedaan 25MB vs konteks proyek 50MB]** → Mengikuti `endpoint.md` (25MB). Bila backend ternyata 50MB, pesan klien terlalu ketat; ubah satu konstanta.
- **[Archive order]** `portal-auditee` (complete, belum diarsipkan) harus diarsipkan lebih dulu agar `MODIFIED` pada delta ini punya requirement induk di spec utama.
- **[Object URL bocor]** → Selalu `revokeObjectURL` di `finally`.

## Migration Plan

Tidak ada migrasi data. Rilis biasa: deploy frontend, lalu uji unggah buat/ubah/kirim ulang dan unduh dengan akun auditee serta admin. Rollback = revert commit; tidak ada state baru di klien.
