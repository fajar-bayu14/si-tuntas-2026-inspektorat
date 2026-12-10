"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Textarea } from "@/components/ui/textarea"
import {
  ApiError,
  createTindakLanjut,
  deleteTindakLanjut,
  getTindakLanjutDetail,
  kirimUlangTindakLanjut,
  updateTindakLanjut,
  type TindakLanjutStatus,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"

export type TindakLanjutFormMode = "buat" | "ubah" | "kirim-ulang"

interface FormTindakLanjutProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: TindakLanjutFormMode
  rekomendasiId?: string
  tindakLanjutId?: string
  status?: TindakLanjutStatus | null
  startAtDelete?: boolean
  onSaved: () => void
}

const MAX_URAIAN = 5000
const FIELD =
  "h-[42px] rounded-[8px] border-[#d3dce4] bg-white text-[14px] text-[#112438] shadow-xs focus-visible:border-[#4c79ad] focus-visible:ring-2 focus-visible:ring-[#4c79ad]/30"
const LABEL = "text-[13px] font-semibold text-[#112438]"

function getFormErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses untuk mengubah tindak lanjut ini."
    }
    if (error.status === 409) {
      return "Status data sudah berubah. Muat ulang daftar lalu coba lagi."
    }
    return error.message
  }
  return getLoginErrorMessage(error)
}

function toDateInput(value: string | null | undefined): string {
  return value ? value.slice(0, 10) : ""
}

const TITLES: Record<TindakLanjutFormMode, string> = {
  buat: "Isi Tindak Lanjut",
  ubah: "Ubah Tindak Lanjut",
  "kirim-ulang": "Kirim Ulang Tindak Lanjut",
}

const DESCRIPTIONS: Record<TindakLanjutFormMode, string> = {
  buat: "Uraikan tindakan yang sudah dilakukan atas rekomendasi ini.",
  ubah: "Perbarui uraian atau tenggat tindak lanjut. Kosongkan tenggat bila tidak ada.",
  "kirim-ulang":
    "Tindak lanjut akan dikirim ulang ke Anev dan status kembali menjadi Dikirim.",
}

