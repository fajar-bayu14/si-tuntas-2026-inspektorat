"use client"

import Link from "next/link"
import { Fragment, useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ChevronLeft, ChevronRight, Inbox, ShieldAlert } from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
import {
  FormTindakLanjut,
  type TindakLanjutFormMode,
} from "@/components/rekomendasi/form-tindak-lanjut"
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
import {
  ApiError,
  getRekomendasiList,
  type Paginated,
  type Rekomendasi,
  type TindakLanjutStatus,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"
import { hasAdminRole } from "@/lib/utils"

const PER_PAGE = 10

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses ke halaman ini."
    }
  }
  return getLoginErrorMessage(error)
}

interface FormState {
  mode: TindakLanjutFormMode
  rekomendasiId?: string
  tindakLanjutId?: string
  status?: TindakLanjutStatus | null
}

export function DaftarRekomendasi() {
  const { user, loading: userLoading } = useUser()
  const canAccess =
    !!user && user.roles.includes("Auditee") && !hasAdminRole(user.roles)

  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [result, setResult] = useState<Paginated<Rekomendasi> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<FormState | null>(null)
  const tableRef = useRef<HTMLDivElement>(null)

  const loading = userLoading || !result || result.current_page !== page

  useEffect(() => {
    if (userLoading || !canAccess) {
      return
    }

    let active = true

    getRekomendasiList({ page, per_page: PER_PAGE })
      .then((data) => {
        if (active) {
          setResult(data)
          setError(null)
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
  }, [page, refreshKey, canAccess, userLoading])

  useEffect(() => {
    const container = tableRef.current
    if (!container || !result || result.data.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const rows = container.querySelectorAll<HTMLElement>(
      "[data-rekomendasi-row]",
    )
    const tween = gsap.fromTo(
      rows,
      { opacity: 0, y: 10 },
      {
        opacity: 1,
        y: 0,
        duration: 0.4,
        ease: "power2.out",
        stagger: 0.03,
        clearProps: "opacity,transform",
      },
    )

    return () => {
      tween.kill()
    }
  }, [result])

  function openCreate(item: Rekomendasi) {
    setForm({ mode: "buat", rekomendasiId: item.id })
  }

  function openEdit(item: Rekomendasi) {
    if (!item.tindak_lanjut) {
      return
    }
    setForm({
      mode: "ubah",
      tindakLanjutId: item.tindak_lanjut.id,
      status: item.tindak_lanjut.status,
    })
  }

  const tableSkeleton = (
    <div className="grid gap-4 p-5">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  )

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
              Data Rekomendasi
            </p>
            <h1 className="text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
              Rekomendasi Saya
            </h1>
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-[#cfe2f0]">
              Seluruh rekomendasi hasil pemeriksaan untuk objek pemeriksaan
              Anda, dikelompokkan per LHP beserta status tindak lanjutnya.
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.08}>
        <Card className="gap-0 overflow-hidden rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
          <CardHeader className="border-b border-[#e8eef4] px-5 py-4">
            <CardTitle className="text-[15px] font-semibold text-[#112438]">
              Daftar Rekomendasi
            </CardTitle>
            <CardDescription className="text-[12.5px] text-[#6b7a88]">
              Kelompokkan berdasarkan LHP. Status menunjukkan posisi tindak
              lanjut Anda.
            </CardDescription>
            <CardAction>
              <Badge
                variant="outline"
                className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
              >
                {result ? `${result.total} rekomendasi` : "Memuat…"}
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="px-0">
            {userLoading ? (
              tableSkeleton
            ) : !canAccess ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <ShieldAlert className="size-6 text-[#8a98a5]" />
                <p className="text-[13px] font-medium text-[#112438]">
                  Halaman ini hanya untuk Objek Pemeriksaan
                </p>
                <p className="text-[12.5px] text-[#6b7a88]">
                  Akun Anev dan Administrator dapat memakai menu Daftar LHP.
                </p>
              </div>
            ) : error ? (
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
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setRefreshKey((key) => key + 1)}
                    className="border-[#d3dce4] text-[12.5px] text-[#112438]"
                  >
                    Coba lagi
                  </Button>
                )}
              </div>
            ) : loading ? (
              tableSkeleton
            ) : result && result.data.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <Inbox className="size-6 text-[#8a98a5]" />
                <p className="text-[13px] font-medium text-[#112438]">
                  Belum ada rekomendasi
                </p>
                <p className="text-[12.5px] text-[#6b7a88]">
                  Rekomendasi akan tampil setelah LHP diterbitkan.
                </p>
              </div>
            ) : result ? (
              <>
                <div ref={tableRef} className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-[#f6f9fb]">
                      <TableRow className="border-[#e3eaf0] hover:bg-transparent">
                        <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase first:pl-5">
                          Temuan &amp; Rekomendasi
                        </TableHead>
                        <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                          Status
                        </TableHead>
                        <TableHead className="hidden h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase md:table-cell">
                          Alasan Penolakan
                        </TableHead>
                        <TableHead className="h-11 px-4 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase last:pr-5">
                          Aksi
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.data.map((item, index) => {
                        const previous = index > 0 ? result.data[index - 1] : null
                        const showGroup =
                          !previous ||
                          previous.pelaporan.id !== item.pelaporan.id

                        return (
                          <Fragment key={item.id}>
                            {showGroup ? (
                              <TableRow className="border-[#e3eaf0] bg-[#eef4f8] hover:bg-transparent">
                                <TableCell
                                  colSpan={4}
                                  className="px-4 py-2.5 first:pl-5"
                                >
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                    <Badge
                                      variant="outline"
                                      className="border-[#cfe2f0] bg-white text-[11px] font-semibold text-[#114898]"
                                    >
                                      {item.pelaporan.nomor_lhp}
                                    </Badge>
                                    <span className="text-[12px] font-medium text-[#112438]">
                                      {item.pelaporan.judul_penugasan}
                                    </span>
                                    <span className="text-[11.5px] text-[#6b7a88]">
                                      {item.pelaporan.tanggal_lhp}
                                    </span>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ) : null}
                            <TableRow
                              data-rekomendasi-row
                              className="border-[#edf1f5] hover:bg-[#f8fbfd]"
                            >
                              <TableCell className="max-w-md px-4 py-3.5 whitespace-normal first:pl-5">
                                <p className="text-[13px] font-medium text-[#112438]">
                                  {item.temuan.judul_temuan}
                                </p>
                                <p className="mt-0.5 text-[12px] leading-relaxed text-[#6b7a88]">
                                  {item.uraian_rekomendasi}
                                </p>
                              </TableCell>
                              <TableCell className="px-4 py-3.5">
                                <TindakLanjutStatusBadge
                                  status={item.tindak_lanjut?.status ?? null}
                                />
                              </TableCell>
                              <TableCell className="hidden max-w-xs px-4 py-3.5 text-[12px] whitespace-normal text-[#b3473d] md:table-cell">
                                {item.tindak_lanjut?.status === "DITOLAK" &&
                                item.tindak_lanjut.alasan_penolakan
                                  ? item.tindak_lanjut.alasan_penolakan
                                  : "—"}
                              </TableCell>
                              <TableCell className="px-4 py-3.5 text-right last:pr-5">
                                {!item.tindak_lanjut ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openCreate(item)}
                                    className="border-[#d3dce4] text-[12px] text-[#114898]"
                                  >
                                    Isi
                                  </Button>
                                ) : item.tindak_lanjut.status === "DITOLAK" ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openEdit(item)}
                                    className="border-[#d3dce4] text-[12px] text-[#b3473d]"
                                  >
                                    Perbaiki
                                  </Button>
                                ) : (
                                  <span className="text-[12px] text-[#8a98a5]">
                                    —
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          </Fragment>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col gap-2 border-t border-[#e8eef4] px-5 py-3 text-[11.5px] text-[#6b7a88] sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    Menampilkan {result.from ?? 0}–{result.to ?? 0} dari{" "}
                    {result.total} rekomendasi.
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={result.current_page <= 1}
                      onClick={() => setPage((current) => current - 1)}
                      className="border-[#d3dce4] text-[12px] text-[#112438]"
                    >
                      <ChevronLeft className="size-3.5" />
                      Sebelumnya
                    </Button>
                    <span className="tabular-nums">
                      {result.current_page} / {result.last_page}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={result.current_page >= result.last_page}
                      onClick={() => setPage((current) => current + 1)}
                      className="border-[#d3dce4] text-[12px] text-[#112438]"
                    >
                      Berikutnya
                      <ChevronRight className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </>
            ) : null}
          </CardContent>
        </Card>
      </Reveal>

      <FormTindakLanjut
        key={
          form
            ? `${form.mode}-${form.tindakLanjutId ?? form.rekomendasiId}`
            : "closed"
        }
        open={form !== null}
        onOpenChange={(next) => {
          if (!next) {
            setForm(null)
          }
        }}
        mode={form?.mode ?? "buat"}
        rekomendasiId={form?.rekomendasiId}
        tindakLanjutId={form?.tindakLanjutId}
        status={form?.status}
        onSaved={() => setRefreshKey((key) => key + 1)}
      />
    </div>
  )
}
