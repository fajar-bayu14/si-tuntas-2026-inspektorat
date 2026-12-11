"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  ApiError,
  deleteBuktiTindakLanjut,
  downloadBuktiTindakLanjut,
  type Bukti,
} from "@/lib/api"
import { formatFileSize } from "@/lib/tindak-lanjut-files"

interface BuktiListProps {
  tindakLanjutId: string
  bukti: Bukti[]
  onDelete?: (bukti: Bukti) => Promise<void>
}

function aksiErrorMessage(error: unknown, aksi: "Unduh" | "Hapus"): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 409) {
      return "Status data sudah berubah. Muat ulang daftar lalu coba lagi."
    }
    if (error.status === 403 || error.status === 404) {
      return `Berkas tidak dapat di${aksi.toLowerCase()}.`
    }
  }
  return `Berkas gagal di${aksi.toLowerCase()}. Coba lagi.`
}

export function BuktiList({ tindakLanjutId, bukti, onDelete }: BuktiListProps) {
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleDownload(item: Bukti) {
    setBusyId(item.id)
    setError(null)
    try {
      const blob = await downloadBuktiTindakLanjut(tindakLanjutId, item.id)
      const url = URL.createObjectURL(blob)
      try {
        const anchor = document.createElement("a")
        anchor.href = url
        anchor.download = item.original_name
        anchor.click()
      } finally {
        URL.revokeObjectURL(url)
      }
    } catch (err) {
      setError(aksiErrorMessage(err, "Unduh"))
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(item: Bukti) {
    if (!onDelete) {
      return
    }

    setBusyId(item.id)
    setError(null)
    try {
      await deleteBuktiTindakLanjut(tindakLanjutId, item.id)
      await onDelete(item)
      setConfirmId(null)
    } catch (err) {
      setError(aksiErrorMessage(err, "Hapus"))
      setConfirmId(null)
    } finally {
      setBusyId(null)
    }
  }

  if (bukti.length === 0) {
    return <p className="text-[12.5px] text-[#6b7a88]">Belum ada bukti.</p>
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col gap-1.5">
        {bukti.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 rounded-[8px] border border-[#e3eaf0] bg-[#f8fbfd] px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium text-[#112438]">
                {item.original_name}
              </p>
              <p className="text-[11px] text-[#6b7a88]">
                {formatFileSize(item.file_size)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                disabled={busyId === item.id}
                onClick={() => handleDownload(item)}
                className="border-[#d3dce4] text-[11.5px] text-[#114898]"
              >
                {busyId === item.id ? "Mengunduh…" : "Unduh"}
              </Button>
              {onDelete ? (
                confirmId === item.id ? (
                  <>
                    <Button
                      type="button"
                      variant="destructive"
                      size="xs"
                      disabled={busyId === item.id}
                      onClick={() => handleDelete(item)}
                      className="text-[11.5px]"
                    >
                      Yakin?
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      disabled={busyId === item.id}
                      onClick={() => setConfirmId(null)}
                      className="border-[#d3dce4] text-[11.5px] text-[#112438]"
                    >
                      Urungkan
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={busyId === item.id}
                    onClick={() => setConfirmId(item.id)}
                    className="border-[#d3dce4] text-[11.5px] text-[#b3473d]"
                  >
                    Hapus
                  </Button>
                )
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      {error ? (
        <p role="alert" className="text-[12px] text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
