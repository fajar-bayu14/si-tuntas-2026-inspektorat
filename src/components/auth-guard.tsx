"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useSyncExternalStore, type ReactNode } from "react"

import { getAuthRedirect, getToken } from "@/lib/auth"

const subscribe = () => () => {}

export function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const token = useSyncExternalStore(subscribe, getToken, () => null)
  const redirect = getAuthRedirect(pathname, token)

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
