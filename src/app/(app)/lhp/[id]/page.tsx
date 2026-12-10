import type { Metadata } from "next"

import { DetailLhp } from "@/components/lhp/detail-lhp"

export const metadata: Metadata = {
  title: "Detail LHP | Si-Tuntas",
  description:
    "Temuan dan rekomendasi dari satu Laporan Hasil Pemeriksaan.",
}

export default async function DetailLhpPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <DetailLhp id={id} />
}
