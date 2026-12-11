"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Inbox,
} from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
import { StatCard } from "@/components/dashboard/stat-card"
import { TindakLanjutStatusBadge } from "@/components/tindak-lanjut/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useUser } from "@/components/user-provider"
import { ApiError, getAllRekomendasi, type Rekomendasi } from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"
import { getRoleLabel } from "@/lib/utils"

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Sesi Anda telah berakhir. Silakan masuk kembali."
  }
  return getLoginErrorMessage(error)
}

export function DashboardAuditee() {
  const { user } = useUser()
  const [items, setItems] = useState<Rekomendasi[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    getAllRekomendasi()
      .then((data) => {
        if (active) {
          setItems(data)
        }
      })
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err))
        }
      })

    return () => {
      active = false
    }
  }, [])

  const total = items?.length ?? 0
  const belum = items?.filter((item) => !item.tindak_lanjut).length ?? 0
  const menunggu =
    items?.filter(
      (item) =>
        item.tindak_lanjut?.status === "DIKIRIM" ||
        item.tindak_lanjut?.status === "MENUNGGU_VERIFIKASI",
    ).length ?? 0
  const revisi =
    items?.filter((item) => item.tindak_lanjut?.status === "DITOLAK").length ?? 0
  const diterima =
    items?.filter((item) => item.tindak_lanjut?.status === "DITERIMA").length ??
    0

  const distribution = [
    { label: "Diterima", value: diterima, color: "bg-[#2f7a4a]" },
    {
      label: "Menunggu Verifikasi",
      value: menunggu,
      color: "bg-[#c9a227]",
    },
    { label: "Perlu Revisi", value: revisi, color: "bg-[#b3473d]" },
    { label: "Belum Diisi", value: belum, color: "bg-[#6b7a88]" },
  ]

  const perluTindakan =
    items
      ?.filter(
        (item) =>
          !item.tindak_lanjut || item.tindak_lanjut.status === "DITOLAK",
      )
      .slice(0, 5) ?? []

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
                Dashboard Objek Pemeriksaan
              </p>
              <h1 className="mt-2 text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
                Tindak Lanjut Rekomendasi
              </h1>
              <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-[#cfe2f0]">
                {user
                  ? `${user.nama_lengkap} — ${getRoleLabel(user.roles)}`
                  : "Ringkasan kewajiban tindak lanjut rekomendasi hasil pemeriksaan."}
              </p>
            </div>

            <div className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-lg border border-white/20 bg-white/10 px-3 text-[12.5px] font-medium text-white backdrop-blur sm:self-auto">
              <ClipboardList className="size-4 text-[#f0d67a]" />
              {total} rekomendasi
            </div>
          </div>
        </section>
      </Reveal>

      {error ? (
        <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <p role="alert" className="text-[13px] text-[#b3473d]">
              {error}
            </p>
            {error.startsWith("Sesi Anda") ? (
              <Button
                nativeButton={false}
                render={<Link href="/login" />}
                variant="outline"
                className="border-[#d3dce4] text-[12.5px] text-[#112438]"
              >
                Masuk kembali
              </Button>
            ) : null}
          </CardContent>
        </Card>
      ) : items === null ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-[118px] rounded-xl" />
            ))}
          </section>
          <Skeleton className="h-72 rounded-xl" />
        </>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Reveal className="h-full">
              <StatCard
                label="Total Rekomendasi"
                value={total}
                note="Seluruh rekomendasi objek Anda"
                icon={ClipboardList}
                tone="blue"
              />
            </Reveal>
            <Reveal delay={0.05} className="h-full">
              <StatCard
                label="Belum Diisi"
                value={belum}
                note="Perlu dibuatkan tindak lanjut"
                icon={AlertTriangle}
                tone="amber"
              />
            </Reveal>
            <Reveal delay={0.1} className="h-full">
              <StatCard
                label="Menunggu Verifikasi"
                value={menunggu}
                note="Sudah dikirim, menunggu Anev"
                icon={Clock3}
                tone="blue"
              />
            </Reveal>
            <Reveal delay={0.15} className="h-full">
              <StatCard
                label="Perlu Revisi"
                value={revisi}
                note="Ditolak, perlu diperbaiki"
                icon={AlertTriangle}
                tone="red"
              />
            </Reveal>
            <Reveal delay={0.2} className="h-full">
              <StatCard
                label="Diterima"
                value={diterima}
                note="Tindak lanjut telah diterima"
                icon={CheckCircle2}
                tone="green"
              />
            </Reveal>
          </section>

          <section className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
            <Reveal className="h-full">
              <Card className="h-full gap-0 overflow-hidden rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
                <CardHeader className="border-b border-[#e8eef4] px-5 py-4">
                  <CardTitle className="text-[15px] font-semibold text-[#112438]">
                    Perlu Tindakan Anda
                  </CardTitle>
                  <CardDescription className="text-[12.5px] text-[#6b7a88]">
                    Rekomendasi yang belum diisi atau perlu diperbaiki.
                  </CardDescription>
                  <CardAction>
                    <Badge
                      variant="outline"
                      className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
                    >
                      {perluTindakan.length} item
                    </Badge>
                  </CardAction>
                </CardHeader>

                <CardContent className="px-0">
                  {perluTindakan.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 p-10 text-center">
                      <Inbox className="size-6 text-[#8a98a5]" />
                      <p className="text-[13px] font-medium text-[#112438]">
                        {total === 0
                          ? "Belum ada rekomendasi"
                          : "Tidak ada tindakan tertunda"}
                      </p>
                      <p className="text-[12.5px] text-[#6b7a88]">
                        {total === 0
                          ? "Rekomendasi akan tampil setelah LHP diterbitkan."
                          : "Semua rekomendasi sudah ditindaklanjuti."}
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader className="bg-[#f6f9fb]">
                        <TableRow className="border-[#e3eaf0] hover:bg-transparent">
                          <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase first:pl-5">
                            LHP
                          </TableHead>
                          <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                            Rekomendasi
                          </TableHead>
                          <TableHead className="hidden h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase sm:table-cell">
                            Status
                          </TableHead>
                          <TableHead className="h-11 px-4 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase last:pr-5">
                            Aksi
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {perluTindakan.map((item) => (
                          <TableRow
                            key={item.id}
                            className="border-[#edf1f5] hover:bg-[#f8fbfd]"
                          >
                            <TableCell className="px-4 py-3.5 first:pl-5">
                              <p className="text-[12.5px] font-semibold text-[#112438]">
                                {item.pelaporan.nomor_lhp}
                              </p>
                              <p className="mt-0.5 text-[11.5px] text-[#6b7a88]">
                                {item.pelaporan.tanggal_lhp}
                              </p>
                            </TableCell>
                            <TableCell className="max-w-sm px-4 py-3.5 whitespace-normal">
                              <p className="text-[13px] font-medium text-[#112438]">
                                {item.temuan.judul_temuan}
                              </p>
                              <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-[#6b7a88]">
                                {item.uraian_rekomendasi}
                              </p>
                            </TableCell>
                            <TableCell className="hidden px-4 py-3.5 sm:table-cell">
                              <TindakLanjutStatusBadge
                                status={item.tindak_lanjut?.status ?? null}
                              />
                            </TableCell>
                            <TableCell className="px-4 py-3.5 text-right last:pr-5">
                              <Button
                                nativeButton={false}
                                render={<Link href={`/lhp/${item.pelaporan.id}`} />}
                                variant="outline"
                                size="sm"
                                className="border-[#d3dce4] text-[12px] text-[#114898]"
                              >
                                {item.tindak_lanjut?.status === "DITOLAK"
                                  ? "Perbaiki"
                                  : "Isi"}
                                <ArrowRight className="size-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </Reveal>

            <Reveal delay={0.08} className="h-full">
              <Card className="h-full gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
                <CardHeader className="px-5 pt-5 pb-0">
                  <CardTitle className="text-[15px] font-semibold text-[#112438]">
                    Distribusi Status
                  </CardTitle>
                  <CardDescription className="text-[12.5px] text-[#6b7a88]">
                    Komposisi status dari seluruh rekomendasi Anda.
                  </CardDescription>
                  <CardAction>
                    <Badge
                      variant="outline"
                      className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
                    >
                      {total}
                    </Badge>
                  </CardAction>
                </CardHeader>

                <CardContent className="p-5">
                  <div className="flex h-3 overflow-hidden rounded-full bg-[#eef2f5]">
                    {distribution.map((item) => {
                      const percent = total ? (item.value / total) * 100 : 0
                      return (
                        <div
                          key={item.label}
                          className={item.color}
                          style={{ width: `${percent}%` }}
                        />
                      )
                    })}
                  </div>

                  <div className="mt-5 space-y-4">
                    {distribution.map((item) => {
                      const percent = total ? (item.value / total) * 100 : 0
                      return (
                        <div key={item.label}>
                          <div className="flex items-center justify-between gap-3">
                            <span className="flex items-center gap-2 text-[12.5px] text-[#4a5a67]">
                              <span
                                className={`size-2 rounded-full ${item.color}`}
                              />
                              {item.label}
                            </span>
                            <span className="flex items-baseline gap-2">
                              <span className="text-[13px] font-semibold text-[#112438]">
                                {item.value}
                              </span>
                              <span className="w-10 text-right text-[11px] text-[#8a98a5]">
                                {percent.toFixed(1).replace(".", ",")}%
                              </span>
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#eef2f5]">
                            <div
                              className={`h-full rounded-full ${item.color}`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </Reveal>
          </section>
        </>
      )}
    </div>
  )
}
