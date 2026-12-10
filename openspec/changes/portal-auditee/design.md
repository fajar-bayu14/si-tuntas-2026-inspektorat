# Design

## Context

Lihat `proposal.md` untuk motivasi. Kondisi yang membentuk desain:

- Auth bersifat client-side: token di `localStorage`/`sessionStorage`, `AuthGuard` hanya memeriksa keberadaan token.
- Belum ada state pengguna bersama. `login()` mengembalikan `user`, tetapi `LoginForm` membuangnya dan hanya menyimpan token.
- `me()` adalah satu-satunya sumber peran saat halaman dimuat ulang.
- `GET /rekomendasi` mengembalikan daftar datar terpaginasi (`per_page` maks 50) tanpa endpoint agregat.
- `GET /rekomendasi` hanya memuat `tindak_lanjut: { id, status, alasan_penolakan }`, bukan `uraian`/`tenggat`.
- `DELETE /tindak-lanjut/{id}` membalas `204` tanpa body; `request()` sudah mengembalikan `null` untuk body kosong.

## Goals / Non-Goals

**Goals:**

- Satu shell dashboard yang menampilkan menu dan identitas sesuai peran tanpa menambah penyimpanan pengguna baru.
- Dashboard auditee akurat untuk seluruh rekomendasi, bukan hanya halaman pertama.
- Satu komponen form yang dipakai ulang untuk buat, ubah, dan kirim ulang.

**Non-Goals:**

- Mengubah kontrak auth, menambah endpoint backend, atau menyimpan user di storage.
- Memperbaiki data statis dashboard admin.
- Unggah bukti file dan halaman verifikasi Anev.

## Decisions

### 1. `UserProvider` di `(app)/layout.tsx`, bukan menyimpan user saat login

Provider client memanggil `me()` sekali saat mount, menyimpan `{ user, loading, error }`, dan dipakai sidebar, header, serta dashboard. Pada `401`, token dibersihkan dan pengguna diarahkan ke `/login`.

- Alternatif: menyimpan `user` dari respons login. Ditolak karena tetap butuh `me()` setelah reload dan menambah jalur data kedua yang bisa basi.
- Konsekuensi: satu request tambahan dan sidebar menampilkan skeleton sampai data tiba.

### 2. Satu route `/dashboard`, konten bercabang per peran

`/dashboard/page.tsx` membaca provider: Auditee mendapat `DashboardAuditee`, peran lain mendapat konten admin yang sekarang. Peran campuran diperlakukan sebagai admin karena endpoint `/rekomendasi` membalas `403` untuk Anev/Administrator.

- Alternatif: route `/auditee/dashboard` terpisah. Ditolak karena menduplikasi layout, guard, dan redirect login tanpa manfaat.

### 3. Statistik dihitung dari semua halaman `GET /rekomendasi`

Helper `getAllRekomendasi()` di `api.ts` meloop `per_page=50` sampai `last_page` lalu menggabungkan `data`. Dashboard memakai hasilnya untuk menghitung status.

- Alternatif: memakai `per_page=50` halaman pertama saja. Ditolak karena angka bisa salah tanpa peringatan.
- Batas: jumlah request sebanding jumlah rekomendasi auditee. Jika kelak ada endpoint agregat, helper ini diganti.
- `total` dari respons tetap dipakai sebagai angka total; hitungan status memakai item yang terkumpul.

### 4. Form tindak lanjut berupa Sheet tunggal

`form-tindak-lanjut.tsx` menerima mode `buat | ubah | kirim-ulang`, `rekomendasiId`, dan `tindakLanjutId`. Mode ubah memuat detail lewat `GET /tindak-lanjut/{id}` agar `uraian` dan `tenggat` terisi. Simpan pada status `DITOLAK` menjalankan `PUT` lalu `POST /kirim-ulang` secara berurutan.

- Alternatif: halaman form terpisah. Ditolak karena menambah route dan kehilangan konteks daftar.
- Alternatif: tombol kirim ulang tanpa perbaikan. Tetap disediakan sebagai aksi terpisah di daftar.

### 5. Konfirmasi hapus dua langkah di dalam sheet

Klik pertama mengubah tombol menjadi "Yakin hapus?", klik kedua mengirim `DELETE`. Tidak menambah komponen dialog baru dan tetap bisa dibatalkan.

### 6. Penambahan komponen `ui/textarea`

Belum ada textarea di `src/components/ui`. Ditambahkan satu komponen bergaya shadcn (bukan pustaka baru) untuk `uraian` dengan batas 5000 karakter dan penghitung karakter.

### 7. Navigasi difilter di `AppSidebar`

Definisi menu diberi penanda peran, lalu difilter memakai `user.roles`. Item tanpa halaman/endpoint (`Verifikasi`, `Laporan`, `Pengaturan`) dihapus, bukan dibiarkan `#`.

## Risks / Trade-offs

- **[Angka dashboard butuh beberapa request berurutan]** → Tampilkan skeleton selama pemuatan, batalkan update saat komponen unmount, dan gunakan `per_page=50`.
- **[Kedip menu admin sebelum `me()` selesai]** → Sidebar merender skeleton menu selama `loading`; jangan merender menu default.
- **[`204` tanpa body]** → `request()` sudah menangani body kosong; `deleteTindakLanjut` tidak boleh memanggil `.json()` sendiri.
- **[Status berubah di server saat form terbuka]** → Tangani `409` dengan pesan konflik dan muat ulang daftar.
- **[`/rekomendasi` membalas `403` untuk peran campuran]** → Peran campuran memakai tampilan admin dan menu Rekomendasi disembunyikan.
- **[Tidak ada nama objek pengawasan]** → Hero memakai nama pengguna dan label peran, bukan nama OPD.
- **[Bukti file belum didukung]** → Form hanya memuat `uraian` dan `tenggat`; unggah file ditunda sampai kontrak API tersedia.
- **[Statistik bisa mahal untuk data besar]** → Diterima untuk skala auditee saat ini; catat sebagai kandidat endpoint agregat.

## Migration Plan

Tidak ada perubahan data atau backend. Deploy frontend biasa; rollback dengan mengembalikan commit. Token dan sesi pengguna yang ada tetap berlaku.

## Open Questions

Tidak ada.
