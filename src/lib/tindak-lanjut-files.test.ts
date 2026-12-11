import { describe, expect, it } from "vitest"

import {
  MAX_BUKTI_FILES,
  MAX_BUKTI_SIZE,
  formatFileSize,
  validateBuktiFiles,
} from "./tindak-lanjut-files"

function file(name: string, size = 1024): File {
  const value = new File(["x"], name)
  Object.defineProperty(value, "size", { value: size })
  return value
}

describe("validateBuktiFiles", () => {
  it("accepts a supported file at the exact size limit", () => {
    expect(validateBuktiFiles([file("bukti.pdf", MAX_BUKTI_SIZE)], 0)).toBeNull()
  })

  it("rejects a file above the size limit", () => {
    expect(validateBuktiFiles([file("bukti.pdf", MAX_BUKTI_SIZE + 1)], 0)).toContain(
      "melebihi 25MB",
    )
  })

  it("rejects an unsupported extension", () => {
    expect(validateBuktiFiles([file("bukti.exe")], 0)).toContain("tidak didukung")
  })

  it("rejects when the total exceeds the file limit", () => {
    const files = Array.from({ length: MAX_BUKTI_FILES }, (_, index) =>
      file(`bukti-${index}.pdf`),
    )

    expect(validateBuktiFiles(files, 0)).toBeNull()
    expect(validateBuktiFiles(files, 1)).toContain("Maksimal 10")
  })

  it("counts existing files when adding", () => {
    expect(validateBuktiFiles([file("baru.png")], MAX_BUKTI_FILES - 1)).toBeNull()
  })
})

describe("formatFileSize", () => {
  it("formats bytes, kilobytes, and megabytes", () => {
    expect(formatFileSize(512)).toBe("512 B")
    expect(formatFileSize(2048)).toBe("2.0 KB")
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5.0 MB")
  })
})
