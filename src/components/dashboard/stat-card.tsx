import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"

export type StatTone = "blue" | "green" | "amber" | "red"

const STAT_TONES: Record<StatTone, { icon: string; dot: string }> = {
  blue: { icon: "bg-[#e8f1f9] text-[#114898]", dot: "bg-[#114898]" },
  green: { icon: "bg-[#e8f5ec] text-[#2f7a4a]", dot: "bg-[#2f7a4a]" },
  amber: { icon: "bg-[#fbf4e0] text-[#a27b16]", dot: "bg-[#c9a227]" },
  red: { icon: "bg-[#fceceb] text-[#b3473d]", dot: "bg-[#b3473d]" },
}

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
  tone,
}: {
  label: string
  value: string | number
  note: string
  icon: LucideIcon
  tone: StatTone
}) {
  const colors = STAT_TONES[tone]

  return (
    <Card className="h-full gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)] motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_10px_24px_rgba(7,35,70,0.08)]">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12.5px] font-medium text-[#5b6b7a]">{label}</p>
            <p className="mt-2 text-[30px] font-bold tracking-[-0.02em] text-[#112438]">
              {value}
            </p>
          </div>
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${colors.icon}`}
          >
            <Icon className="size-5" />
          </span>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[#6b7a88]">
          <span className={`size-1.5 rounded-full ${colors.dot}`} />
          {note}
        </p>
      </CardContent>
    </Card>
  )
}
