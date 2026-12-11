import type { Metadata } from "next"

import { DetailNhp } from "@/components/nhp/detail-nhp"

export const metadata: Metadata = {
  title: "Detail NHP | Si-Tuntas",
  description:
    "Dokumen Naskah Hasil Pemeriksaan, Berita Acara, dan tanggapan objek pemeriksaan.",
}

export default async function DetailNhpPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <DetailNhp id={id} />
}
