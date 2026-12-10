import type { Metadata } from "next"

import { DaftarTindakLanjut } from "@/components/tindak-lanjut/daftar-tindak-lanjut"

export const metadata: Metadata = {
  title: "Tindak Lanjut | Si-Tuntas",
  description:
    "Daftar tindak lanjut rekomendasi hasil pemeriksaan Inspektorat Daerah Kabupaten Purworejo.",
}

export default function TindakLanjutPage() {
  return <DaftarTindakLanjut />
}
