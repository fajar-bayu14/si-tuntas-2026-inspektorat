import { afterEach, describe, expect, it, vi } from "vitest"

import {
  ApiError,
  NetworkError,
  createTindakLanjut,
  deleteBuktiTindakLanjut,
  deleteTindakLanjut,
  downloadBuktiTindakLanjut,
  fetchDokumenLhpBlob,
  getAllRekomendasi,
  getCaptcha,
  getNhpDetail,
  getNhpList,
  getPelaporanLhpDetail,
  getPelaporanLhpList,
  getRekomendasiList,
  getTindakLanjutDetail,
  kirimTanggapanNhp,
  kirimUlangTindakLanjut,
  login,
  logout,
  me,
  updateTindakLanjut,
  uploadBuktiTindakLanjut,
  verifikasiTindakLanjut,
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

  it("fetches LHP PDF document blob with Bearer token and Accept application/pdf", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("pdf-bytes", {
        status: 200,
        headers: { "Content-Type": "application/pdf" },
      }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const blob = await fetchDokumenLhpBlob(
      "http://localhost:8000/api/pelaporan-penugasan/lhp-1/dokumen/stream",
    )

    expect(blob).toBeInstanceOf(Blob)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(
      "http://localhost:8000/api/pelaporan-penugasan/lhp-1/dokumen/stream",
    )
    expect((init as RequestInit).headers).toEqual({
      Accept: "application/pdf",
      Authorization: "Bearer token-123",
    })
  })

  it("throws ApiError or NetworkError when fetching LHP PDF document fails", async () => {
    stubToken()
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Arsip LHP tidak ada." }), {
          status: 404,
        }),
      ),
    )

    await expect(
      fetchDokumenLhpBlob(
        "http://localhost:8000/api/pelaporan-penugasan/lhp-1/dokumen/unduh",
      ),
    ).rejects.toEqual(new ApiError(404, "Arsip LHP tidak ada."))

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")))

    await expect(
      fetchDokumenLhpBlob(
        "http://localhost:8000/api/pelaporan-penugasan/lhp-1/dokumen/unduh",
      ),
    ).rejects.toBeInstanceOf(NetworkError)
  })
})

describe("nhp requests", () => {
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
          current_page: 1,
          data: [{ id: "nhp-1" }],
          last_page: 1,
          total: 1,
        }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    const result = await getNhpList({
      search: "ST 1",
      page: 1,
      per_page: 10,
    })

    expect(result.total).toBe(1)
    const [url] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/nhp?")
    expect(String(url)).toContain("search=ST+1")
    expect(String(url)).toContain("page=1")
    expect(String(url)).toContain("per_page=10")
  })

  it("fetches NHP detail by encoded id", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ pelaporan: { id: "nhp-1" } }), {
        status: 200,
      }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const detail = await getNhpDetail("nhp/1")

    expect(detail.pelaporan.id).toBe("nhp-1")
    const [url] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/nhp/nhp%2F1")
  })

  it("sends tanggapan as multipart without a manual content type", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ pelaporan: { id: "nhp-1" } }), {
        status: 201,
      }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const file = new File(["isi"], "tanggapan.pdf", {
      type: "application/pdf",
    })
    await kirimTanggapanNhp("nhp-1", {
      file_tanggapan: file,
      catatan: "Tanggapan resmi.",
    })

    const [url, init] = fetchMock.mock.calls[0]
    const requestInit = init as RequestInit
    expect(String(url)).toContain("/nhp/nhp-1/tanggapan")
    expect(requestInit.method).toBe("POST")
    expect(requestInit.body).toBeInstanceOf(FormData)

    const body = requestInit.body as FormData
    expect((body.get("file_tanggapan") as File).name).toBe("tanggapan.pdf")
    expect(body.get("catatan")).toBe("Tanggapan resmi.")

    const headers = requestInit.headers as Record<string, string>
    expect(headers.Authorization).toBe("Bearer token-123")
    expect(headers["Content-Type"]).toBeUndefined()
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

