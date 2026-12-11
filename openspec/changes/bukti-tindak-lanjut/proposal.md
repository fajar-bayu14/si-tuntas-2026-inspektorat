# Proposal

## Why

Form tindak lanjut saat ini hanya mengirim `uraian` dan `tenggat`, padahal backend sudah menyediakan kontrak unggah bukti (`bukti[]`, maksimal 10 berkas, 25MB per berkas) dan pengelolaan bukti per tindak lanjut. Akibatnya auditee tidak bisa melampirkan bukti, dan Anev/Administrator tidak punya apa pun untuk dilihat saat memverifikasi. Selain itu `tenggat` selalu diabaikan server, sehingga field itu menyesatkan pengguna.

## What Changes

- `src/lib/api.ts` mendukung `multipart/form-data`: `request()` tidak lagi memaksa `Content-Type: application/json` saat body berupa `FormData`.
- Tipe `Bukti` ditambahkan dan `TindakLanjut` diperluas dengan `bukti[]`, `alasan_penolakan`, `created_by`, `verified_by`, `verified_at`; `ApiError` menyimpan `errors` untuk pesan validasi `422`.
- Fungsi API baru: buat tindak lanjut dengan `bukti[]`, kirim ulang dengan `uraian` + `bukti[]` dalam satu request, tambah bukti, hapus bukti, dan unduh bukti sebagai blob (header `Authorization`).
- Form tindak lanjut:
  - Picker multi-berkas (pdf, doc, docx, xls, xlsx, jpg, jpeg, png, zip, rar, 7z), maksimal 25MB per berkas dan sisa kuota 10 berkas per tindak lanjut.
  - Daftar berkas terpilih dengan nama, ukuran, dan tombol hapus.
  - Daftar bukti tersimpan dengan unduh dan hapus (hanya akun pembuat saat status `DIKIRIM`/`DITOLAK`).
  - Tindak lanjut `DITOLAK` diperbaiki lewat satu request `POST /tindak-lanjut/{id}/kirim-ulang`.
  - Field `tenggat` dihapus dari UI karena diabaikan server.
- Halaman `/tindak-lanjut` menampilkan kolom Bukti (jumlah berkas + daftar unduhan) untuk semua peran, sehingga Administrator/Anev dapat melihat unggahan auditee.
- Validasi berkas sisi klien dipisah ke helper murni dan diuji; `api.test.ts` menambah kasus multipart dan pemetaan error.

Di luar lingkup: aksi verifikasi terima/tolak (change `verifikasi-tindak-lanjut`), pratinjau berkas (backend selalu `attachment`), dan perubahan backend.

## Capabilities

### New Capabilities

- (tidak ada)

### Modified Capabilities

- `tindak-lanjut`: alur tulis auditee diperluas dengan unggah, hapus, dan unduh bukti; `tenggat` tidak lagi bagian dari form; akses lihat/unduh bukti untuk semua peran.

## Impact

- **Kode diubah**: `src/lib/api.ts`, `src/lib/api.test.ts`, `src/components/rekomendasi/form-tindak-lanjut.tsx`, `src/components/tindak-lanjut/daftar-tindak-lanjut.tsx`, `src/components/rekomendasi/daftar-rekomendasi.tsx` (props form).
- **Kode baru**: `src/lib/tindak-lanjut-files.ts` + test validasi berkas.
- **API**: `POST /tindak-lanjut`, `POST /tindak-lanjut/{id}/kirim-ulang`, `POST /tindak-lanjut/{id}/bukti`, `DELETE /tindak-lanjut/{id}/bukti/{bukti}`, `GET /tindak-lanjut/{id}/bukti/{bukti}`.
- **Ketergantungan**: tidak ada pustaka baru (input file native + `Sheet` yang sudah ada).
