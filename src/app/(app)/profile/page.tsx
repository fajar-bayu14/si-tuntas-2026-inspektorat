"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { Mail, ShieldCheck, UserRound } from "lucide-react"

import { Reveal } from "@/components/dashboard/reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, me, type User } from "@/lib/api"
import { getLoginErrorMessage } from "@/lib/auth"

const ROLE_LABELS: Record<string, string> = {
  Auditee: "Objek Pemeriksaan",
  Anev: "Anev",
  "Super Admin": "Super Admin",
  Administrator: "Administrator",
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return "?"
  }
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-[#eef2f5] py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <span className="text-[12.5px] font-medium text-[#5b6b7a]">{label}</span>
      <span className="text-[13px] font-medium break-all text-[#112438]">
        {value}
      </span>
    </div>
  )
}

export default function ProfilPage() {
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const cardsRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let active = true

    me()
      .then((data) => {
        if (active) {
          setUser(data)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof ApiError && err.status === 401
              ? "Sesi Anda telah berakhir. Silakan masuk kembali."
              : getLoginErrorMessage(err),
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const container = cardsRef.current
    if (!container) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const cards = container.querySelectorAll<HTMLElement>("[data-profile-card]")
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "opacity,transform",
      },
    )

    return () => {
      tween.kill()
    }
  }, [loading])

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 py-5 md:px-6 lg:px-8 lg:py-7">
      <Reveal>
        <section className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0b3d66] via-[#114898] to-[#106cb2] p-6 text-white shadow-[0_14px_34px_rgba(7,35,70,0.18)] sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full border border-white/10 bg-white/5"
          />

          {loading ? (
            <div className="relative flex items-center gap-4">
              <Skeleton className="size-16 shrink-0 rounded-full bg-white/20" />
              <div className="grid gap-2">
                <Skeleton className="h-6 w-48 bg-white/20" />
                <Skeleton className="h-4 w-32 bg-white/20" />
              </div>
            </div>
          ) : user ? (
            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#c9a227] text-[22px] font-bold text-[#112438] ring-4 ring-white/15">
                {getInitials(user.nama_lengkap)}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#f0d67a] uppercase">
                  Profil Saya
                </p>
                <h1 className="mt-1.5 truncate text-[24px] font-bold tracking-[-0.02em] sm:text-[28px]">
                  {user.nama_lengkap}
                </h1>
                <p className="mt-1 text-[13px] text-[#cfe2f0]">
                  @{user.username}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {user.roles.map((role) => (
                    <Badge
                      key={role}
                      className="border border-white/25 bg-white/15 text-[11px] font-medium text-white"
                    >
                      {ROLE_LABELS[role] ?? role}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative">
              <h1 className="text-[24px] font-bold tracking-[-0.02em] sm:text-[28px]">
                Profil Saya
              </h1>
              <p className="mt-2 text-[13px] text-[#cfe2f0]">
                Informasi akun yang sedang Anda gunakan.
              </p>
            </div>
          )}
        </section>
      </Reveal>

      {loading ? (
        <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
          <CardContent className="grid gap-4 p-5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-64" />
            <Skeleton className="h-4 w-52" />
            <Skeleton className="h-4 w-56" />
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec]">
          <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
            <p role="alert" className="text-[13px] text-[#b3473d]">
              {error}
            </p>
            <Button
              nativeButton={false}
              render={<Link href="/login" />}
              variant="outline"
              className="border-[#d3dce4] text-[12.5px] text-[#112438]"
            >
              Masuk kembali
            </Button>
          </CardContent>
        </Card>
      ) : user ? (
        <section
          ref={cardsRef}
          className="grid gap-5 lg:grid-cols-2"
        >
          <Card
            data-profile-card
            className="gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]"
          >
            <CardHeader className="border-b border-[#eef2f5] px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-[15px] font-semibold text-[#112438]">
                <UserRound className="size-4 text-[#114898]" />
                Informasi Akun
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 py-1">
              <InfoRow label="Nama Lengkap" value={user.nama_lengkap} />
              <InfoRow label="Username" value={user.username} />
              <InfoRow label="Email" value={user.email ?? "Belum diisi"} />
            </CardContent>
          </Card>

          <Card
            data-profile-card
            className="gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]"
          >
            <CardHeader className="border-b border-[#eef2f5] px-5 py-4">
              <CardTitle className="flex items-center gap-2 text-[15px] font-semibold text-[#112438]">
                <ShieldCheck className="size-4 text-[#114898]" />
                Peran &amp; Akses
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 py-1">
              <InfoRow
                label="Peran"
                value={user.roles.map((role) => ROLE_LABELS[role] ?? role).join(", ")}
              />
              <InfoRow
                label="Objek Pengawasan"
                value={user.objek_pengawasan_id ?? "Tidak terhubung"}
              />
              <InfoRow label="ID Pengguna" value={user.id} />
            </CardContent>
          </Card>

          <Card
            data-profile-card
            className="rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] lg:col-span-2"
          >
            <CardContent className="flex items-start gap-3 p-5">
              <Mail className="mt-0.5 size-4 shrink-0 text-[#6b7a88]" />
              <p className="text-[12.5px] leading-relaxed text-[#5b6b7a]">
                Data profil dikelola oleh administrator Inspektorat. Hubungi
                administrator jika ada data yang perlu diperbarui.
              </p>
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  )
}
