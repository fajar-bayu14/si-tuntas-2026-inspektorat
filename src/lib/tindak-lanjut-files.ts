export const MAX_BUKTI_FILES = 10
export const MAX_BUKTI_SIZE = 25 * 1024 * 1024

export const BUKTI_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "jpg",
  "jpeg",
  "png",
  "zip",
  "rar",
  "7z",
] as const

export const BUKTI_ACCEPT = BUKTI_EXTENSIONS.map((ext) => `.${ext}`).join(",")

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function validateBuktiFiles(
  files: File[],
  existingCount: number,
): string | null {
  if (existingCount + files.length > MAX_BUKTI_FILES) {
    return `Maksimal ${MAX_BUKTI_FILES} berkas bukti per tindak lanjut.`
  }

  for (const file of files) {
    const extension = file.name.split(".").pop()?.toLowerCase() ?? ""
    if (!BUKTI_EXTENSIONS.includes(extension as (typeof BUKTI_EXTENSIONS)[number])) {
      return `Tipe berkas "${file.name}" tidak didukung. Gunakan ${BUKTI_ACCEPT.replaceAll(",", ", ")}.`
    }
    if (file.size > MAX_BUKTI_SIZE) {
      return `Berkas "${file.name}" melebihi 25MB.`
    }
  }

  return null
}
