# Proposal

## Why

Halaman `/rekomendasi` untuk objek pemeriksaan saat ini menampilkan satu tabel datar: grup LHP hanya berupa satu baris tipis, judul temuan diulang di setiap baris rekomendasi, dan pagination server memecah grup LHP di batas halaman. Ketika satu objek memiliki beberapa LHP, daftar sulit dibaca dan auditee kesulitan fokus pada satu LHP yang ingin ditindaklanjuti.

## What Changes

- Seluruh rekomendasi objek diambil sekali lewat `getAllRekomendasi()` yang sudah tersedia, lalu dikelompokkan di klien berdasarkan `pelaporan.id` dan `temuan.id`. Pagination server dan kontrol halaman dihapus agar grup LHP tidak terpotong.
- Jika objek memiliki **lebih dari satu LHP**, halaman `/rekomendasi` menampilkan **Daftar LHP** terlebih dahulu (`nomor_lhp`, `tanggal_lhp`, `judul_penugasan`, dan jumlah rekomendasi). Auditee memilih satu LHP untuk masuk ke daftar temuan dan rekomendasinya, disertai tombol kembali ke daftar LHP.
- Jika objek **hanya memiliki satu LHP**, halaman langsung menampilkan header judul LHP / `judul_penugasan` (beserta nomor dan tanggal LHP) beserta blok per temuan (judul + uraian dipotong dua baris) dan rekomendasi bernomor `1.1`, `1.2`, dst., status tindak lanjut, dan aksi Isi/Perbaiki tanpa langkah memilih LHP.
- Logika pengelompokan dipisah ke helper murni dan diuji.
- LHP yang belum memiliki rekomendasi tidak ditampilkan karena `GET /rekomendasi` hanya mengembalikan rekomendasi.

Di luar lingkup: perubahan backend/kontrak API (`GET /api/pelaporan-penugasan` tetap internal-only), grouping pada halaman `/tindak-lanjut`, rute URL baru per LHP, dan tampilan LHP tanpa rekomendasi.

## Capabilities

### New Capabilities

- (tidak ada)

### Modified Capabilities

- `portal-auditee`: requirement "Daftar rekomendasi dikelompokkan per LHP" diubah dari tabel datar berpaginasi menjadi pemilihan LHP terlebih dahulu bila terdapat lebih dari satu LHP, dan langsung menampilkan detail LHP beserta hierarki temuan → rekomendasi bila hanya ada satu LHP.

## Impact

- **Kode diubah**: `src/components/rekomendasi/daftar-rekomendasi.tsx` (struktur render daftar LHP vs detail LHP terpilih, state pemilihan LHP, hapus pagination dan animasi GSAP per baris).
- **Kode baru**: `src/lib/rekomendasi-groups.ts` + `src/lib/rekomendasi-groups.test.ts` (helper pengelompokan).
- **API**: hanya `GET /rekomendasi` yang sudah ada, tanpa perubahan kontrak.
- **Ketergantungan**: tidak ada pustaka baru.
