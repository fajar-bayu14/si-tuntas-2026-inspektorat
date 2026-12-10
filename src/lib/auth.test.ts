import { afterEach, describe, expect, it, vi } from "vitest"

import { clearToken, getAuthRedirect, getToken, setToken, TOKEN_KEY } from "./auth"

function stubWindow() {
  const local = new Map<string, string>()
  const session = new Map<string, string>()

  const storage = (data: Map<string, string>) => ({
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  })

  vi.stubGlobal("window", {
    localStorage: storage(local),
    sessionStorage: storage(session),
  })

  return { local, session }
}

describe("token storage", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("persists the token in localStorage when remember is true", () => {
    const { local, session } = stubWindow()

    setToken("token-123", true)

    expect(local.get(TOKEN_KEY)).toBe("token-123")
    expect(session.has(TOKEN_KEY)).toBe(false)
    expect(getToken()).toBe("token-123")
  })

  it("keeps the token in sessionStorage when remember is false", () => {
    const { local, session } = stubWindow()

    setToken("token-123", false)

    expect(session.get(TOKEN_KEY)).toBe("token-123")
    expect(local.has(TOKEN_KEY)).toBe(false)
    expect(getToken()).toBe("token-123")
  })

  it("removes the token from both storages when clearing", () => {
    const { local, session } = stubWindow()
    local.set(TOKEN_KEY, "persisted")
    session.set(TOKEN_KEY, "session")

    clearToken()

    expect(getToken()).toBeNull()
  })
})

describe("getAuthRedirect", () => {
  it("redirects unauthenticated users to login", () => {
    expect(getAuthRedirect("/dashboard", null)).toBe("/login")
  })

  it("allows authenticated users to open protected pages", () => {
    expect(getAuthRedirect("/dashboard", "token")).toBeNull()
  })

  it("redirects authenticated users away from login", () => {
    expect(getAuthRedirect("/login", "token")).toBe("/dashboard")
  })

  it("allows unauthenticated users to open login", () => {
    expect(getAuthRedirect("/login", null)).toBeNull()
  })
})
