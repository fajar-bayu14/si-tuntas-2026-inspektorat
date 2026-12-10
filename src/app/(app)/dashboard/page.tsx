import type { LucideIcon } from "lucide-react"
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
} from "lucide-react"

import { RekapTable } from "@/components/dashboard/rekap-table"
import { Reveal } from "@/components/dashboard/reveal"
import { TrenChart } from "@/components/dashboard/tren-chart"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const stats: {
  label: string
  value: string
  note: string
  icon: LucideIcon
  tone: keyof typeof STAT_TONES
}[] = [
  {
    label: "Total Rekomendasi",
    value: "1.248",
    note: "+56 rekomendasi bulan ini",
    icon: ClipboardList,
    tone: "blue",
  },
  {
    label: "Diterima",
    value: "742",
    note: "59,5% dari total rekomendasi",
    icon: CheckCircle2,
    tone: "green",
  },
  {
    label: "Menunggu Verifikasi",
    value: "231",
    note: "18,5% perlu ditinjau Anev",
    icon: Clock3,
    tone: "amber",
  },
  {
    label: "Belum Ditindaklanjuti",
    value: "179",
    note: "14,3% dari total rekomendasi",
    icon: AlertTriangle,
    tone: "red",
  },
]

const STAT_TONES = {
  blue: { icon: "bg-[#e8f1f9] text-[#114898]", dot: "bg-[#114898]" },
  green: { icon: "bg-[#e8f5ec] text-[#2f7a4a]", dot: "bg-[#2f7a4a]" },
  amber: { icon: "bg-[#fbf4e0] text-[#a27b16]", dot: "bg-[#c9a227]" },
  red: { icon: "bg-[#fceceb] text-[#b3473d]", dot: "bg-[#b3473d]" },
} as const

const distribution = [
  { label: "Diterima", value: 742, percent: 59.5, color: "bg-[#2f7a4a]" },
  {
    label: "Menunggu Verifikasi",
    value: 231,
    percent: 18.5,
    color: "bg-[#c9a227]",
  },
  { label: "Perlu Revisi", value: 96, percent: 7.7, color: "bg-[#b3473d]" },
  {
    label: "Belum Ditindaklanjuti",
    value: 179,
    percent: 14.3,
    color: "bg-[#6b7a88]",
  },
]

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 md:px-6 lg:px-8 lg:py-7">
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0b3d66] via-[#114898] to-[#106cb2] p-6 text-white shadow-[0_14px_34px_rgba(7,35,70,0.18)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full border border-white/10 bg-white/5"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-24 size-48 rounded-full border border-white/10"
          />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#f0d67a] uppercase">
                Dashboard Admin
              </p>
              <h1 className="mt-2 text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
                Rekapitulasi Tindak Lanjut
              </h1>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[#cfe2f0]">
                Ringkasan capaian tindak lanjut rekomendasi hasil pemeriksaan
                Inspektorat Daerah Kabupaten Purworejo.
              </p>
            </div>

            <div className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-lg border border-white/20 bg-white/10 px-3 text-[12.5px] font-medium text-white backdrop-blur sm:self-auto">
              <CalendarDays className="size-4 text-[#f0d67a]" />
              Tahun Anggaran 2026
            </div>
          </div>
        </section>
      </Reveal>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const tone = STAT_TONES[stat.tone]

          return (
            <Reveal
              key={stat.label}
              delay={index * 0.06}
              className="h-full"
            >
              <Card className="h-full gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)] motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-[0_10px_24px_rgba(7,35,70,0.08)]">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[12.5px] font-medium text-[#5b6b7a]">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-[30px] font-bold tracking-[-0.02em] text-[#112438]">
                        {stat.value}
                      </p>
                    </div>
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${tone.icon}`}
                    >
                      <stat.icon className="size-5" />
                    </span>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[#6b7a88]">
                    <span className={`size-1.5 rounded-full ${tone.dot}`} />
                    {stat.note}
                  </p>
                </CardContent>
              </Card>
            </Reveal>
          )
        })}
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <Reveal className="h-full">
          <TrenChart />
        </Reveal>

        <Reveal delay={0.08} className="h-full">
          <Card className="h-full gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
            <CardHeader className="px-5 pt-5 pb-0">
              <CardTitle className="text-[15px] font-semibold text-[#112438]">
                Distribusi Status
              </CardTitle>
              <CardDescription className="text-[12.5px] text-[#6b7a88]">
                Komposisi status dari seluruh rekomendasi.
              </CardDescription>
              <CardAction>
                <Badge
                  variant="outline"
                  className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
                >
                  1.248
                </Badge>
              </CardAction>
            </CardHeader>

            <CardContent className="p-5">
              <div className="flex h-3 overflow-hidden rounded-full bg-[#eef2f5]">
                {distribution.map((item) => (
                  <div
                    key={item.label}
                    className={item.color}
                    style={{ width: `${item.percent}%` }}
                  />
                ))}
              </div>

              <div className="mt-5 space-y-4">
                {distribution.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[12.5px] text-[#4a5a67]">
                        <span className={`size-2 rounded-full ${item.color}`} />
                        {item.label}
                      </span>
                      <span className="flex items-baseline gap-2">
                        <span className="text-[13px] font-semibold text-[#112438]">
                          {item.value}
                        </span>
                        <span className="w-10 text-right text-[11px] text-[#8a98a5]">
                          {item.percent.toString().replace(".", ",")}%
                        </span>
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef2f5]">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${item.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </section>

      <Reveal>
        <RekapTable />
      </Reveal>
    </div>
  )
}
