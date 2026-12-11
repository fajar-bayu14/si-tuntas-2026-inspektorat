# Design

## Context

- Backend `e-audit-2026` change `api-nhp-portal` membuka `GET /nhp`, `GET /nhp/{id}`, `POST /nhp/{id}/tanggapan`, serta stream/unduh untuk `NHP`, `BERITA_ACARA_NHP`, dan `TANGGAPAN_NHP`.
- Daftar mengembalikan `Paginated<Nhp>` dengan field `no_st`, `judul_penugasan`, `tanggal_nhp`, `status_label`, `tenggat_tanggapan`, `sisa_hari_tanggapan`, `is_tenggat_expired`, `is_dianggap_setuju`, `can_kirim_tanggapan`, `has_berita_acara`, dan `has_tanggapan`.
- Detail mengembalikan `rencana`, `pelaporan`, `dokumen`, `berita_acara`, `tanggapan`, dan `can_kirim_tanggapan`.
- Backend tidak menyediakan nomor NHP pada payload, sehingga identitas baris memakai nomor Surat Tugas dan tanggal NHP.
- PDF tidak bisa dimuat langsung di `<iframe src>` karena browser tidak mengirim header `Authorization: Bearer`.

## Decisions

1. **Satu halaman untuk semua role**
   - `/nhp` dan `/nhp/[id]` dipakai Auditee, Anev, dan Administrator; cakupan data dan tombol tanggapan ditentukan backend lewat `can_kirim_tanggapan`.
   - Frontend tidak menebak akses: `403`/`404` dipetakan ke pesan yang jelas.

2. **Reuse helper fetch blob yang sudah ada**
   - `fetchDokumenLhpBlob(url)` di `src/lib/api.ts` sudah mengirim Bearer + `Accept: application/pdf`, jadi dipakai ulang untuk NHP, Berita Acara, dan tanggapan tanpa menambah helper baru.
   - Object URL dibuat saat pratinjau/unduh diminta dan di-`revoke` saat dialog ditutup atau komponen unmount.

3. **Status baris daftar diturunkan dari flag backend**
   - `has_tanggapan` → badge "Tanggapan Terkirim".
   - `is_dianggap_setuju` atau `is_tenggat_expired` → badge "Dianggap Disetujui".
   - `can_kirim_tanggapan` → badge "Sisa N Hari Kerja".
   - Selain itu memakai `status_label` dari backend.

4. **Kirim tanggapan sebagai multipart**
   - `POST /nhp/{id}/tanggapan` mengirim `file_tanggapan` dan `catatan` opsional.
   - Validasi klien hanya PDF dan maksimal 20MB agar pengguna mendapat umpan balik cepat; server tetap menjadi otoritas.
   - Setelah `201`, dialog ditutup dan detail dimuat ulang agar status, tanggapan, dan tombol menyesuaikan.
   - `409` dipetakan ke pesan tenggat berakhir/sudah ditanggapi, `422` memakai pesan validasi backend.

## Risks / Trade-offs

- `checkAndProcessExpiredNhp()` dapat mengubah status saat detail dibaca; UI selalu memakai payload terbaru sehingga tidak menyimpan status lama.
- Backend menganggap NHP disetujui setelah 3 hari kerja; UI hanya menampilkan banner, tidak melakukan penghitungan sendiri.
- Anev/Administrator mendapat akses baca, tetapi tidak punya aksi tulis apa pun di halaman NHP.