describe("rekomendasi requests", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubToken() {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
  }

  it("sends pagination as query params", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ current_page: 1, data: [], last_page: 1, total: 0 }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    await getRekomendasiList({ page: 2, per_page: 10 })

    const [url] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/rekomendasi?")
    expect(String(url)).toContain("page=2")
    expect(String(url)).toContain("per_page=10")
  })

  it("loads every page and merges the items", async () => {
    stubToken()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            current_page: 1,
            data: [{ id: "r1" }],
            last_page: 2,
            total: 2,
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            current_page: 2,
            data: [{ id: "r2" }],
            last_page: 2,
            total: 2,
          }),
          { status: 200 },
        ),
      )
    vi.stubGlobal("fetch", fetchMock)

    const items = await getAllRekomendasi()

    expect(items.map((item) => item.id)).toEqual(["r1", "r2"])
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[0][0])).toContain("per_page=50")
    expect(String(fetchMock.mock.calls[1][0])).toContain("page=2")
  })
})

describe("tindak lanjut write requests", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubToken() {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
  }

  it("fetches a detail by encoded id", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 200 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const detail = await getTindakLanjutDetail("tl/1")

    expect(detail.id).toBe("tl-1")
    expect(String(fetchMock.mock.calls[0][0])).toContain("/tindak-lanjut/tl%2F1")
  })

  it("creates a tindak lanjut with a POST body", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 201 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await createTindakLanjut({
      rekomendasi_id: "r1",
      uraian: "Uraian",
    })

    const [url, init] = fetchMock.mock.calls[0]
    const requestInit = init as RequestInit
    expect(String(url)).toContain("/tindak-lanjut")
    expect(requestInit.method).toBe("POST")
    expect(JSON.parse(String(requestInit.body))).toEqual({
      rekomendasi_id: "r1",
      uraian: "Uraian",
    })
  })

  it("creates a tindak lanjut with multipart when files are attached", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 201 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const file = new File(["isi"], "bukti.pdf", { type: "application/pdf" })
    await createTindakLanjut({
      rekomendasi_id: "r1",
      uraian: "Uraian",
      bukti: [file],
    })

    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = init.headers as Record<string, string>
    expect(init.body).toBeInstanceOf(FormData)
    expect(headers["Content-Type"]).toBeUndefined()
    const body = init.body as FormData
    expect(body.get("rekomendasi_id")).toBe("r1")
    expect(body.get("uraian")).toBe("Uraian")
    expect(body.getAll("bukti[]")).toHaveLength(1)
  })

  it("extracts validation errors from a 422 response", async () => {
    stubToken()
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: "Data tidak valid.",
            errors: { "bukti.0": ["Berkas terlalu besar."] },
          }),
          { status: 422 },
        ),
      ),
    )

    const error = await createTindakLanjut({
      rekomendasi_id: "r1",
      uraian: "Uraian",
    }).catch((err: unknown) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(422)
    expect((error as ApiError).errors?.["bukti.0"]?.[0]).toBe(
      "Berkas terlalu besar.",
    )
  })

  it("updates a tindak lanjut with a PUT body", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 200 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await updateTindakLanjut("tl-1", { uraian: "Baru" })

    const [url, init] = fetchMock.mock.calls[0]
    const requestInit = init as RequestInit
    expect(String(url)).toContain("/tindak-lanjut/tl-1")
    expect(requestInit.method).toBe("PUT")
    expect(JSON.parse(String(requestInit.body))).toEqual({ uraian: "Baru" })
  })

  it("resolves on a 204 delete response", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, { status: 204 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await expect(deleteTindakLanjut("tl-1")).resolves.toBeUndefined()

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/tindak-lanjut/tl-1")
    expect((init as RequestInit).method).toBe("DELETE")
  })

  it("posts to the kirim-ulang endpoint", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 200 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await kirimUlangTindakLanjut("tl-1")

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/tindak-lanjut/tl-1/kirim-ulang")
    expect((init as RequestInit).method).toBe("POST")
  })

  it("sends uraian and files in one kirim-ulang request", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 200 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const file = new File(["isi"], "revisi.pdf")
    await kirimUlangTindakLanjut("tl-1", {
      uraian: "Perbaikan",
      bukti: [file],
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const body = init.body as FormData
    expect(body).toBeInstanceOf(FormData)
    expect(body.get("uraian")).toBe("Perbaikan")
    expect(body.getAll("bukti[]")).toHaveLength(1)
  })
})

