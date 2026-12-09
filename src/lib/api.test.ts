import { afterEach, describe, expect, it, vi } from "vitest"

import { ApiError, NetworkError, login } from "./api"
import { getLoginErrorMessage } from "./auth"

describe("login request error handling", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("throws ApiError with status 401 on invalid credentials", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Kredensial tidak valid." }), {
          status: 401,
        }),
      ),
    )

    await expect(login({ login: "user", password: "wrong" })).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
    })
  })

  it("throws ApiError with status 403 on forbidden", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Akun nonaktif." }), { status: 403 }),
      ),
    )

    await expect(login({ login: "user", password: "wrong" })).rejects.toMatchObject({
      name: "ApiError",
      status: 403,
    })
  })

  it("throws NetworkError when fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(login({ login: "user", password: "wrong" })).rejects.toBeInstanceOf(
      NetworkError,
    )
  })
})

describe("getLoginErrorMessage", () => {
  it("maps 401 to invalid credentials message", () => {
    expect(getLoginErrorMessage(new ApiError(401, "x"))).toContain("tidak valid")
  })

  it("maps 403 to inactive/role message", () => {
    expect(getLoginErrorMessage(new ApiError(403, "x"))).toContain("nonaktif")
  })

  it("maps network error to connection message", () => {
    expect(getLoginErrorMessage(new NetworkError())).toContain("terhubung")
  })

  it("falls back to generic message for unknown errors", () => {
    expect(getLoginErrorMessage(new Error("boom"))).toContain("Terjadi kesalahan")
  })
})
