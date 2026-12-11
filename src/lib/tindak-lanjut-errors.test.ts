import { describe, expect, it } from "vitest"

import { ApiError, NetworkError } from "./api"
import {
  getTindakLanjutErrorMessage,
  getVerifikasiErrorMessage,
} from "./tindak-lanjut-errors"

describe("getTindakLanjutErrorMessage", () => {
  it("maps 401 to a session message", () => {
    expect(getTindakLanjutErrorMessage(new ApiError(401, "x"))).toContain(
      "Sesi Anda",
    )
  })

  it("maps 403 to an access message", () => {
    expect(getTindakLanjutErrorMessage(new ApiError(403, "x"))).toContain(
      "tidak memiliki akses",
    )
  })

  it("maps 409 to a status conflict message", () => {
    expect(getTindakLanjutErrorMessage(new ApiError(409, "x"))).toContain(
      "Status data",
    )
  })

  it("prefers the first field error on 422", () => {
    const error = new ApiError(422, "Data tidak valid.", {
      "bukti.0": ["Berkas terlalu besar."],
    })

    expect(getTindakLanjutErrorMessage(error)).toBe("Berkas terlalu besar.")
  })

  it("falls back to the API message without field errors", () => {
    expect(getTindakLanjutErrorMessage(new ApiError(422, "Data tidak valid."))).toBe(
      "Data tidak valid.",
    )
  })

  it("maps 413 to a payload size message", () => {
    expect(getTindakLanjutErrorMessage(new ApiError(413, "Payload Too Large"))).toContain(
      "melebihi batas unggah server",
    )
  })

  it("maps Laravel failed-to-upload errors to a friendly Indonesian message", () => {
    const error = new ApiError(422, "The bukti.0 failed to upload.", {
      "bukti.0": ["The bukti.0 failed to upload."],
    })

    expect(getTindakLanjutErrorMessage(error)).toBe(
      "Berkas bukti ke-1 gagal diunggah. Pastikan ukuran berkas tidak melebihi batas unggah server.",
    )
  })

  it("maps network errors to a connection message", () => {
    expect(getTindakLanjutErrorMessage(new NetworkError())).toContain("terhubung")
  })
})

describe("getVerifikasiErrorMessage", () => {
  it("maps 403 to a verification role message", () => {
    expect(getVerifikasiErrorMessage(new ApiError(403, "x"))).toContain(
      "memverifikasi",
    )
  })

  it("maps 409 to a status conflict message", () => {
    expect(getVerifikasiErrorMessage(new ApiError(409, "x"))).toContain(
      "Status data",
    )
  })

  it("maps 422 field errors for alasan", () => {
    const error = new ApiError(422, "Validasi gagal.", {
      alasan: ["Alasan wajib diisi."],
    })

    expect(getVerifikasiErrorMessage(error)).toBe("Alasan wajib diisi.")
  })
})
