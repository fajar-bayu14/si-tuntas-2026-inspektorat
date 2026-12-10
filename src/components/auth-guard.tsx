"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useSyncExternalStore, type ReactNode } from "react"

import { getAuthRedirect, getToken } from "@/lib/auth"

const subscribe = () => () => {}

export function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  // `undefined` berarti snapshot server belum tahu token; jangan redirect
  // sebelum hidrasi selesai agar deep link tidak terlempar ke /login.
  const token = useSyncExternalStore<string | null | undefined>(
    subscribe,
    getToken,
    () => undefined,
  )
  const redirect =
    token === undefined ? null : getAuthRedirect(pathname, token)

  useEffect(() => {
    if (redirect) {
      router.replace(redirect)
    }
  }, [redirect, router])

  if (redirect) {
    return null
  }

  return <>{children}</>
}
