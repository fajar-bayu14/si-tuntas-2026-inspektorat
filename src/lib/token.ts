export const TOKEN_KEY = "si-tuntas.token"

export function getToken(): string | null {
  if (typeof window === "undefined") {
    return null
  }

  return (
    window.localStorage?.getItem(TOKEN_KEY) ??
    window.sessionStorage?.getItem(TOKEN_KEY) ??
    null
  )
}

export function setToken(token: string, remember: boolean): void {
  if (typeof window === "undefined") {
    return
  }

  if (remember) {
    window.localStorage.setItem(TOKEN_KEY, token)
    window.sessionStorage.removeItem(TOKEN_KEY)
    return
  }

  window.sessionStorage.setItem(TOKEN_KEY, token)
  window.localStorage.removeItem(TOKEN_KEY)
}

export function clearToken(): void {
  if (typeof window === "undefined") {
    return
  }

  window.localStorage.removeItem(TOKEN_KEY)
  window.sessionStorage.removeItem(TOKEN_KEY)
}

export function getAuthRedirect(
  pathname: string,
  token: string | null,
): string | null {
  if (pathname === "/login") {
    return token ? "/dashboard" : null
  }

  return token ? null : "/login"
}
