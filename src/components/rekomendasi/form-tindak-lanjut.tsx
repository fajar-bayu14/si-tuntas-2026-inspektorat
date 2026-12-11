"use client"

import { FileText, UploadCloud, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { BuktiList } from "@/components/tindak-lanjut/bukti-list"
import { Button } from "@/components/ui/button"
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
  createTindakLanjut,
  deleteTindakLanjut,
  getTindakLanjutDetail,
  kirimUlangTindakLanjut,
  updateTindakLanjut,
  uploadBuktiTindakLanjut,
  type Bukti,
  type TindakLanjutStatus,
} from "@/lib/api"
import {
  BUKTI_ACCEPT,
  MAX_BUKTI_FILES,
  formatFileSize,
  validateBuktiFiles,
} from "@/lib/tindak-lanjut-files"
import { getTindakLanjutErrorMessage } from "@/lib/tindak-lanjut-errors"

export type TindakLanjutFormMode = "buat" | "ubah"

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
const LABEL = "text-[13px] font-semibold text-[#112438]"

const TITLES: Record<TindakLanjutFormMode, string> = {
  buat: "Isi Tindak Lanjut",
  ubah: "Ubah Tindak Lanjut",
}

function getDescription(mode: TindakLanjutFormMode, status?: TindakLanjutStatus | null) {
  if (mode === "buat") {
    return "Uraikan tindakan yang sudah dilakukan dan lampirkan bukti bila ada."
  }
  if (status === "DITOLAK") {
    return "Perbaiki uraian atau tambahkan bukti, lalu kirim ulang ke Anev."
  }
  return "Perbarui uraian atau tambahkan bukti tindak lanjut."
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
  const [files, setFiles] = useState<File[]>([])
  const [existingBukti, setExistingBukti] = useState<Bukti[]>([])
  const [loadingDetail, setLoadingDetail] = useState(
    mode === "ubah" && !!tindakLanjutId,
  )
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteStep, setDeleteStep] = useState(
    startAtDelete && mode === "ubah" ? 1 : 0,
  )
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const dragDepthRef = useRef(0)

  const canDelete =
    mode === "ubah" &&
    !!tindakLanjutId &&
    (status === "DIKIRIM" || status === "DITOLAK")

  const canManageBukti =
    mode === "ubah" &&
    !!tindakLanjutId &&
    (status === "DIKIRIM" || status === "DITOLAK")

  const totalBukti = existingBukti.length + files.length
  const quotaFull = totalBukti >= MAX_BUKTI_FILES
  const uploadDisabled = loadingDetail || saving || quotaFull

  useEffect(() => {
    if (!open || mode !== "ubah" || !tindakLanjutId) {
      return
    }

    let active = true

    getTindakLanjutDetail(tindakLanjutId)
      .then((detail) => {
        if (active) {
          setUraian(detail.uraian)
          setExistingBukti(detail.bukti)
        }
      })
      .catch((err) => {
        if (active) {
          setError(getTindakLanjutErrorMessage(err))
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

  function appendFiles(selected: File[]) {
    if (selected.length === 0) {
      return
    }

    const next = [...files, ...selected]
    const message = validateBuktiFiles(next, existingBukti.length)
    if (message) {
      setError(message)
      return
    }

    setError(null)
    setFiles(next)
  }

  function handleFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? [])
    // reset agar berkas yang sama bisa dipilih ulang setelah dihapus
    event.target.value = ""
    appendFiles(selected)
  }

  function handleDragEnter(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (uploadDisabled) {
      return
    }
    dragDepthRef.current += 1
    setIsDragging(true)
  }

  function handleDragOver(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (!uploadDisabled && event.dataTransfer) {
      event.dataTransfer.dropEffect = "copy"
    }
  }

  function handleDragLeave(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) {
      setIsDragging(false)
    }
  }

  function handleDrop(event: React.DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    event.stopPropagation()
    dragDepthRef.current = 0
    setIsDragging(false)
    if (uploadDisabled) {
      return
    }
    appendFiles(Array.from(event.dataTransfer?.files ?? []))
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, position) => position !== index))
  }

  async function reloadBukti() {
    if (!tindakLanjutId) {
      return
    }
    const detail = await getTindakLanjutDetail(tindakLanjutId).catch(() => null)
    if (detail) {
      setExistingBukti(detail.bukti)
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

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
          bukti: files,
        })
      } else if (status === "DITOLAK") {
        await kirimUlangTindakLanjut(tindakLanjutId!, {
          uraian: trimmed,
          bukti: files,
        })
      } else {
        await updateTindakLanjut(tindakLanjutId!, { uraian: trimmed })
        if (files.length > 0) {
          try {
            await uploadBuktiTindakLanjut(tindakLanjutId!, files)
          } catch (err) {
            setFiles([])
            await reloadBukti()
            onSaved()
            setError(
              `Uraian tersimpan, tetapi bukti gagal diunggah. ${getTindakLanjutErrorMessage(err)}`,
            )
            return
          }
        }
      }
      onSaved()
      onOpenChange(false)
    } catch (err) {
      setError(getTindakLanjutErrorMessage(err))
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
      setError(getTindakLanjutErrorMessage(err))
      setDeleteStep(0)
    } finally {
      setDeleting(false)
    }
  }

  const submitLabel =
    mode === "buat"
      ? "Simpan Tindak Lanjut"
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
      <SheetContent side="right" className="w-full gap-0 sm:max-w-lg">
        <SheetHeader className="border-b border-[#eef2f5] pr-12">
          <SheetTitle className="text-[16px] font-semibold text-[#112438]">
            {TITLES[mode]}
          </SheetTitle>
          <SheetDescription className="text-[12.5px] text-[#6b7a88]">
            {getDescription(mode, status)}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4"
        >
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
            <Label htmlFor="bukti" className={LABEL}>
              Bukti{" "}
              <span className="font-normal text-[#8a98a5]">(opsional)</span>
            </Label>

            {tindakLanjutId && existingBukti.length > 0 ? (
              <BuktiList
                tindakLanjutId={tindakLanjutId}
                bukti={existingBukti}
                onDelete={
                  canManageBukti
                    ? async (item) => {
                        setExistingBukti((current) =>
                          current.filter((bukti) => bukti.id !== item.id),
                        )
                      }
                    : undefined
                }
              />
            ) : null}

            <input
              ref={fileInputRef}
              id="bukti"
              type="file"
              multiple
              accept={BUKTI_ACCEPT}
              onChange={handleFiles}
              disabled={uploadDisabled}
              className="sr-only"
            />

            <button
              type="button"
              disabled={uploadDisabled}
              onClick={() => fileInputRef.current?.click()}
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={[
                "group flex w-full flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed px-4 py-5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4c79ad]/40",
                uploadDisabled
                  ? "cursor-not-allowed border-[#d9e2ea] bg-[#f4f7fa] opacity-70"
                  : isDragging
                    ? "cursor-copy border-[#0b3d66] bg-[#e9f2fa] ring-2 ring-[#0b3d66]/20"
                    : "cursor-pointer border-[#c7d4e0] bg-[#f8fbfd] hover:border-[#4c79ad] hover:bg-[#f1f6fb]",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                  !uploadDisabled && isDragging
                    ? "bg-[#0b3d66] text-white"
                    : "bg-[#e9f1f8] text-[#0b3d66] group-hover:bg-[#dce9f5]",
                ].join(" ")}
              >
                <UploadCloud className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="flex flex-col gap-0.5">
                <p className="text-[13px] font-medium text-[#112438]">
                  {quotaFull ? (
                    `Batas maksimal ${MAX_BUKTI_FILES} berkas tercapai`
                  ) : isDragging ? (
                    "Lepaskan berkas untuk melampirkan"
                  ) : (
                    <>
                      Seret &amp; lepaskan berkas di sini, atau{" "}
                      <span className="font-semibold text-[#114898] underline-offset-2 group-hover:underline">
                        pilih berkas
                      </span>
                    </>
                  )}
                </p>
                <p className="text-[11.5px] text-[#6b7a88]">
                  PDF, DOC, XLS, JPG, PNG, ZIP, RAR, 7Z &bull; Maks. 25MB/berkas
                </p>
              </div>

              <span className="rounded-full bg-[#e9eff5] px-2.5 py-0.5 text-[11px] font-medium text-[#44576b]">
                {totalBukti}/{MAX_BUKTI_FILES} berkas
              </span>
            </button>

            {files.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="flex items-center justify-between gap-2.5 rounded-[10px] border border-[#d9e3ec] bg-white px-3 py-2.5 shadow-2xs"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f1f5f9] text-[#0b3d66]">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-medium text-[#112438]">
                          {file.name}
                        </p>
                        <p className="text-[11px] text-[#6b7a88]">
                          {formatFileSize(file.size)} &bull; Siap diunggah
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      disabled={saving}
                      aria-label={`Hapus ${file.name}`}
                      onClick={() => removeFile(index)}
                      className="shrink-0 text-[11.5px] text-[#b3473d] hover:bg-[#fdf2f1] hover:text-[#96362d]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {loadingDetail ? (
            <p className="text-[12.5px] text-[#6b7a88]">
              Memuat data tindak lanjut…
            </p>
          ) : null}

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
