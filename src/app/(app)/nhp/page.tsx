import type { Metadata } from "next"

import { DaftarNhp } from "@/components/nhp/daftar-nhp"

export const metadata: Metadata = {
  title: "Daftar NHP | Si-Tuntas",
  description:
    "Naskah Hasil Pemeriksaan resmi beserta status tanggapan objek pemeriksaan.",
}

export default function NhpPage() {
  return <DaftarNhp />
}