export function FormTindakLanjut({
  open,
  onOpenChange,
  mode,
  rekomendasiId,
  tindakLanjutId,
  status,
  startAtDelete = false,
  onSaved,
}: FormTindakLanjutProps) {
  const [uraian, setUraian] = useState("")
  const [tenggat, setTenggat] = useState("")
  const [loadingDetail, setLoadingDetail] = useState(
    mode === "ubah" && !!tindakLanjutId,
  )
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteStep, setDeleteStep] = useState(
    startAtDelete && mode === "ubah" ? 1 : 0,
  )
  const [error, setError] = useState<string | null>(null)

  const canDelete =
    mode === "ubah" &&
    !!tindakLanjutId &&
    (status === "DIKIRIM" || status === "DITOLAK")

  useEffect(() => {
    if (!open || mode !== "ubah" || !tindakLanjutId) {
      return
    }

    let active = true

    getTindakLanjutDetail(tindakLanjutId)
      .then((detail) => {
        if (active) {
          setUraian(detail.uraian)
          setTenggat(toDateInput(detail.tenggat))
        }
      })
      .catch((err) => {
        if (active) {
          setError(getFormErrorMessage(err))
        }
      })
      .finally(() => {
        if (active) {
          setLoadingDetail(false)
        }
      })

    return () => {
      active = false
    }
  }, [open, mode, tindakLanjutId])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (mode === "kirim-ulang") {
      if (!tindakLanjutId) {
        return
      }

      setSaving(true)
      try {
        await kirimUlangTindakLanjut(tindakLanjutId)
        onSaved()
        onOpenChange(false)
      } catch (err) {
        setError(getFormErrorMessage(err))
      } finally {
        setSaving(false)
      }
      return
    }

    const trimmed = uraian.trim()
    if (!trimmed) {
      setError("Uraian tindak lanjut wajib diisi.")
      return
    }

    if (mode === "buat" && !rekomendasiId) {
      return
    }
    if (mode === "ubah" && !tindakLanjutId) {
      return
    }

    setSaving(true)
    try {
      if (mode === "buat") {
        await createTindakLanjut({
          rekomendasi_id: rekomendasiId!,
          uraian: trimmed,
          tenggat: tenggat || undefined,
        })
      } else {
        await updateTindakLanjut(tindakLanjutId!, {
          uraian: trimmed,
          tenggat: tenggat || undefined,
        })
        if (status === "DITOLAK") {
          await kirimUlangTindakLanjut(tindakLanjutId!)
        }
      }
      onSaved()
      onOpenChange(false)
    } catch (err) {
      setError(getFormErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!tindakLanjutId) {
      return
    }

    setDeleting(true)
    setError(null)
    try {
      await deleteTindakLanjut(tindakLanjutId)
      onSaved()
      onOpenChange(false)
    } catch (err) {
      setError(getFormErrorMessage(err))
      setDeleteStep(0)
    } finally {
      setDeleting(false)
    }
  }

  const submitLabel =
    mode === "buat"
      ? "Simpan Tindak Lanjut"
      : mode === "kirim-ulang"
        ? "Kirim Ulang"
        : status === "DITOLAK"
          ? "Simpan & Kirim Ulang"
          : "Simpan Perubahan"

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!saving && !deleting) {
          onOpenChange(next)
        }
      }}
    >
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-[#eef2f5] pr-12">
          <SheetTitle className="text-[16px] font-semibold text-[#112438]">
            {TITLES[mode]}
          </SheetTitle>
          <SheetDescription className="text-[12.5px] text-[#6b7a88]">
            {DESCRIPTIONS[mode]}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-4"
        >
          {mode !== "kirim-ulang" ? (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor="uraian" className={LABEL}>
                  Uraian Tindak Lanjut
                </Label>
                <Textarea
                  id="uraian"
                  value={uraian}
                  onChange={(event) => setUraian(event.target.value)}
                  rows={7}
                  maxLength={MAX_URAIAN}
                  required
                  disabled={loadingDetail || saving}
                  placeholder="Tuliskan tindakan yang sudah dilakukan…"
                  className="rounded-[8px] border-[#d3dce4] bg-white px-3 py-2 text-[14px] leading-relaxed text-[#112438] shadow-xs focus-visible:border-[#4c79ad] focus-visible:ring-2 focus-visible:ring-[#4c79ad]/30"
                />
                <p className="text-right text-[11px] text-[#8a98a5]">
                  {uraian.length}/{MAX_URAIAN}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="tenggat" className={LABEL}>
                  Tenggat{" "}
                  <span className="font-normal text-[#8a98a5]">(opsional)</span>
                </Label>
                <Input
                  id="tenggat"
                  type="date"
                  value={tenggat}
                  onChange={(event) => setTenggat(event.target.value)}
                  disabled={loadingDetail || saving}
                  className={FIELD}
                />
              </div>

              {loadingDetail ? (
                <p className="text-[12.5px] text-[#6b7a88]">
                  Memuat data tindak lanjut…
                </p>
              ) : null}
            </>
          ) : (
            <p className="text-[13px] leading-relaxed text-[#4a5a67]">
              Pastikan perbaikan sudah disimpan sebelum mengirim ulang.
            </p>
          )}

          {error ? (
            <p role="alert" className="text-[12.5px] text-destructive">
              {error}
            </p>
          ) : null}

          <SheetFooter className="mt-auto gap-2 px-0">
            <Button
              type="submit"
              disabled={saving || deleting || loadingDetail}
              className="h-[38px] rounded-[8px] border-0 bg-linear-to-r from-[#114898] via-[#106cb2] to-[#0aa6cf] text-[13.5px] font-semibold text-white shadow-[0_4px_12px_rgba(14,116,178,0.28)] hover:brightness-105"
            >
              {saving ? "Menyimpan…" : submitLabel}
            </Button>

            {canDelete ? (
              deleteStep === 0 ? (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={saving || deleting}
                  onClick={() => setDeleteStep(1)}
                  className="h-[38px] rounded-[8px] text-[13px]"
                >
                  Hapus Tindak Lanjut
                </Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="h-[38px] rounded-[8px] text-[13px]"
                  >
                    {deleting ? "Menghapus…" : "Yakin hapus?"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={deleting}
                    onClick={() => setDeleteStep(0)}
                    className="h-[38px] rounded-[8px] border-[#d3dce4] text-[13px] text-[#112438]"
                  >
                    Urungkan
                  </Button>
                </div>
              )
            ) : null}

            <SheetClose
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="h-[38px] rounded-[8px] border-[#d3dce4] text-[13px] text-[#112438]"
                />
              }
            >
              Batal
            </SheetClose>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