describe("bukti requests", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubToken() {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
  }

  it("uploads files as multipart to the bukti endpoint", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { id: "tl-1" } }), { status: 201 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await uploadBuktiTindakLanjut("tl-1", [new File(["isi"], "bukti.pdf")])

    const [url, init] = fetchMock.mock.calls[0]
    const requestInit = init as RequestInit
    expect(String(url)).toContain("/tindak-lanjut/tl-1/bukti")
    expect(requestInit.body).toBeInstanceOf(FormData)
    expect(
      (requestInit.headers as Record<string, string>)["Content-Type"],
    ).toBeUndefined()
  })

  it("deletes a bukti by encoded ids", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(null, { status: 204 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    await deleteBuktiTindakLanjut("tl/1", "b/1")

    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/tindak-lanjut/tl%2F1/bukti/b%2F1")
    expect((init as RequestInit).method).toBe("DELETE")
  })

  it("downloads a bukti blob with the bearer token", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(new Blob(["isi"]), { status: 200 }),
    )
    vi.stubGlobal("fetch", fetchMock)

    const blob = await downloadBuktiTindakLanjut("tl-1", "b1")

    expect(blob).toBeInstanceOf(Blob)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain("/tindak-lanjut/tl-1/bukti/b1")
    expect((init as RequestInit).headers).toMatchObject({
      Authorization: "Bearer token-123",
    })
  })

  it("throws ApiError when the download is forbidden", async () => {
    stubToken()
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Forbidden" }), { status: 403 }),
      ),
    )

    await expect(
      downloadBuktiTindakLanjut("tl-1", "b1"),
    ).rejects.toMatchObject({ name: "ApiError", status: 403 })
  })
})

describe("verifikasiTindakLanjut", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function stubToken() {
    const tokens = new Map([[TOKEN_KEY, "token-123"]])
    vi.stubGlobal("window", {
      localStorage: { getItem: (key: string) => tokens.get(key) ?? null },
    })
  }

  it("posts JSON hasil and alasan to /tindak-lanjut/{id}/verifikasi", async () => {
    stubToken()
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            id: "tl-1",
            status: "DITOLAK",
            alasan_penolakan: "Bukti belum lengkap.",
          },
        }),
        { status: 200 },
      ),
    )
    vi.stubGlobal("fetch", fetchMock)

    const result = await verifikasiTindakLanjut("tl/1", {
      hasil: "ditolak",
      alasan: "Bukti belum lengkap.",
    })

    expect(result.status).toBe("DITOLAK")
    const [url, init] = fetchMock.mock.calls[0]
    const requestInit = init as RequestInit
    expect(String(url)).toContain("/tindak-lanjut/tl%2F1/verifikasi")
    expect(requestInit.method).toBe("POST")
    expect((requestInit.headers as Record<string, string>)["Content-Type"]).toBe(
      "application/json",
    )
    expect(JSON.parse(String(requestInit.body))).toEqual({
      hasil: "ditolak",
      alasan: "Bukti belum lengkap.",
    })
  })

  it.each([403, 409, 422])(
    "throws ApiError with status %i on verification failure",
    async (status) => {
      stubToken()
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(JSON.stringify({ message: "Gagal" }), { status }),
        ),
      )

      await expect(
        verifikasiTindakLanjut("tl-1", { hasil: "diterima" }),
      ).rejects.toMatchObject({ name: "ApiError", status })
    },
  )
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
