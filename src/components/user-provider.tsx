"use client"

import { useRouter } from "next/navigation"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"

import { ApiError, me, type User } from "@/lib/api"
import { clearToken, getToken } from "@/lib/auth"

interface UserContextValue {
  user: User | null
  loading: boolean
  error: string | null
}

const UserContext = createContext<UserContextValue>({
  user: null,
  loading: true,
  error: null,
})

// Satu promise per token agar `me()` tidak dipanggil ulang oleh setiap konsumen.
const meRequests = new Map<string, Promise<User>>()

function loadUser(): Promise<User> {
  const token = getToken() ?? "anonymous"
  const existing = meRequests.get(token)
  if (existing) {
    return existing
  }

  const request = me()
  meRequests.set(token, request)
  request.catch(() => meRequests.delete(token))
  return request
}

export function UserProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    loadUser()
      .then((data) => {
        if (active) {
          setUser(data)
        }
      })
      .catch((err) => {
        if (!active) {
          return
        }

        if (err instanceof ApiError && err.status === 401) {
          clearToken()
          router.replace("/login")
          return
        }

        setError("Gagal memuat data pengguna.")
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [router])

  return (
    <UserContext.Provider value={{ user, loading, error }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser(): UserContextValue {
  return useContext(UserContext)
}
