import { afterEach, describe, expect, it, vi } from "vitest"

import {
  ApiError,
  NetworkError,
  getCaptcha,
  getPelaporanLhpDetail,
  getPelaporanLhpList,
  login,
  logout,
  me,
} from "./api"
import { getLoginErrorMessage, TOKEN_KEY } from "./auth"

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

    await expect(login({ login: "user", password: "wrong", captcha_key: "key", captcha: "wrong" })).rejects.toMatchObject({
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

    await expect(login({ login: "user", password: "wrong", captcha_key: "key", captcha: "wrong" })).rejects.toMatchObject({
      name: "ApiError",
      status: 403,
    })
  })

  it("throws NetworkError when fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(login({ login: "user", password: "wrong", captcha_key: "key", captcha: "wrong" })).rejects.toBeInstanceOf(
      NetworkError,
    )
  })
})

describe("me request", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("sends the bearer token and unwraps the user", async () => {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ user: { id: "u1", nama_lengkap: "Nama Pengguna" } }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    const user = await me()

    expect(user.id).toBe("u1")
    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer token-123",
    )
  })

  it("omits the authorization header when there is no token", async () => {
    vi.stubGlobal("window", {
      localStorage: { getItem: () => null },
    })
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ user: { id: "u1" } }), { status: 200 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await me()

    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined()
  })
})

describe("logout request", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("posts to /logout with the bearer token", async () => {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Berhasil logout." }), {
        status: 200,
      }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await logout()

    const [url, init] = fetchMock.mock.calls[0]
    const requestInit = init as RequestInit
    expect(String(url)).toContain("/logout")
    expect(requestInit.method).toBe("POST")
    expect(
      (requestInit.headers as Record<string, string>).Authorization,
    ).toBe("Bearer token-123")
  })
})

describe("pelaporan LHP requests", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubToken() {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
  }

  it("sends search and pagination as query params", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          current_page: 2,
          data: [{ id: "lhp-1" }],
          last_page: 3,
          total: 21,
        }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    const result = await getPelaporanLhpList({
      search: "LHP 1",
      page: 2,
      per_page: 10,
    })

    expect(result.total).toBe(21)
    const [url] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/pelaporan-penugasan?")
    expect(String(url)).toContain("search=LHP+1")
    expect(String(url)).toContain("page=2")
    expect(String(url)).toContain("per_page=10")
  })

  it("fetches LHP detail by encoded id", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ pelaporan: { id: "lhp-1" }, temuan: [] }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    const detail = await getPelaporanLhpDetail("lhp/1")

    expect(detail.pelaporan.id).toBe("lhp-1")
    const [url] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/pelaporan-penugasan/lhp%2F1")
  })
})

describe("captcha request", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("returns the captcha key and image", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ key: "captcha-key", img: "data:image/jpeg;base64,abc" }),
          { status: 200 },
        ),
      ),
    )

    await expect(getCaptcha()).resolves.toEqual({
      key: "captcha-key",
      img: "data:image/jpeg;base64,abc",
    })
  })

  it("throws NetworkError when the captcha request fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")))

    await expect(getCaptcha()).rejects.toBeInstanceOf(NetworkError)
  })
})

describe("login payload", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("sends credentials and captcha fields", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          token: "token-123",
          user: { id: "u1", nama_lengkap: "Nama Pengguna" },
        }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    await login({
      login: "user",
      password: "secret",
      captcha_key: "captcha-key",
      captcha: "12",
    })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(JSON.parse(String(init.body))).toEqual({
      login: "user",
      password: "secret",
      captcha_key: "captcha-key",
      captcha: "12",
    })
  })
})

describe("getLoginErrorMessage", () => {
  it("maps 401 to invalid credentials message", () => {
    expect(getLoginErrorMessage(new ApiError(401, "x"))).toContain("tidak valid")
  })

  it("maps 403 to inactive/role message", () => {
    expect(getLoginErrorMessage(new ApiError(403, "x"))).toContain("nonaktif")
  })

  it("returns the backend message for captcha validation errors", () => {
    expect(
      getLoginErrorMessage(new ApiError(422, "Captcha salah atau sudah kedaluwarsa.")),
    ).toContain("Captcha")
  })

  it("maps network error to connection message", () => {
    expect(getLoginErrorMessage(new NetworkError())).toContain("terhubung")
  })

  it("falls back to generic message for unknown errors", () => {
    expect(getLoginErrorMessage(new Error("boom"))).toContain("Terjadi kesalahan")
  })
})
