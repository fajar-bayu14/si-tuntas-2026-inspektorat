"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Inbox } from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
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
import {
  ApiError,
  getTindakLanjutList,
  type TindakLanjut,
  type TindakLanjutStatus,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"

const STATUS_META: Record<TindakLanjutStatus, { label: string; className: string }> =
  {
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

function formatDate(value: string | null): string {
  if (!value) {
    return "—"
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value))
}

function StatusBadge({ status }: { status: TindakLanjutStatus }) {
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

export function DaftarTindakLanjut() {
  const [items, setItems] = useState<TindakLanjut[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const tableRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true

    getTindakLanjutList()
      .then((data) => {
        if (active) {
          setItems(data)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError && err.status === 401
              ? "Sesi Anda telah berakhir. Silakan masuk kembali."
              : getLoginErrorMessage(err),
          )
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const container = tableRef.current
    if (!container || !items || items.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const rows = container.querySelectorAll<HTMLElement>(
      "[data-tindak-lanjut-row]",
    )
    const tween = gsap.fromTo(
      rows,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: "power2.out",
        stagger: 0.04,
        clearProps: "opacity,transform",
      },
    )

    return () => {
      tween.kill()
    }
  }, [items])

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 md:px-6 lg:px-8 lg:py-7">
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0b3d66] via-[#114898] to-[#106cb2] p-6 text-white shadow-[0_14px_34px_rgba(7,35,70,0.18)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full border border-white/10 bg-white/5"
          />
          <div className="relative flex flex-col gap-3">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#f0d67a] uppercase">
              Data Tindak Lanjut
            </p>
            <h1 className="text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
              Daftar Tindak Lanjut
            </h1>
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-[#cfe2f0]">
              Tindak lanjut rekomendasi hasil pemeriksaan yang tercatat pada
              sistem, terbaru lebih dulu.
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.08}>
        <Card className="gap-0 overflow-hidden rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
          <CardHeader className="border-b border-[#e8eef4] px-5 py-4">
            <CardTitle className="text-[15px] font-semibold text-[#112438]">
              Tindak Lanjut
            </CardTitle>
            <CardDescription className="text-[12.5px] text-[#6b7a88]">
              Uraian temuan dan rekomendasi beserta status terkini.
            </CardDescription>
            <CardAction>
              <Badge
                variant="outline"
                className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
              >
                {items ? `${items.length} data` : "Memuat…"}
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="px-0">
            {error ? (
              <div className="flex flex-col items-center gap-3 p-8 text-center">
                <p role="alert" className="text-[13px] text-[#b3473d]">
                  {error}
                </p>
                {error.startsWith("Sesi Anda") ? (
                  <Button
                    render={<Link href="/login" />}
                    variant="outline"
                    className="border-[#d3dce4] text-[12.5px] text-[#112438]"
                  >
                    Masuk kembali
                  </Button>
                ) : null}
              </div>
            ) : items === null ? (
              <div className="grid gap-4 p-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <Inbox className="size-6 text-[#8a98a5]" />
                <p className="text-[13px] font-medium text-[#112438]">
                  Belum ada tindak lanjut
                </p>
                <p className="text-[12.5px] text-[#6b7a88]">
                  Data akan tampil setelah tindak lanjut dibuat.
                </p>
              </div>
            ) : (
              <div ref={tableRef} className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-[#f6f9fb]">
                    <TableRow className="border-[#e3eaf0] hover:bg-transparent">
                      <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase first:pl-5">
                        Temuan &amp; Rekomendasi
                      </TableHead>
                      <TableHead className="hidden h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase lg:table-cell">
                        Objek Pemeriksaan
                      </TableHead>
                      <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                        Status
                      </TableHead>
                      <TableHead className="hidden h-11 px-4 whitespace-nowrap text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase sm:table-cell">
                        Tenggat
                      </TableHead>
                      <TableHead className="hidden h-11 px-4 whitespace-nowrap text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase last:pr-5 xl:table-cell">
                        Dibuat
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow
                        key={item.id}
                        data-tindak-lanjut-row
                        className="border-[#edf1f5] hover:bg-[#f8fbfd]"
                      >
                        <TableCell className="max-w-md px-4 py-3.5 whitespace-normal first:pl-5">
                          <p className="text-[13px] font-medium text-[#112438]">
                            {item.rekomendasi.temuan.judul_temuan}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-[#6b7a88]">
                            {item.rekomendasi.uraian_rekomendasi}
                          </p>
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 text-[12.5px] whitespace-normal text-[#4a5a67] lg:table-cell">
                          {
                            item.rekomendasi.temuan.pelaporan_penugasan
                              .rencana_penugasan.objek_pengawasan.nama
                          }
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <StatusBadge status={item.status} />
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[#4a5a67] sm:table-cell">
                          {formatDate(item.tenggat)}
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[#6b7a88] last:pr-5 xl:table-cell">
                          {formatDate(item.created_at)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </Reveal>
    </div>
  )
}
