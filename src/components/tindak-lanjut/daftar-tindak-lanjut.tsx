"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Inbox } from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
import {
  FormTindakLanjut,
  type TindakLanjutFormMode,
} from "@/components/rekomendasi/form-tindak-lanjut"
import { BuktiList } from "@/components/tindak-lanjut/bukti-list"
import { DetailTindakLanjut } from "@/components/tindak-lanjut/detail-tindak-lanjut"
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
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
import {
  ApiError,
  getTindakLanjutList,
  type TindakLanjut,
  type TindakLanjutStatus,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"
import { hasAdminRole } from "@/lib/utils"

interface FormState {
  mode: TindakLanjutFormMode
  tindakLanjutId: string
  status: TindakLanjutStatus
  startAtDelete?: boolean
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

export function DaftarTindakLanjut() {
  const { user } = useUser()
  const isAuditee =
    !!user && user.roles.includes("Auditee") && !hasAdminRole(user.roles)
  const canVerify = !!user && hasAdminRole(user.roles)
  const [items, setItems] = useState<TindakLanjut[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [form, setForm] = useState<FormState | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [buktiView, setBuktiView] = useState<TindakLanjut | null>(null)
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
  }, [refreshKey])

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
                    nativeButton={false}
                    render={<Link href="/login" />}
                    variant="outline"
                    className="border-[#d3dce4] text-[12.5px] text-[#112438]"
                  >
                    Masuk kembali
                  </Button>
                ) : null}
              </div>
            ) : items === null ? (
              <div ref={tableRef}>
                <Table>
                  <TableBody>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <TableRow key={index} className="border-[#edf1f5]">
                        <TableCell className="px-4 py-3.5 first:pl-5">
                          <Skeleton className="h-4 w-full max-w-56" />
                          <Skeleton className="mt-2 h-3 w-full max-w-72" />
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 lg:table-cell">
                          <Skeleton className="h-4 w-28" />
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <Skeleton className="h-4 w-16" />
                        </TableCell>
                        <TableCell className="px-4 py-3.5">
                          <Skeleton className="h-4 w-14" />
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 sm:table-cell">
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 xl:table-cell">
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-right last:pr-5">
                          <Skeleton className="ml-auto h-4 w-12" />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
              <div ref={tableRef}>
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
                      <TableHead className="h-11 px-4 whitespace-nowrap text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                        Bukti
                      </TableHead>
                      <TableHead className="hidden h-11 px-4 whitespace-nowrap text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase lg:table-cell">
                        Tenggat
                      </TableHead>
                      <TableHead className="hidden h-11 px-4 whitespace-nowrap text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase xl:table-cell">
                        Dibuat
                      </TableHead>
                      <TableHead className="h-11 px-4 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase last:pr-5">
                        Aksi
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
                          <TindakLanjutStatusBadge status={item.status} />
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-[12.5px] whitespace-nowrap">
                          {item.bukti.length > 0 ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() => setBuktiView(item)}
                              className="border-[#d3dce4] text-[11.5px] text-[#114898]"
                            >
                              {item.bukti.length} berkas
                            </Button>
                          ) : (
                            <span className="text-[12px] text-[#8a98a5]">—</span>
                          )}
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[#4a5a67] lg:table-cell">
                          {formatDate(item.tenggat)}
                        </TableCell>
                        <TableCell className="hidden px-4 py-3.5 text-[12.5px] whitespace-nowrap text-[#6b7a88] xl:table-cell">
                          {formatDate(item.created_at)}
                        </TableCell>
                        <TableCell className="px-4 py-3.5 text-right last:pr-5">
                          {isAuditee ? (
                            <div className="flex flex-wrap items-center justify-end gap-1.5">
                              {item.status === "DIKIRIM" ||
                              item.status === "DITOLAK" ? (
                                <>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() =>
                                      setForm({
                                        mode: "ubah",
                                        tindakLanjutId: item.id,
                                        status: item.status,
                                      })
                                    }
                                    className="border-[#d3dce4] text-[11.5px] text-[#114898]"
                                  >
                                    Ubah
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() =>
                                      setForm({
                                        mode: "ubah",
                                        tindakLanjutId: item.id,
                                        status: item.status,
                                        startAtDelete: true,
                                      })
                                    }
                                    className="border-[#d3dce4] text-[11.5px] text-[#b3473d]"
                                  >
                                    Hapus
                                  </Button>
                                </>
                              ) : null}
                              {item.status === "DITOLAK" ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="xs"
                                  onClick={() =>
                                    setForm({
                                      mode: "ubah",
                                      tindakLanjutId: item.id,
                                      status: item.status,
                                    })
                                  }
                                  className="border-[#d3dce4] text-[11.5px] text-[#a27b16]"
                                >
                                  Kirim Ulang
                                </Button>
                              ) : null}
                              {item.status !== "DIKIRIM" &&
                              item.status !== "DITOLAK" ? (
                                <span className="text-[12px] text-[#8a98a5]">
                                  —
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              onClick={() => setDetailId(item.id)}
                              className="border-[#d3dce4] text-[11.5px] text-[#114898]"
                            >
                              {canVerify && item.status === "DIKIRIM"
                                ? "Verifikasi"
                                : "Detail"}
                            </Button>
                          )}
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

      <Sheet
        open={buktiView !== null}
        onOpenChange={(next) => {
          if (!next) {
            setBuktiView(null)
          }
        }}
      >
        <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
          <SheetHeader className="border-b border-[#eef2f5] pr-12">
            <SheetTitle className="text-[16px] font-semibold text-[#112438]">
              Bukti Tindak Lanjut
            </SheetTitle>
            <SheetDescription className="text-[12.5px] text-[#6b7a88]">
              {buktiView?.rekomendasi.temuan.judul_temuan ?? ""}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto overscroll-contain p-4">
            {buktiView ? (
              <BuktiList
                tindakLanjutId={buktiView.id}
                bukti={buktiView.bukti}
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>

      <DetailTindakLanjut
        key={detailId ?? "detail-closed"}
        open={detailId !== null}
        onOpenChange={(next) => {
          if (!next) {
            setDetailId(null)
          }
        }}
        tindakLanjutId={detailId ?? undefined}
        canVerify={canVerify}
        onSaved={() => {
          setError(null)
          setRefreshKey((key) => key + 1)
        }}
      />

      <FormTindakLanjut
        key={form ? `${form.mode}-${form.tindakLanjutId}` : "closed"}
        open={form !== null}
        onOpenChange={(next) => {
          if (!next) {
            setForm(null)
          }
        }}
        mode={form?.mode ?? "ubah"}
        tindakLanjutId={form?.tindakLanjutId}
        status={form?.status}
        startAtDelete={form?.startAtDelete}
        onSaved={() => {
          setError(null)
          setRefreshKey((key) => key + 1)
        }}
      />
    </div>
  )
}
