import type { Metadata } from "next"

import { DaftarRekomendasi } from "@/components/rekomendasi/daftar-rekomendasi"

export const metadata: Metadata = {
  title: "Rekomendasi | Si-Tuntas",
  description:
    "Daftar rekomendasi hasil pemeriksaan untuk objek pemeriksaan beserta status tindak lanjutnya.",
}

export default function RekomendasiPage() {
  return <DaftarRekomendasi />
}
