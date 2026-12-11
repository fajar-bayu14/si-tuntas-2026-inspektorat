# Design

## Context

- Backend `e-audit-2026` membuka `GET /pelaporan-penugasan`, `GET /pelaporan-penugasan/{id}`, `GET /pelaporan-penugasan/{id}/dokumen/stream`, dan `GET /pelaporan-penugasan/{id}/dokumen/unduh` untuk Auditee (objeknya sendiri), Anev, dan Administrator.
- Halaman `/lhp/[id]` (`DetailLhp`) sebelumnya hanya bersifat baca-saja untuk Anev/Administrator, sementara Auditee mengakses daftar rekomendasi yang dikelompokkan per LHP melalui `/rekomendasi`.
- Pratinjau PDF tidak dapat memakai `dokumen.stream_url` langsung pada `<iframe src>` karena browser tidak menyertakan header `Authorization: Bearer`.

## Decisions

1. **Penyatuan alur LHP ke `/lhp` dan `/lhp/[id]` (Pola 2)**
   - `AppSidebar` mengganti item menu Auditee `/rekomendasi` ("Rekomendasi") menjadi `/lhp` ("Daftar LHP").
   - `src/app/(app)/rekomendasi/page.tsx` melakukan `redirect("/lhp")` agar tautan atau bookmark lama tetap aman.
   - `DetailLhp` mendeteksi peran Auditee (`user.roles.includes("Auditee") && !hasAdminRole(user.roles)`) untuk menampilkan tombol aksi `Isi` (jika `tindak_lanjut === null`) atau `Perbaiki` (jika `tindak_lanjut.status === "DITOLAK"`) dan membuka `FormTindakLanjut`.

2. **Helper Fetch Blob PDF di `src/lib/api.ts`**
   - Menambahkan interface `DokumenLhp` (`original_name`, `versi`, `tanggal_surat`, `is_signed`, `stream_url`, `download_url`) sebagai properti opsional `dokumen?: DokumenLhp | null` pada `PelaporanLhpDetailResponse` (aman sebelum backend deploy maupun saat arsip belum ada).
   - Menambahkan fungsi `fetchDokumenLhpBlob(url: string): Promise<Blob>` di `src/lib/api.ts` yang mengirim header `Authorization: Bearer <token>` dan `Accept: application/pdf`.
   - Error HTTP non-OK dibaca sebagai `ApiError` (mencoba parse JSON error bila ada) dan kegagalan jaringan melempar `NetworkError`.

3. **UI Pratinjau & Unduh Dokumen Resmi di `DetailLhp`**
   - Menampilkan kartu "Dokumen Resmi LHP" tepat di bawah kartu informasi penugasan bila `detail.dokumen` tersedia (atau pesan informatif bila `dokumen` belum tersedia).
   - Pratinjau PDF dibuka di dalam komponen `Dialog` (`src/components/ui/dialog.tsx`) memakai `<iframe src={previewUrl} />` agar fetch PDF hanya berjalan saat pengguna meminta pratinjau.
   - `URL.revokeObjectURL` dipanggil saat dialog ditutup dan pada cleanup `useEffect` agar tidak terjadi kebocoran memori.

## Risks / Trade-offs

- Sampai change `api-lhp-dokumen-pdf` di backend `e-audit-2026` ter-deploy, field `dokumen` bisa belum ada (`undefined`) pada response detail LHP; UI menangani `detail.dokumen ?? null` secara aman tanpa error.
- Memuat blob PDF ke memori browser aman untuk ukuran dokumen LHP wajar, tetapi tetap perlu cleanup `revokeObjectURL` setiap kali dialog ditutup.
