import { getToken, TOKEN_KEY } from "./token"

export { TOKEN_KEY }

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"

export interface User {
  id: string
  nama_lengkap: string
  username: string
  email: string | null
  roles: string[]
  objek_pengawasan_id: string | null
}

export interface LoginResponse {
  token: string
  user: User
}

export interface CaptchaChallenge {
  key: string
  img: string
}

export type TindakLanjutStatus =
  | "DIKIRIM"
  | "MENUNGGU_VERIFIKASI"
  | "DITERIMA"
  | "DITOLAK"

export interface TindakLanjut {
  id: string
  rekomendasi_id: string
  uraian: string
  status: TindakLanjutStatus
  tenggat: string | null
  created_at: string
  updated_at: string
  rekomendasi: {
    id: string
    uraian_rekomendasi: string
    temuan: {
      id: string
      judul_temuan: string
      pelaporan_penugasan: {
        rencana_penugasan: {
          judul_rencana_penugasan: string
          objek_pengawasan: {
            id: string
            kode: string
            nama: string
          }
        }
      }
    }
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export class NetworkError extends Error {
  constructor(message = "Tidak dapat terhubung ke server.") {
    super(message)
    this.name = "NetworkError"
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response

  const token = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new NetworkError()
  }

  const data: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      data !== null &&
      typeof data === "object" &&
      typeof (data as { message?: unknown }).message === "string"
        ? (data as { message: string }).message
        : `Request failed with status ${response.status}`

    throw new ApiError(response.status, message)
  }

  return data as T
}

export async function getCaptcha(): Promise<CaptchaChallenge> {
  return request<CaptchaChallenge>("/captcha")
}

export async function login(credentials: {
  login: string
  password: string
  captcha_key: string
  captcha: string
}): Promise<LoginResponse> {
  return request<LoginResponse>("/login", {
    method: "POST",
    body: credentials,
  })
}

export async function me(): Promise<User> {
  const data = await request<{ user: User }>("/me")
  return data.user
}

export async function getTindakLanjutList(): Promise<TindakLanjut[]> {
  const data = await request<{ data: TindakLanjut[] }>("/tindak-lanjut")
  return data.data
}

export async function logout(): Promise<void> {
  await request<{ message: string }>("/logout", { method: "POST" })
}
