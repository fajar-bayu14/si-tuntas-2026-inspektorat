# Design

## Context

Lihat `proposal.md`. Kondisi kode dan backend yang membentuk pendekatan:

- `DaftarRekomendasi` memakai `getRekomendasiList({ page, per_page: 10 })` dan merender satu `<Table>`; grup LHP hanya baris `<TableRow>` saat `pelaporan.id` berubah (`daftar-rekomendasi.tsx:279-301`).
- `getAllRekomendasi()` sudah ada di `src/lib/api.ts` dan mengambil seluruh halaman dengan `per_page=50`.
- Di backend (`e-audit-2026`), `GET /api/pelaporan-penugasan` dan `GET /api/pelaporan-penugasan/{id}` dibatasi untuk Anev/Admin (`403` untuk Auditee), dan `GET /api/rekomendasi` tidak memiliki filter per LHP, tetapi setiap item sudah memuat `temuan {id, judul_temuan, uraian}` dan `pelaporan {id, nomor_lhp, tanggal_lhp, judul_penugasan}`.
- Aksi Isi/Perbaiki memakai `FormTindakLanjut` yang tidak berubah.

## Goals / Non-Goals

**Goals:**
- Alur pilih LHP terlebih dahulu saat objek memiliki > 1 LHP, lalu masuk ke detail temuan → rekomendasi LHP terpilih.
- Langsung menampilkan detail LHP (judul LHP / `judul_penugasan`) saat objek hanya memiliki 1 LHP.
- Tidak ada grup LHP yang terpotong pagination.

**Non-Goals:**
- Perubahan backend/kontrak API.
- Menampilkan LHP tanpa rekomendasi.
- Rute URL baru per LHP (cukup state di klien).
- Accordion/collapse per LHP.

## Decisions

### 1. Pengelompokan di klien lewat helper murni

`src/lib/rekomendasi-groups.ts` mengekspor `groupRekomendasiByLhp(items)` yang mengembalikan:

```
[{ pelaporan, temuan: [{ temuan, rekomendasi: Rekomendasi[] }], totalRekomendasi }]
```

Urutan grup dan temuan mengikuti kemunculan pertama di respons API (API sudah mengurutkan `tanggal_lhp` terbaru lalu `temuan.created_at`), sehingga tidak perlu parsing tanggal `dd/mm/yyyy` di klien. Helper diuji tanpa DOM.

**Alternatif:** grouping langsung di komponen. Ditolak karena logika bersarang sulit diuji.

### 2. Ambil semua halaman, hapus pagination server

Halaman memakai `getAllRekomendasi()` dan tidak lagi menyimpan state `page`/`Paginated`. Pagination server memecah LHP di batas halaman; jumlah rekomendasi per objek cukup kecil sehingga memuat semuanya wajar.

**Alternatif:** endpoint baru atau filter LHP di backend. Ditolak: di luar lingkup perubahan frontend saat ini.

### 3. State pemilihan LHP (`selectedPelaporanId`) dan dua mode tampilan

`DaftarRekomendasi` menyimpan `selectedPelaporanId: string | null`:

- **Jika `groups.length === 1`**: langsung menampilkan `groups[0]` (header `nomor_lhp`, `tanggal_lhp`, `judul_penugasan`, diikuti blok temuan dan rekomendasi) tanpa tombol pilih LHP.
- **Jika `groups.length > 1` dan `selectedPelaporanId === null`**: menampilkan daftar LHP (tiap item memuat `nomor_lhp`, `judul_penugasan`, `tanggal_lhp`, dan `totalRekomendasi`) yang dapat dipilih untuk menetapkan `selectedPelaporanId`.
- **Jika `selectedPelaporanId` aktif** (dan ditemukan di `groups`): menampilkan tombol kembali ke daftar LHP (`setSelectedPelaporanId(null)`), header LHP terpilih, lalu blok per temuan dengan judul + uraian (`line-clamp-2`) dan rekomendasi bernomor `${indexTemuan + 1}.${indexRekomendasi + 1}`.

**Alternatif:** rute baru `/rekomendasi/[id]`. Ditolak: `GET /rekomendasi` tetap mengambil seluruh item, sehingga state lokal lebih sederhana dan langsung mempertahankan posisi LHP setelah `refreshKey` bertambah.

### 4. Animasi entrance memakai `Reveal`

GSAP per baris dihapus bersama tabelnya; daftar LHP dan tampilan detail LHP aktif dibungkus `Reveal`. `Reveal` sudah menangani `prefers-reduced-motion`.

### 5. Status dan aksi tidak berubah

`TindakLanjutStatusBadge`, alasan penolakan, tombol Isi/Perbaiki, dan `FormTindakLanjut` dipakai seperti sekarang. Setelah simpan, `refreshKey` memuat ulang seluruh data dan tetap mempertahankan `selectedPelaporanId`.

## Risks / Trade-offs

- **[LHP tanpa rekomendasi tidak muncul]** → Dijelaskan di spec; butuh endpoint khusus auditee di backend bila suatu saat diperlukan.
- **[Semua rekomendasi dimuat sekaligus]** → Diterima; jumlah rekomendasi per objek kecil. Bila membesar, backend perlu menambah filter `pelaporan_penugasan_id` atau endpoint LHP auditee.
- **[Urutan bergantung API]** → Grup mengikuti urutan respons; perubahan urutan backend langsung terlihat, tanpa sorting tambahan di klien.

## Migration Plan

Tidak ada migrasi data. Deploy frontend; uji dengan akun objek yang memiliki 1 LHP dan akun objek yang memiliki minimal 2 LHP.
