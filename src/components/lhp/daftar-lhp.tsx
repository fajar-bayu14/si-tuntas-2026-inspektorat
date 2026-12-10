"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import {
  ChevronLeft,
  ChevronRight,
  Inbox,
  Search,
} from "lucide-react"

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
  getPelaporanLhpList,
  type Paginated,
  type PelaporanLhp,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"

const PER_PAGE = 10

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses ke daftar LHP. Halaman ini hanya untuk Anev dan Administrator."
    }
  }
  return getLoginErrorMessage(error)
}

export function DaftarLhp() {
  const [searchInput, setSearchInput] = useState("")
  const [query, setQuery] = useState({ search: "", page: 1 })
  const [result, setResult] = useState<Paginated<PelaporanLhp> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const tableRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true

    getPelaporanLhpList({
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

    const rows = container.querySelectorAll<HTMLElement>("[data-lhp-row]")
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
              Laporan Hasil Pemeriksaan
            </p>
            <h1 className="text-[26px] font-bold tracking-[-0.02em] sm:text-[30px]">
              Daftar LHP
            </h1>
            <p className="max-w-2xl text-[13.5px] leading-relaxed text-[#cfe2f0]">
              Pilih LHP terbit untuk melihat temuan dan rekomendasi hasil
              pemeriksaan.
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
              placeholder="Cari nomor LHP, judul penugasan, nomor ST, atau objek pengawasan"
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
              LHP Terbit
            </CardTitle>
            <CardDescription className="text-[12.5px] text-[#6b7a88]">
              Hanya pelaporan LHP terbit dengan rencana penugasan yang sudah
              diterima.
            </CardDescription>
            <CardAction>
              <Badge
                variant="outline"
                className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
              >
                {result ? `${result.total} LHP` : "Memuat…"}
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
                  Tidak ada LHP ditemukan
                </p>
                <p className="text-[12.5px] text-[#6b7a88]">
                  Coba kata kunci lain atau kosongkan pencarian.
                </p>
              </div>
            ) : (
              <>
                <div ref={tableRef} className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-[#f6f9fb]">
                      <TableRow className="border-[#e3eaf0] hover:bg-transparent">
                        <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase first:pl-5">
                          Nomor LHP
                        </TableHead>
                        <TableHead className="h-11 px-4 text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase">
                          Penugasan
                        </TableHead>
                        <TableHead className="hidden h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase sm:table-cell">
                          Temuan
                        </TableHead>
                        <TableHead className="hidden h-11 px-4 text-center text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase sm:table-cell">
                          Rekomendasi
                        </TableHead>
                        <TableHead className="h-11 px-4 text-right text-[10.5px] font-semibold tracking-[0.08em] text-[#5b6b7a] uppercase last:pr-5">
                          Aksi
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.data.map((lhp) => (
                        <TableRow
                          key={lhp.id}
                          data-lhp-row
                          className="border-[#edf1f5] hover:bg-[#f8fbfd]"
                        >
                          <TableCell className="px-4 py-3.5 whitespace-nowrap first:pl-5">
                            <p className="text-[13px] font-semibold text-[#112438]">
                              {lhp.nomor_lhp}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[#6b7a88]">
                              {lhp.tanggal_lhp}
                            </p>
                          </TableCell>
                          <TableCell className="max-w-md px-4 py-3.5 whitespace-normal">
                            <p className="text-[13px] font-medium text-[#112438]">
                              {lhp.judul_penugasan}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6b7a88]">
                              {lhp.no_st} · {lhp.objek_pengawasan}
                            </p>
                          </TableCell>
                          <TableCell className="hidden px-4 py-3.5 text-center text-[13px] font-semibold text-[#112438] sm:table-cell">
                            {lhp.temuan_count}
                          </TableCell>
                          <TableCell className="hidden px-4 py-3.5 text-center text-[13px] font-semibold text-[#112438] sm:table-cell">
                            {lhp.rekomendasi_count}
                          </TableCell>
                          <TableCell className="px-4 py-3.5 text-right whitespace-nowrap last:pr-5">
                            <Button
                              nativeButton={false}
                              render={<Link href={`/lhp/${lhp.id}`} />}
                              variant="outline"
                              size="sm"
                              className="h-8 border-[#d3dce4] text-[12px] text-[#114898] hover:bg-[#e8f1f9]"
                            >
                              Detail
                              <ChevronRight className="size-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col gap-3 border-t border-[#e8eef4] px-5 py-3 text-[11.5px] text-[#6b7a88] sm:flex-row sm:items-center sm:justify-between">
                  <span>
                    Menampilkan {result.from ?? 0}–{result.to ?? 0} dari{" "}
                    {result.total} LHP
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
                      disabled={loading || result.current_page >= result.last_page}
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
