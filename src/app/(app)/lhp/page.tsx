import type { Metadata } from "next"

import { DaftarLhp } from "@/components/lhp/daftar-lhp"

export const metadata: Metadata = {
  title: "Daftar LHP | Si-Tuntas",
  description:
    "Daftar Laporan Hasil Pemeriksaan terbit beserta temuan dan rekomendasinya.",
}

export default function LhpPage() {
  return <DaftarLhp />
}
