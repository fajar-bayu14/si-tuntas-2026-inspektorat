"use client"

import { useEffect, useState } from "react"

import { BuktiList } from "@/components/tindak-lanjut/bukti-list"
import { TindakLanjutStatusBadge } from "@/components/tindak-lanjut/status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  ApiError,
  getTindakLanjutDetail,
  verifikasiTindakLanjut,
  type TindakLanjut,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"
import { getVerifikasiErrorMessage } from "@/lib/tindak-lanjut-errors"

interface DetailTindakLanjutProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tindakLanjutId?: string
  canVerify: boolean
  onSaved: () => void
}

const MAX_ALASAN = 5000

function formatDateTime(value: string | null): string {
  if (!value) {
    return "—"
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value))
}

function getDetailLoadError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses ke tindak lanjut ini."
    }
    if (error.status === 404) {
      return "Tindak lanjut tidak ditemukan."
    }
  }
  return getLoginErrorMessage(error)
}

export function DetailTindakLanjut({
  open,
  onOpenChange,
  tindakLanjutId,
  canVerify,
  onSaved,
}: DetailTindakLanjutProps) {
  const [detail, setDetail] = useState<TindakLanjut | null>(null)
  const [loading, setLoading] = useState(open && !!tindakLanjutId)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<"terima" | "tolak" | null>(
    null,
  )
  const [alasan, setAlasan] = useState("")
  const [actionError, setActionError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open || !tindakLanjutId) {
      return
    }

    let active = true

    getTindakLanjutDetail(tindakLanjutId)
      .then((data) => {
        if (active) {
          setDetail(data)
          setLoadError(null)
        }
      })
      .catch((err) => {
        if (active) {
          setDetail(null)
          setLoadError(getDetailLoadError(err))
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
  }, [open, tindakLanjutId])

  async function reloadDetail(id: string) {
    const fresh = await getTindakLanjutDetail(id)
    setDetail(fresh)
    setLoadError(null)
  }

  async function handleAccept() {
    if (!detail) {
      return
    }

    setSaving(true)
    setActionError(null)
    try {
      await verifikasiTindakLanjut(detail.id, { hasil: "diterima" })
      setPendingAction(null)
      setAlasan("")
      await reloadDetail(detail.id)
      onSaved()
    } catch (err) {
      setActionError(getVerifikasiErrorMessage(err))
      if (err instanceof ApiError && err.status === 409) {
        await reloadDetail(detail.id).catch(() => null)
        onSaved()
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleRejectSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!detail) {
      return
    }

    const trimmed = alasan.trim()
    if (!trimmed) {
      setActionError("Alasan penolakan wajib diisi.")
      return
    }
    if (trimmed.length > MAX_ALASAN) {
      setActionError(`Alasan maksimal ${MAX_ALASAN} karakter.`)
      return
    }

    setSaving(true)
    setActionError(null)
    try {
      await verifikasiTindakLanjut(detail.id, {
        hasil: "ditolak",
        alasan: trimmed,
      })
      setPendingAction(null)
      setAlasan("")
      await reloadDetail(detail.id)
      onSaved()
    } catch (err) {
      setActionError(getVerifikasiErrorMessage(err))
      if (err instanceof ApiError && err.status === 409) {
        await reloadDetail(detail.id).catch(() => null)
        onSaved()
      }
    } finally {
      setSaving(false)
    }
  }

  const showActions =
    canVerify && detail !== null && detail.status === "DIKIRIM"
  const riwayat = detail?.riwayat ?? []

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (!saving && pendingAction === null) {
            onOpenChange(next)
          }
        }}
      >
      <SheetContent side="right" className="w-full gap-0 sm:max-w-lg">
        <SheetHeader className="border-b border-[#eef2f5] pr-12">
          <SheetTitle className="text-[16px] font-semibold text-[#112438]">
            Detail Tindak Lanjut
          </SheetTitle>
          <SheetDescription className="text-[12.5px] text-[#6b7a88]">
            {detail?.rekomendasi.temuan.pelaporan_penugasan.rencana_penugasan
              .objek_pengawasan.nama ?? "Rincian tindak lanjut, bukti, dan riwayat."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4">
          {loading ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-16 w-full rounded-lg" />
              <Skeleton className="h-24 w-full rounded-lg" />
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          ) : loadError ? (
            <p
              role="alert"
              className="rounded-lg bg-[#fceceb] px-3 py-2.5 text-[12.5px] text-[#b3473d]"
            >
              {loadError}
            </p>
          ) : detail ? (
            <>
              <div className="flex flex-col gap-2 rounded-lg bg-[#f8fbfd] p-3.5 ring-1 ring-[#e8eef4]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-[0.06em] text-[#5b6b7a] uppercase">
                    Status Saat Ini
                  </span>
                  <TindakLanjutStatusBadge status={detail.status} />
                </div>
                <p className="text-[13px] font-semibold text-[#112438]">
                  {detail.rekomendasi.temuan.judul_temuan}
                </p>
                <p className="text-[12px] leading-relaxed text-[#4a5a67]">
                  {detail.rekomendasi.uraian_rekomendasi}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="text-[12px] font-semibold tracking-[0.06em] text-[#5b6b7a] uppercase">
                  Uraian Tindak Lanjut
                </h3>
                <p className="rounded-lg border border-[#e3eaf0] bg-white p-3 text-[13px] leading-relaxed whitespace-pre-line text-[#112438]">
                  {detail.uraian}
                </p>
              </div>

              {detail.alasan_penolakan ? (
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[12px] font-semibold tracking-[0.06em] text-[#b3473d] uppercase">
                    Alasan Penolakan
                  </h3>
                  <p className="rounded-lg bg-[#fceceb] p-3 text-[12.5px] leading-relaxed whitespace-pre-line text-[#b3473d]">
                    {detail.alasan_penolakan}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-col gap-2">
                <h3 className="text-[12px] font-semibold tracking-[0.06em] text-[#5b6b7a] uppercase">
                  Berkas Bukti ({detail.bukti.length})
                </h3>
                <BuktiList tindakLanjutId={detail.id} bukti={detail.bukti} />
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="text-[12px] font-semibold tracking-[0.06em] text-[#5b6b7a] uppercase">
                  Riwayat Verifikasi
                </h3>
                {riwayat.length === 0 ? (
                  <p className="text-[12.5px] text-[#6b7a88]">
                    Belum ada riwayat verifikasi.
                  </p>
                ) : (
                  <ol className="flex flex-col gap-2">
                    {riwayat.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex flex-col gap-1.5 rounded-lg border border-[#e3eaf0] bg-[#f8fbfd] p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <TindakLanjutStatusBadge status={entry.status} />
                          <span className="text-[11px] text-[#6b7a88]">
                            {formatDateTime(entry.created_at)}
                          </span>
                        </div>
                        {entry.alasan ? (
                          <p className="text-[12px] leading-relaxed whitespace-pre-line text-[#112438]">
                            {entry.alasan}
                          </p>
                        ) : null}
                        <p className="text-[11px] text-[#6b7a88]">
                          Oleh: {entry.aktor?.nama_lengkap ?? "—"}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </>
          ) : null}
        </div>

        <SheetFooter className="border-t border-[#eef2f5] bg-[#f8fbfd]">
          {showActions ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <SheetClose
                render={<Button type="button" variant="outline" size="sm" />}
                disabled={saving}
                className="border-[#d3dce4] text-[12.5px] text-[#112438]"
              >
                Tutup
              </SheetClose>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setPendingAction("tolak")
                    setActionError(null)
                  }}
                  className="border-[#e5b3ae] text-[12.5px] text-[#b3473d] hover:bg-[#fceceb]"
                >
                  Tolak
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setPendingAction("terima")
                    setActionError(null)
                  }}
                  className="bg-[#2f7a4a] text-[12.5px] text-white hover:bg-[#25633b]"
                >
                  Terima
                </Button>
              </div>
            </div>
          ) : (
            <SheetClose
              render={<Button type="button" variant="outline" size="sm" />}
              disabled={saving}
              className="border-[#d3dce4] text-[12.5px] text-[#112438]"
            >
              Tutup
            </SheetClose>
          )}
        </SheetFooter>
      </SheetContent>
      </Sheet>

      <Dialog
        open={pendingAction !== null}
        onOpenChange={(next) => {
          if (!next && !saving) {
            setPendingAction(null)
            setAlasan("")
            setActionError(null)
          }
        }}
      >
        <DialogContent showCloseButton={!saving}>
          {pendingAction === "terima" ? (
            <>
              <DialogHeader>
                <DialogTitle className="text-[16px] text-[#112438]">
                  Konfirmasi Penerimaan
                </DialogTitle>
                <DialogDescription className="text-[12.5px] text-[#6b7a88]">
                  Terima tindak lanjut ini? Status akan berubah menjadi{" "}
                  <span className="font-semibold text-[#112438]">Diterima</span>{" "}
                  dan tidak dapat diverifikasi ulang.
                </DialogDescription>
              </DialogHeader>
              {actionError ? (
                <div className="px-5 pb-4">
                  <p
                    role="alert"
                    className="rounded-lg bg-[#fceceb] px-3 py-2 text-[12.5px] text-[#b3473d]"
                  >
                    {actionError}
                  </p>
                </div>
              ) : null}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setPendingAction(null)
                    setActionError(null)
                  }}
                  className="border-[#d3dce4] text-[12.5px] text-[#112438]"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={handleAccept}
                  className="bg-[#2f7a4a] text-[12.5px] text-white hover:bg-[#25633b]"
                >
                  {saving ? "Memproses…" : "Ya, Terima"}
                </Button>
              </DialogFooter>
            </>
          ) : pendingAction === "tolak" ? (
            <form onSubmit={handleRejectSubmit}>
              <DialogHeader>
                <DialogTitle className="text-[16px] text-[#112438]">
                  Tolak &amp; Minta Revisi
                </DialogTitle>
                <DialogDescription className="text-[12.5px] text-[#6b7a88]">
                  Berikan alasan penolakan agar objek pemeriksaan dapat
                  memperbaiki tindak lanjut.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-2.5 px-5 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="verifikasi-alasan"
                    className="text-[13px] font-semibold text-[#112438]"
                  >
                    Alasan Penolakan
                  </Label>
                  <span className="text-[11px] text-[#6b7a88]">
                    {alasan.length}/{MAX_ALASAN}
                  </span>
                </div>
                <Textarea
                  id="verifikasi-alasan"
                  rows={4}
                  maxLength={MAX_ALASAN}
                  value={alasan}
                  onChange={(event) => {
                    setAlasan(event.target.value)
                    if (actionError) {
                      setActionError(null)
                    }
                  }}
                  placeholder="Jelaskan kekurangan atau hal yang perlu diperbaiki..."
                  disabled={saving}
                  autoFocus
                  className="min-h-24 rounded-[8px] border-[#d3dce4] bg-white text-[13.5px] text-[#112438]"
                />
                {actionError ? (
                  <p
                    role="alert"
                    className="rounded-lg bg-[#fceceb] px-3 py-2 text-[12.5px] text-[#b3473d]"
                  >
                    {actionError}
                  </p>
                ) : null}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setPendingAction(null)
                    setAlasan("")
                    setActionError(null)
                  }}
                  className="border-[#d3dce4] text-[12.5px] text-[#112438]"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  size="sm"
                  disabled={saving}
                  className="text-[12.5px]"
                >
                  {saving ? "Mengirim…" : "Kirim Penolakan"}
                </Button>
              </DialogFooter>
            </form>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  )
}
