"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { ArrowLeft, FileText } from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
import { TindakLanjutStatusBadge } from "@/components/tindak-lanjut/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ApiError,
  getPelaporanLhpDetail,
  type PelaporanLhpDetailResponse,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses ke LHP ini."
    }
    if (error.status === 404) {
      return "LHP tidak ditemukan."
    }
  }
  return getLoginErrorMessage(error)
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] font-medium tracking-[0.08em] text-[#6b7a88] uppercase">
        {label}
      </span>
      <span className="text-[13px] font-medium text-[#112438]">{value}</span>
    </div>
  )
}

export function DetailLhp({ id }: { id: string }) {
  const [detail, setDetail] = useState<PelaporanLhpDetailResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true

    getPelaporanLhpDetail(id)
      .then((data) => {
        if (active) {
          setDetail(data)
          setError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setDetail(null)
          setError(getErrorMessage(err))
        }
      })

    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    const container = listRef.current
    if (!container || !detail || detail.temuan.length === 0) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const cards = container.querySelectorAll<HTMLElement>("[data-temuan-card]")
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        ease: "power2.out",
        stagger: 0.06,
        clearProps: "opacity,transform",
      },
    )

    return () => {
      tween.kill()
    }
  }, [detail])

  const rekomendasiTotal =
    detail?.temuan.reduce((total, temuan) => total + temuan.rekomendasi.length, 0) ??
    0

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 md:px-6 lg:px-8 lg:py-7">
      <div>
        <Button
          nativeButton={false}
          render={<Link href="/lhp" />}
          variant="ghost"
          size="sm"
          className="-ml-2 h-8 gap-1.5 px-2 text-[12.5px] text-[#4a5a67] hover:bg-[#e8f1f9] hover:text-[#112438]"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Daftar LHP
        </Button>
      </div>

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
      ) : !detail ? (
        <div className="flex flex-col gap-5">
          <Skeleton className="h-[132px] w-full rounded-2xl" />
          <Skeleton className="h-[120px] w-full rounded-xl" />
          <Skeleton className="h-[160px] w-full rounded-xl" />
        </div>
      ) : (
        <>
          <Reveal>
            <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0b3d66] via-[#114898] to-[#106cb2] p-6 text-white shadow-[0_14px_34px_rgba(7,35,70,0.18)] sm:p-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full border border-white/10 bg-white/5"
              />
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-[#f0d67a] uppercase">
                    {detail.pelaporan.tanggal_lhp}
                  </p>
                  <h1 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] sm:text-[28px]">
                    {detail.pelaporan.nomor_lhp}
                  </h1>
                  <p className="mt-1 text-[13.5px] text-[#cfe2f0]">
                    {detail.pelaporan.judul_penugasan}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="border border-white/25 bg-white/15 text-[11px] font-medium text-white">
                    {detail.temuan.length} Temuan
                  </Badge>
                  <Badge className="border border-white/25 bg-white/15 text-[11px] font-medium text-white">
                    {rekomendasiTotal} Rekomendasi
                  </Badge>
                </div>
              </div>
            </section>
          </Reveal>

          <Reveal delay={0.06}>
            <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
              <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
                <InfoItem
                  label="Judul Penugasan"
                  value={detail.pelaporan.judul_penugasan}
                />
                <InfoItem label="Nomor ST" value={detail.pelaporan.no_st} />
                <InfoItem
                  label="Objek Pengawasan"
                  value={detail.pelaporan.objek_pengawasan}
                />
                <InfoItem
                  label="Jenis Penugasan"
                  value={detail.pelaporan.jenis_penugasan}
                />
              </CardContent>
            </Card>
          </Reveal>

          {detail.temuan.length === 0 ? (
            <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
              <CardContent className="flex flex-col items-center gap-2 p-10 text-center">
                <FileText className="size-6 text-[#8a98a5]" />
                <p className="text-[13px] font-medium text-[#112438]">
                  LHP ini belum memiliki temuan
                </p>
              </CardContent>
            </Card>
          ) : (
            <div ref={listRef} className="flex flex-col gap-4">
              {detail.temuan.map((temuan, temuanIndex) => (
                <Card
                  key={temuan.id}
                  data-temuan-card
                  className="gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]"
                >
                  <div className="border-b border-[#eef2f5] px-5 py-4">
                    <div className="flex items-start gap-3">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#e8f1f9] text-[12px] font-bold text-[#114898]">
                        {temuanIndex + 1}
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-[14px] font-semibold text-[#112438]">
                          {temuan.judul_temuan}
                        </h2>
                        <p className="mt-0.5 text-[11.5px] text-[#6b7a88]">
                          {temuan.created_by} · {temuan.created_at}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-[12.5px] leading-relaxed whitespace-pre-line text-[#4a5a67]">
                      {temuan.uraian}
                    </p>
                  </div>

                  <CardContent className="px-5 py-4">
                    {temuan.rekomendasi.length === 0 ? (
                      <p className="text-[12.5px] text-[#6b7a88]">
                        Belum ada rekomendasi untuk temuan ini.
                      </p>
                    ) : (
                      <ol className="flex flex-col gap-3">
                        {temuan.rekomendasi.map(
                          (rekomendasi, rekomendasiIndex) => (
                            <li
                              key={rekomendasi.id}
                              className="flex gap-3 rounded-lg bg-[#f8fbfd] p-3 ring-1 ring-[#e8eef4]"
                            >
                              <span className="text-[12px] font-semibold text-[#114898]">
                                {temuanIndex + 1}.{rekomendasiIndex + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed whitespace-pre-line text-[#112438]">
                                    {rekomendasi.uraian_rekomendasi}
                                  </p>
                                  <TindakLanjutStatusBadge
                                    status={rekomendasi.tindak_lanjut?.status ?? null}
                                  />
                                </div>
                                {rekomendasi.tindak_lanjut?.status ===
                                  "DITOLAK" &&
                                rekomendasi.tindak_lanjut.alasan_penolakan ? (
                                  <p className="mt-2 rounded-md bg-[#fceceb] px-2.5 py-2 text-[11.5px] leading-relaxed text-[#b3473d]">
                                    Alasan penolakan:{" "}
                                    {rekomendasi.tindak_lanjut.alasan_penolakan}
                                  </p>
                                ) : null}
                                <p className="mt-1 text-[11px] text-[#6b7a88]">
                                  {rekomendasi.created_by} ·{" "}
                                  {rekomendasi.created_at}
                                </p>
                              </div>
                            </li>
                          ),
                        )}
                      </ol>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
