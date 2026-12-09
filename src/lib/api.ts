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

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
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

export async function login(credentials: {
  login: string
  password: string
}): Promise<LoginResponse> {
  return request<LoginResponse>("/login", {
    method: "POST",
    body: credentials,
  })
}
