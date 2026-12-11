import { ApiError } from "./api"
import { getLoginErrorMessage } from "./auth"

function formatFieldError(message: string): string {
  const match = /^The (.+?) failed to upload\.$/i.exec(message)
  if (!match) {
    return message
  }
  const buktiMatch = /^bukti\.(\d+)$/.exec(match[1])
  const label = buktiMatch ? `Berkas bukti ke-${Number(buktiMatch[1]) + 1}` : "Berkas"
  return `${label} gagal diunggah. Pastikan ukuran berkas tidak melebihi batas unggah server.`
}

export function getTindakLanjutErrorMessage(
  error: unknown,
  accessMessage = "Anda tidak memiliki akses untuk mengubah tindak lanjut ini.",
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sesi Anda telah berakhir. Silakan masuk kembali."
    }
    if (error.status === 403) {
      return accessMessage
    }
    if (error.status === 409) {
      return "Status data sudah berubah. Muat ulang daftar lalu coba lagi."
    }
    if (error.status === 413) {
      return "Ukuran berkas yang diunggah melebihi batas unggah server."
    }
    const fieldError = error.errors
      ? Object.values(error.errors)[0]?.[0]
      : undefined
    return formatFieldError(fieldError ?? error.message)
  }
  return getLoginErrorMessage(error)
}

export function getVerifikasiErrorMessage(error: unknown): string {
  return getTindakLanjutErrorMessage(
    error,
    "Anda tidak berhak memverifikasi tindak lanjut ini.",
  )
}
