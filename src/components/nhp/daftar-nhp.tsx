"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ChevronLeft, ChevronRight, Inbox, Search } from "lucide-react"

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
import { Input } from "@/components/ui/input"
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
  getNhpList,
  type Nhp,
  type Paginated,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"

const PER_PAGE = 10

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses ke daftar NHP."
    }
  }
  return getLoginErrorMessage(error)
}

function statusBadge(nhp: Nhp) {
  if (nhp.has_tanggapan) {
    return {
      label: "Tanggapan Terkirim",
      className: "border-[#cde6d8] bg-[#edf8f2] text-[#1b6b43]",
    }
  }
  if (nhp.is_dianggap_setuju || nhp.is_tenggat_expired) {
    return {
      label: "Dianggap Disetujui",
      className: "border-[#f0e2b8] bg-[#fdf6e3] text-[#8a6a12]",
    }
  }
  if (nhp.can_kirim_tanggapan) {
    return {
      label: `Sisa ${nhp.sisa_hari_tanggapan} Hari Kerja`,
      className: "border-[#c8ddf3] bg-[#eef5fc] text-[#114898]",
    }
  }
  return {
    label: nhp.status_label,
    className: "border-[#d3dce4] bg-[#f6f9fb] text-[#4a5a67]",
  }
}

export function DaftarNhp() {
  const [searchInput, setSearchInput] = useState("")
  const [query, setQuery] = useState({ search: "", page: 1 })
  const [result, setResult] = useState<Paginated<Nhp> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const tableRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true

    getNhpList({
      search: query.search || undefined,
      page: query.page,
      per_page: PER_PAGE,
    })
      .then((data) => {
        if (active) {
          setResult(data)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setResult(null)
          setError(getErrorMessage(err))
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [query])

  useEffect(() => {
    const container = tableRef.current
    if (!container || !result || result.data.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const rows = container.querySelectorAll<HTMLElement>("[data-nhp-row]")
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
  }, [result])

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setQuery({ search: searchInput.trim(), page: 1 })
  }

  function goToPage(page: number) {
    setLoading(true)
    setQuery((current) => ({ ...current, page }))
  }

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
              Naskah Hasil Pemeriksaan
            </p>
            <h1 className="text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
              Daftar NHP
            </h1>
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-[#cfe2f0]">
              Naskah Hasil Pemeriksaan resmi yang sudah disampaikan kepada
              Objek Pemeriksaan beserta status tanggapannya.
            </p>
          </div>
        </section>
      </Reveal>

      <Reveal delay={0.06}>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#6b7a88]" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Cari nomor ST atau judul penugasan"
              className="h-10 bg-white pl-9 text-[13px] text-[#112438] ring-1 ring-[#dbe4ec]"
            />
          </div>
          <Button
            type="submit"
            className="h-10 bg-[#114898] px-4 text-[13px] font-medium text-white hover:bg-[#0b3d66]"
          >
            Cari
          </Button>
        </form>
      </Reveal>

      <Reveal delay={0.1}>
        <Card className="gap-0 overflow-hidden rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
          <CardHeader className="border-b border-[#e8eef4] px-5 py-4">
            <CardTitle className="text-[15px] font-semibold text-[#112438]">
              NHP Terkirim
            </CardTitle>
            <CardDescription className="text-[12.5px] text-[#6b7a88]">
              Hanya NHP resmi yang sudah disampaikan kepada objek pemeriksaan.
            </CardDescription>
            <CardAction>
              <Badge
                variant="outline"
                className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
              >
                {result ? `${result.total} NHP` : "Memuat…"}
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
            ) : loading || !result ? (
              <div className="grid gap-4 p-5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : result.data.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <Inbox className="size-6 text-[#8a98a5]" />
                <p className="text-[13px] font-medium text-[#112438]">
                  Tidak ada NHP ditemukan
                </p>
                <p className="text-[12.5px] text-[#6b7a88]">
                  Coba kata kunci lain atau kosongkan pencarian.
                </p>
              </div>
            ) : (
              <>
                <div ref={tableRef}>
                  <Table>
                    <TableHeader className="bg-[#f6f9fb]">
                      <TableRow className="border-[#e3eaf0] hover:bg-transparent">
                        <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase first:pl-5">
                          Surat Tugas
                        </TableHead>
                        <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                          Uraian Pengawasan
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
                      {result.data.map((nhp) => {
                        const badge = statusBadge(nhp)

                        return (
                          <TableRow
                            key={nhp.id}
                            data-nhp-row
                            className="border-[#edf1f5] hover:bg-[#f8fbfd]"
                          >
                            <TableCell className="px-4 py-3.5 whitespace-nowrap first:pl-5">
                              <p className="text-[13px] font-semibold text-[#112438]">
                                {nhp.no_st ?? "-"}
                              </p>
                              <p className="mt-0.5 text-[11.5px] text-[#6b7a88]">
                                {nhp.tanggal_no_st ?? "-"}
                              </p>
                            </TableCell>
                            <TableCell className="max-w-md px-4 py-3.5 whitespace-normal">
                              <p className="text-[13px] font-medium text-[#112438]">
                                {nhp.judul_penugasan ?? "-"}
                              </p>
                              <p className="mt-0.5 text-[12px] text-[#6b7a88]">
                                Tanggal NHP {nhp.tanggal_nhp ?? "-"} ·{" "}
                                {nhp.objek_pengawasan ?? "-"}
                              </p>
                              <div className="mt-1.5 sm:hidden">
                                <Badge
                                  variant="outline"
                                  className={`text-[11px] font-medium ${badge.className}`}
                                >
                                  {badge.label}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="hidden px-4 py-3.5 whitespace-nowrap sm:table-cell">
                              <Badge
                                variant="outline"
                                className={`text-[11px] font-medium ${badge.className}`}
                              >
                                {badge.label}
                              </Badge>
                            </TableCell>
                            <TableCell className="px-4 py-3.5 text-right whitespace-nowrap last:pr-5">
                              <Button
                                nativeButton={false}
                                render={<Link href={`/nhp/${nhp.id}`} />}
                                variant="outline"
                                size="sm"
                                className="h-8 border-[#d3dce4] text-[12px] text-[#114898] hover:bg-[#e8f1f9]"
                              >
                                Detail
                                <ChevronRight className="size-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#e8eef4] px-5 py-3 text-[11.5px] text-[#6b7a88] sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    Menampilkan {result.from ?? 0}–{result.to ?? 0} dari{" "}
                    {result.total} NHP
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(result.current_page - 1)}
                      disabled={loading || result.current_page <= 1}
                      className="h-8 border-[#d3dce4] text-[12px] text-[#4a5a67]"
                    >
                      <ChevronLeft className="size-3.5" />
                      Sebelumnya
                    </Button>
                    <span className="px-1 text-[12px] text-[#4a5a67]">
                      Hal {result.current_page} / {result.last_page}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => goToPage(result.current_page + 1)}
                      disabled={
                        loading || result.current_page >= result.last_page
                      }
                      className="h-8 border-[#d3dce4] text-[12px] text-[#4a5a67]"
                    >
                      Berikutnya
                      <ChevronRight className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </Reveal>
    </div>
  )
}
