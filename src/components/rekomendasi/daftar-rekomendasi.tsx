"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowLeft, ChevronRight, Inbox, ShieldAlert } from "lucide-react"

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
import { useUser } from "@/components/user-provider"
import {
  ApiError,
  getAllRekomendasi,
  type Rekomendasi,
  type TindakLanjutStatus,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"
import {
  groupRekomendasiByLhp,
  type LhpGroup,
} from "@/lib/rekomendasi-groups"
import { hasAdminRole } from "@/lib/utils"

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

  const [refreshKey, setRefreshKey] = useState(0)
  const [items, setItems] = useState<Rekomendasi[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selectedPelaporanId, setSelectedPelaporanId] = useState<string | null>(
    null,
  )
  const [form, setForm] = useState<FormState | null>(null)

  const loading = userLoading || (canAccess && items === null && error === null)

  useEffect(() => {
    if (userLoading || !canAccess) {
      return
    }

    let active = true

    getAllRekomendasi()
      .then((data) => {
        if (active) {
          setItems(data)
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
  }, [refreshKey, canAccess, userLoading])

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

  const groups = items ? groupRekomendasiByLhp(items) : []
  const activeGroup: LhpGroup | null =
    groups.length === 1
      ? groups[0]
      : (groups.find((g) => g.pelaporan.id === selectedPelaporanId) ?? null)

  const listSkeleton = (
    <div className="grid gap-4 p-5">
      {Array.from({ length: 4 }).map((_, index) => (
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
              {groups.length > 1 && !activeGroup
                ? "Pilih Daftar LHP"
                : "Daftar Rekomendasi"}
            </CardTitle>
            <CardDescription className="text-[12.5px] text-[#6b7a88]">
              {groups.length > 1 && !activeGroup
                ? "Pilih LHP untuk melihat temuan dan mengisi tindak lanjut rekomendasinya."
                : "Kelompokkan berdasarkan temuan dan rekomendasi LHP. Status menunjukkan posisi tindak lanjut Anda."}
            </CardDescription>
            <CardAction>
              <Badge
                variant="outline"
                className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#4a5a67]"
              >
                {items
                  ? groups.length > 1 && !activeGroup
                    ? `${groups.length} LHP`
                    : `${activeGroup?.totalRekomendasi ?? items.length} rekomendasi`
                  : "Memuat…"}
              </Badge>
            </CardAction>
          </CardHeader>

          <CardContent className="px-0">
            {userLoading ? (
              listSkeleton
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
                    onClick={() => {
                      setError(null)
                      setRefreshKey((key) => key + 1)
                    }}
                    className="border-[#d3dce4] text-[12.5px] text-[#112438]"
                  >
                    Coba lagi
                  </Button>
                )}
              </div>
            ) : loading ? (
              listSkeleton
            ) : items && items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-10 text-center">
                <Inbox className="size-6 text-[#8a98a5]" />
                <p className="text-[13px] font-medium text-[#112438]">
                  Belum ada rekomendasi
                </p>
                <p className="text-[12.5px] text-[#6b7a88]">
                  Rekomendasi akan tampil setelah LHP diterbitkan.
                </p>
              </div>
            ) : activeGroup ? (
              <Reveal key={activeGroup.pelaporan.id}>
                <div className="flex flex-col">
                  <div className="flex flex-col gap-3 border-b border-[#e8eef4] bg-[#eef4f8] px-5 py-4">
                    {groups.length > 1 ? (
                      <div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedPelaporanId(null)}
                          className="-ml-2 h-7 px-2 text-[12px] font-medium text-[#114898] hover:bg-white/70"
                        >
                          <ArrowLeft className="size-3.5" />
                          Kembali ke Daftar LHP
                        </Button>
                      </div>
                    ) : null}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className="border-[#cfe2f0] bg-white text-[11px] font-semibold text-[#114898]"
                        >
                          {activeGroup.pelaporan.nomor_lhp}
                        </Badge>
                        <span className="text-[11.5px] text-[#6b7a88]">
                          {activeGroup.pelaporan.tanggal_lhp}
                        </span>
                      </div>
                      <span className="text-[11.5px] font-medium text-[#4a5a67]">
                        {activeGroup.totalRekomendasi} rekomendasi
                      </span>
                    </div>
                    <h2 className="text-[15px] font-semibold text-[#112438]">
                      {activeGroup.pelaporan.judul_penugasan}
                    </h2>
                  </div>

                  <div className="divide-y divide-[#e8eef4]">
                    {activeGroup.temuan.map((temuanGroup, temuanIndex) => (
                      <div
                        key={temuanGroup.temuan.id}
                        className="flex flex-col gap-3 px-5 py-4"
                      >
                        <div className="flex flex-col gap-1">
                          <p className="text-[13.5px] font-semibold text-[#112438]">
                            {temuanIndex + 1}. {temuanGroup.temuan.judul_temuan}
                          </p>
                          {temuanGroup.temuan.uraian ? (
                            <p className="line-clamp-2 text-[12.5px] leading-relaxed text-[#6b7a88]">
                              {temuanGroup.temuan.uraian}
                            </p>
                          ) : null}
                        </div>

                        <div className="divide-y divide-[#edf1f5] rounded-lg border border-[#e3eaf0] bg-[#fbfdfe]">
                          {temuanGroup.rekomendasi.map((item, rekIndex) => (
                            <div
                              key={item.id}
                              className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                            >
                              <div className="flex min-w-0 flex-1 items-start gap-2.5">
                                <span className="mt-0.5 shrink-0 rounded bg-[#eef4f8] px-1.5 py-0.5 text-[11px] font-semibold text-[#114898] tabular-nums">
                                  {temuanIndex + 1}.{rekIndex + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[12.5px] leading-relaxed text-[#112438]">
                                    {item.uraian_rekomendasi}
                                  </p>
                                  {item.tindak_lanjut?.status === "DITOLAK" &&
                                  item.tindak_lanjut.alasan_penolakan ? (
                                    <p className="mt-1 text-[12px] text-[#b3473d]">
                                      Alasan penolakan:{" "}
                                      {item.tindak_lanjut.alasan_penolakan}
                                    </p>
                                  ) : null}
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                                <TindakLanjutStatusBadge
                                  status={item.tindak_lanjut?.status ?? null}
                                />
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
                                  <span className="w-12 text-right text-[12px] text-[#8a98a5]">
                                    —
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ) : (
              <div className="divide-y divide-[#e8eef4]">
                {groups.map((group, index) => (
                  <Reveal key={group.pelaporan.id} delay={index * 0.04}>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedPelaporanId(group.pelaporan.id)
                      }
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#f6f9fb] focus-visible:bg-[#f6f9fb] focus-visible:outline-none"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="border-[#cfe2f0] bg-[#eef4f8] text-[11px] font-semibold text-[#114898]"
                          >
                            {group.pelaporan.nomor_lhp}
                          </Badge>
                          <span className="text-[11.5px] text-[#6b7a88]">
                            {group.pelaporan.tanggal_lhp}
                          </span>
                          <span className="text-[11.5px] text-[#6b7a88]">
                            • {group.totalRekomendasi} rekomendasi
                          </span>
                        </div>
                        <p className="text-[13.5px] font-semibold text-[#112438]">
                          {group.pelaporan.judul_penugasan}
                        </p>
                      </div>
                      <ChevronRight className="size-4 shrink-0 text-[#8a98a5]" />
                    </button>
                  </Reveal>
                ))}
              </div>
            )}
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
