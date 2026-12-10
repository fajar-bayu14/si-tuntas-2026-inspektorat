import { Badge } from "@/components/ui/badge"
import type { TindakLanjutStatus } from "@/lib/api"

const STATUS_META: Record<
  TindakLanjutStatus,
  { label: string; className: string }
> = {
  DIKIRIM: {
    label: "Dikirim",
    className: "border-[#cfe2f0] bg-[#e8f1f9] text-[#114898]",
  },
  MENUNGGU_VERIFIKASI: {
    label: "Menunggu Verifikasi",
    className: "border-[#f0e2b8] bg-[#fbf4e0] text-[#a27b16]",
  },
  DITERIMA: {
    label: "Diterima",
    className: "border-[#cfe8d8] bg-[#e8f5ec] text-[#2f7a4a]",
  },
  DITOLAK: {
    label: "Ditolak",
    className: "border-[#f3d3d0] bg-[#fceceb] text-[#b3473d]",
  },
}

export function TindakLanjutStatusBadge({
  status,
}: {
  status: TindakLanjutStatus | null
}) {
  if (!status) {
    return (
      <Badge
        variant="outline"
        className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#6b7a88]"
      >
        Belum Ditindaklanjuti
      </Badge>
    )
  }

  const meta = STATUS_META[status]

  return (
    <Badge
      variant="outline"
      className={`text-[11px] font-medium ${
        meta?.className ?? "border-[#d3dce4] bg-[#f6f9fb] text-[#4a5a67]"
      }`}
    >
      {meta?.label ?? status}
    </Badge>
  )
}
