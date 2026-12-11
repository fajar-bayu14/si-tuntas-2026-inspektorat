"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import {
  ArrowLeft,
  Download,
  Eye,
  FileText,
  Send,
  ShieldCheck,
  UploadCloud,
} from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  ApiError,
  fetchDokumenLhpBlob,
  getNhpDetail,
  kirimTanggapanNhp,
  type DokumenNhp,
  type NhpDetailResponse,
} from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"
import { formatFileSize } from "@/lib/tindak-lanjut-files"

const MAX_TANGGAPAN_SIZE = 20 * 1024 * 1024
const MAX_CATATAN = 3000

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak memiliki akses ke NHP ini."
    }
    if (error.status === 404) {
      return "NHP tidak ditemukan."
    }
  }
  return getLoginErrorMessage(error)
}

function getTanggapanErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return "Anda tidak berhak mengirim tanggapan untuk NHP ini."
    }
    if (error.status === 409) {
      return "Batas waktu tanggapan telah berakhir atau NHP sudah ditanggapi."
    }
    if (error.status === 422) {
      const first = error.errors
        ? Object.values(error.errors).flat()[0]
        : undefined
      return first ?? error.message
    }
  }
  return getLoginErrorMessage(error)
}

function isPdfFile(file: File): boolean {
  return (
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf")
  )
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

interface PreviewState {
  title: string
  dokumen: DokumenNhp
}

export function DetailNhp({ id }: { id: string }) {
  const [detail, setDetail] = useState<NhpDetailResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [preview, setPreview] = useState<PreviewState | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [dokumenError, setDokumenError] = useState<string | null>(null)

  const [tanggapanOpen, setTanggapanOpen] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [catatan, setCatatan] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let active = true

    getNhpDetail(id)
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
  }, [id, refreshKey])

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  async function handlePreview(title: string, dokumen: DokumenNhp) {
    if (previewLoading) return

    setDokumenError(null)
    setPreview({ title, dokumen })
    setPreviewLoading(true)

    try {
      const blob = await fetchDokumenLhpBlob(dokumen.stream_url)
      setPreviewUrl(URL.createObjectURL(blob))
    } catch (err) {
      setDokumenError(getErrorMessage(err))
      setPreview(null)
    } finally {
      setPreviewLoading(false)
    }
  }

  function handlePreviewOpenChange(open: boolean) {
    if (!open) {
      setPreview(null)
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
      }
    }
  }

  async function handleDownload(dokumen: DokumenNhp) {
    if (downloadingId) return

    setDokumenError(null)
    setDownloadingId(dokumen.id)

    try {
      const blob = await fetchDokumenLhpBlob(dokumen.download_url)
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = objectUrl
      link.download = dokumen.original_name || "dokumen-nhp.pdf"
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch (err) {
      setDokumenError(getErrorMessage(err))
    } finally {
      setDownloadingId(null)
    }
  }

  function openTanggapanDialog() {
    setFile(null)
    setCatatan("")
    setFormError(null)
    setTanggapanOpen(true)
  }

  function handleTanggapanOpenChange(open: boolean) {
    setTanggapanOpen(open)
    if (!open) {
      setFile(null)
      setCatatan("")
      setFormError(null)
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFormError(null)
    setFile(event.target.files?.[0] ?? null)
  }

  async function handleSubmitTanggapan(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    if (!file || submitting) return

    if (!isPdfFile(file)) {
      setFormError("Berkas tanggapan harus berformat PDF.")
      return
    }
    if (file.size > MAX_TANGGAPAN_SIZE) {
      setFormError("Ukuran berkas tanggapan maksimal 20MB.")
      return
    }

    setSubmitting(true)
    setFormError(null)

    try {
      await kirimTanggapanNhp(id, {
        file_tanggapan: file,
        catatan: catatan.trim() || undefined,
      })
      setTanggapanOpen(false)
      setFile(null)
      setCatatan("")
      setRefreshKey((current) => current + 1)
    } catch (err) {
      setFormError(getTanggapanErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const dokumenList: { label: string; dokumen: DokumenNhp }[] = detail
    ? [
        { label: "Naskah Hasil Pemeriksaan", dokumen: detail.dokumen },
        ...(detail.berita_acara
          ? [{ label: "Berita Acara NHP", dokumen: detail.berita_acara }]
          : []),
      ]
    : []

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 md:px-6 lg:px-8 lg:py-7">
      <div>
        <Button
          nativeButton={false}
          render={<Link href="/nhp" />}
          variant="ghost"
          size="sm"
          className="-ml-2 h-8 gap-1.5 px-2 text-[12.5px] text-[#4a5a67] hover:bg-[#e8f1f9] hover:text-[#112438]"
        >
          <ArrowLeft className="size-4" />
          Kembali ke Daftar NHP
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
          <Skeleton className="h-[120px] w-full rounded-xl" />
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
                    Tanggal NHP{" "}
                    {detail.pelaporan.tanggal_nhp ??
                      detail.dokumen.tanggal_surat ??
                      "-"}
                  </p>
                  <h1 className="mt-1.5 text-[24px] font-bold tracking-[-0.02em] sm:text-[28px]">
                    {detail.rencana.judul_penugasan ??
                      "Naskah Hasil Pemeriksaan"}
                  </h1>
                  <p className="mt-1 text-[13.5px] text-[#cfe2f0]">
                    {detail.rencana.objek_pengawasan ?? "-"} ·{" "}
                    {detail.rencana.jenis_penugasan ?? "-"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge className="border border-white/25 bg-white/15 text-[11px] font-medium text-white">
                    {detail.pelaporan.status_label}
                  </Badge>
                  {detail.pelaporan.tenggat_tanggapan ? (
                    <Badge className="border border-white/25 bg-white/15 text-[11px] font-medium text-white">
                      Tanggapan s.d. {detail.pelaporan.tenggat_tanggapan}
                    </Badge>
                  ) : null}
                </div>
              </div>
            </section>
          </Reveal>

          <Reveal delay={0.06}>
            <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
              <CardContent className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem
                  label="Nomor Surat Tugas"
                  value={detail.rencana.no_st ?? "-"}
                />
                <InfoItem
                  label="Tanggal Surat Tugas"
                  value={detail.rencana.tanggal_no_st_keluar ?? "-"}
                />
                <InfoItem
                  label="Objek Pengawasan"
                  value={detail.rencana.objek_pengawasan ?? "-"}
                />
                <InfoItem
                  label="Jenis Penugasan"
                  value={detail.rencana.jenis_penugasan ?? "-"}
                />
                <InfoItem
                  label="Tanggal NHP"
                  value={
                    detail.pelaporan.tanggal_nhp ??
                    detail.dokumen.tanggal_surat ??
                    "-"
                  }
                />
                <InfoItem
                  label="Batas Tanggapan"
                  value={detail.pelaporan.tenggat_tanggapan ?? "-"}
                />
                {detail.pelaporan.catatan_terakhir ? (
                  <div className="sm:col-span-2 lg:col-span-3">
                    <p className="text-[11px] font-medium tracking-[0.08em] text-[#6b7a88] uppercase">
                      Catatan Terakhir
                    </p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#4a5a67] italic">
                      {detail.pelaporan.catatan_terakhir}
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.09}>
            <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
              <CardContent className="flex flex-col gap-4 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f1f9] text-[#114898]">
                    <FileText className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[13.5px] font-semibold text-[#112438]">
                      Dokumen Resmi NHP
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[#6b7a88]">
                      Pratinjau dan unduh berkas PDF resmi.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col divide-y divide-[#eef2f5] border-t border-[#eef2f5]">
                  {dokumenList.map(({ label, dokumen }) => (
                    <div
                      key={dokumen.id}
                      className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13px] font-medium text-[#112438]">
                            {label}
                          </p>
                          {dokumen.is_signed ? (
                            <Badge className="gap-1 border border-[#cde6d8] bg-[#edf8f2] text-[11px] font-medium text-[#1b6b43]">
                              <ShieldCheck className="size-3" />
                              Bertanda tangan
                            </Badge>
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-[#6b7a88]">
                          {dokumen.original_name} · Versi {dokumen.versi}
                          {dokumen.tanggal_surat
                            ? ` · Tanggal surat ${dokumen.tanggal_surat}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handlePreview(label, dokumen)}
                          className="gap-1.5 border-[#d3dce4] text-[12px] text-[#114898]"
                        >
                          <Eye className="size-3.5" />
                          Pratinjau PDF
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={downloadingId === dokumen.id}
                          onClick={() => handleDownload(dokumen)}
                          className="gap-1.5 bg-[#0b3d66] text-[12px] text-white hover:bg-[#114898]"
                        >
                          <Download className="size-3.5" />
                          {downloadingId === dokumen.id
                            ? "Mengunduh..."
                            : "Unduh PDF"}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {dokumenError ? (
                  <p
                    role="alert"
                    className="rounded-md bg-[#fceceb] px-3 py-2 text-[12px] text-[#b3473d]"
                  >
                    {dokumenError}
                  </p>
                ) : null}
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.12}>
            {detail.tanggapan ? (
              <Card className="rounded-xl border-0 bg-[#edf8f2] py-0 ring-1 ring-[#cde6d8]">
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h2 className="text-[13.5px] font-semibold text-[#1b6b43]">
                        Tanggapan Sudah Dikirim
                      </h2>
                      <Badge className="border border-[#cde6d8] bg-white/70 text-[11px] font-medium text-[#1b6b43]">
                        {detail.tanggapan.tanggal_surat ?? "-"}
                      </Badge>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handlePreview("Surat Tanggapan NHP", detail.tanggapan!)
                        }
                        className="gap-1.5 border-[#b9dcc9] bg-white text-[12px] text-[#1b6b43]"
                      >
                        <Eye className="size-3.5" />
                        Lihat
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={downloadingId === detail.tanggapan.id}
                        onClick={() => handleDownload(detail.tanggapan!)}
                        className="gap-1.5 border-[#b9dcc9] bg-white text-[12px] text-[#1b6b43]"
                      >
                        <Download className="size-3.5" />
                        Unduh
                      </Button>
                    </div>
                  </div>
                  <p className="text-[12px] leading-relaxed text-[#3d6b55]">
                    Surat tanggapan resmi dari Objek Pemeriksaan sudah diterima
                    oleh Tim Pemeriksa Inspektorat.
                  </p>
                  <p className="truncate text-[12px] font-medium text-[#1b6b43]">
                    {detail.tanggapan.original_name}
                  </p>
                </CardContent>
              </Card>
            ) : detail.can_kirim_tanggapan ? (
              <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#c8ddf3]">
                <CardContent className="flex flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[13.5px] font-semibold text-[#112438]">
                      Tanggapan Objek Pemeriksaan
                    </h2>
                    <Badge className="border border-[#c8ddf3] bg-[#eef5fc] text-[11px] font-medium text-[#114898]">
                      {detail.pelaporan.sisa_hari_tanggapan <= 1
                        ? "Hari terakhir"
                        : `Sisa ${detail.pelaporan.sisa_hari_tanggapan} hari kerja`}
                    </Badge>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#4a5a67]">
                    Batas waktu tanggapan adalah 3 hari kerja
                    {detail.pelaporan.tenggat_tanggapan
                      ? ` (sampai ${detail.pelaporan.tenggat_tanggapan})`
                      : ""}
                    . Apabila tidak ada tanggapan, NHP dianggap telah disetujui.
                  </p>
                  <div>
                    <Button
                      type="button"
                      size="sm"
                      onClick={openTanggapanDialog}
                      className="gap-1.5 bg-[#0b3d66] text-[12px] text-white hover:bg-[#114898]"
                    >
                      <Send className="size-3.5" />
                      Kirim Tanggapan NHP
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : detail.pelaporan.is_dianggap_setuju ||
              detail.pelaporan.is_tenggat_expired ? (
              <Card className="rounded-xl border-0 bg-[#fdf6e3] py-0 ring-1 ring-[#f0e2b8]">
                <CardContent className="flex flex-col gap-2 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-[13.5px] font-semibold text-[#8a6a12]">
                      NHP Dianggap Disetujui
                    </h2>
                    <Badge className="border border-[#f0e2b8] bg-white/70 text-[11px] font-medium text-[#8a6a12]">
                      Batas waktu berakhir
                    </Badge>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#7a6020]">
                    Batas waktu penyampaian tanggapan (3 hari kerja) telah
                    berakhir. Sesuai ketentuan, Naskah Hasil Pemeriksaan
                    dianggap telah disetujui.
                  </p>
                </CardContent>
              </Card>
            ) : null}
          </Reveal>
        </>
      )}

      <Dialog open={preview !== null} onOpenChange={handlePreviewOpenChange}>
        <DialogContent className="flex h-[85vh] max-w-5xl flex-col gap-3 p-4 sm:max-w-5xl">
          <DialogHeader className="pr-8">
            <DialogTitle className="truncate text-[15px] font-semibold text-[#112438]">
              {preview?.dokumen.original_name ?? "Pratinjau Dokumen NHP"}
            </DialogTitle>
            {preview ? (
              <DialogDescription className="text-[12px] text-[#6b7a88]">
                {preview.title} · Versi {preview.dokumen.versi}
                {preview.dokumen.tanggal_surat
                  ? ` · Tanggal surat ${preview.dokumen.tanggal_surat}`
                  : ""}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          {previewLoading ? (
            <Skeleton className="h-full w-full flex-1 rounded-lg" />
          ) : previewUrl ? (
            <iframe
              src={previewUrl}
              title={preview?.dokumen.original_name ?? "Pratinjau Dokumen NHP"}
              className="h-full w-full flex-1 rounded-lg border border-[#dbe4ec] bg-[#f8fbfd]"
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={tanggapanOpen} onOpenChange={handleTanggapanOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[15px] font-semibold text-[#112438]">
              Kirim Tanggapan Naskah Hasil Pemeriksaan
            </DialogTitle>
            <DialogDescription className="text-[12px] text-[#6b7a88]">
              Unggah berkas PDF Surat Tanggapan resmi dari Objek Pemeriksaan
              untuk diserahkan kepada Tim Pemeriksa.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmitTanggapan}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label className="text-[12.5px] font-medium text-[#112438]">
                Berkas Surat Tanggapan
              </Label>
              <input
                ref={fileInputRef}
                id="file_tanggapan"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                disabled={submitting}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
                className="flex w-full items-center gap-3 rounded-lg border border-dashed border-[#c7d4e0] bg-[#f8fbfd] px-3.5 py-3 text-left transition-colors hover:border-[#4c79ad] hover:bg-[#f1f6fb] disabled:cursor-not-allowed disabled:opacity-70"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#e9f1f8] text-[#0b3d66]">
                  <UploadCloud className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium text-[#112438]">
                    {file ? file.name : "Pilih berkas PDF"}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#6b7a88]">
                    {file ? formatFileSize(file.size) : "Maksimal 20MB"}
                  </span>
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="catatan_tanggapan"
                className="text-[12.5px] font-medium text-[#112438]"
              >
                Catatan Tanggapan
              </Label>
              <Textarea
                id="catatan_tanggapan"
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
                maxLength={MAX_CATATAN}
                rows={3}
                placeholder="Catatan tanggapan"
                disabled={submitting}
                className="text-[13px]"
              />
              <p className="text-[11px] text-[#6b7a88]">Opsional</p>
            </div>

            {formError ? (
              <p
                role="alert"
                className="rounded-md bg-[#fceceb] px-3 py-2 text-[12px] text-[#b3473d]"
              >
                {formError}
              </p>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={() => handleTanggapanOpenChange(false)}
                className="border-[#d3dce4] text-[12px] text-[#4a5a67]"
              >
                Batal
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting || !file}
                className="gap-1.5 bg-[#0b3d66] text-[12px] text-white hover:bg-[#114898]"
              >
                <Send className="size-3.5" />
                {submitting ? "Mengirim..." : "Kirim Tanggapan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
