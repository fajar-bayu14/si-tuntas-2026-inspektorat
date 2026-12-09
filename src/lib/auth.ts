import { ApiError, NetworkError } from "./api"

export const TOKEN_KEY = "si-tuntas.token"

export function getToken(): string | null {
  if (typeof window === "undefined") {
    return null
  }
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  window.localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  window.localStorage.removeItem(TOKEN_KEY)
}

export function getLoginErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Kredensial tidak valid. Periksa email/username/NIP dan kata sandi Anda."
    }
    if (error.status === 403) {
      return "Akun Anda nonaktif atau peran Anda tidak diizinkan mengakses aplikasi ini."
    }
    return error.message
  }
  if (error instanceof NetworkError) {
    return "Tidak dapat terhubung ke server. Coba lagi nanti."
  }
  return "Terjadi kesalahan. Coba lagi."
}
