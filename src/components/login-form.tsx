"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail } from "lucide-react"

import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { login } from "@/lib/api"
import { getLoginErrorMessage, setToken } from "@/lib/auth"

const FEATURES = [
  { label: "Tindak Lanjut", color: "bg-[#e39a24]" },
  { label: "Verifikasi", color: "bg-[#1197ad]" },
  { label: "Tuntas", color: "bg-[#2ea178]" },
] as const

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)

    const formData = new FormData(event.currentTarget)
    const loginValue = String(formData.get("login") ?? "").trim()
    const password = String(formData.get("password") ?? "")

    try {
      const { token } = await login({ login: loginValue, password })
      setToken(token)
      router.push("/dashboard")
    } catch (err) {
      setError(getLoginErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className={cn("grid min-h-svh w-full lg:grid-cols-2", className)}
      {...props}
    >
      {/* Left panel: Branding & Isometric Illustration */}
      <section className="flex flex-col justify-between bg-linear-to-br from-[#ffffff] via-[#f6fafd] to-[#dbeaf4] px-8 py-10 sm:px-14 lg:px-[68px] lg:pt-[64px] lg:pb-[66px]">
        <header className="flex items-center gap-[14px]">
          <Image
            src="/images/logo-purworejo.png"
            alt="Lambang Kabupaten Purworejo"
            width={61}
            height={73}
            priority
            className="h-[73px] w-[61px] shrink-0 object-contain"
          />
          <div className="flex flex-col">
            <span className="text-[22px] leading-[1.15] font-extrabold tracking-[-0.01em] text-[#111827]">
              INSPEKTORAT DAERAH
            </span>
            <span className="mt-1 text-[16.5px] leading-tight font-normal tracking-[0.01em] text-[#1f2937]">
              KABUPATEN PURWOREJO
            </span>
          </div>
        </header>

        <div className="my-4 flex justify-center lg:my-0 lg:justify-start lg:pl-[22px]">
          <Image
            src="/images/login-illustration.png"
            alt="Ilustrasi Pengelolaan Tindak Lanjut Pemeriksaan"
            width={452}
            height={330}
            priority
            className="h-auto w-full max-w-[452px] object-contain"
          />
        </div>

        <div className="flex flex-col">
          <h2 className="w-fit bg-linear-to-r from-[#1e4682] via-[#1869a4] via-55% to-[#df9e24] bg-clip-text text-[49px] leading-none font-extrabold tracking-[-0.02em] text-transparent">
            SI-Tuntas
          </h2>
          <p className="mt-2.5 text-[18.5px] leading-snug font-normal tracking-[-0.01em] text-[#1a222d]">
            Sistem Informasi Tindak Lanjut Hasil Pemeriksaan
          </p>

          <h3 className="mt-6 text-[20px] leading-snug font-bold text-[#111827]">
            Tindak Lanjut yang Tuntas
          </h3>
          <p className="mt-1 text-[15.5px] leading-snug font-normal text-[#2c3744]">
            Setiap rekomendasi ditindaklanjuti, diverifikasi, dan dituntaskan.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-[14px]">
            {FEATURES.map((item) => (
              <div
                key={item.label}
                className="flex h-[42px] items-center gap-2.5 rounded-[12px] border border-[#e3eaf0] bg-white px-4 shadow-[0_3px_8px_rgba(15,23,42,0.07)]"
              >
                <span
                  className={cn(
                    "flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-white",
                    item.color
                  )}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                </span>
                <span className="text-[15.5px] font-bold text-[#111827]">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Right panel: Building Background & Frosted Glass Login Card */}
      <section
        className="relative flex min-h-[600px] items-center justify-center bg-cover bg-center bg-no-repeat p-6 sm:p-10"
        style={{ backgroundImage: "url('/images/login-bg-right.png')" }}
      >
        <div className="w-full max-w-[447px] rounded-[20px] border border-white/70 bg-[#eef7fc]/88 px-[33px] pt-[36px] pb-[34px] shadow-[0_20px_50px_rgba(7,35,70,0.22)] backdrop-blur-md lg:-translate-x-[14px] lg:translate-y-[26px]">
          <div className="text-center">
            <h1 className="text-[25px] leading-tight font-bold tracking-[-0.015em] text-[#112438]">
              Selamat Datang di SI-Tuntas
            </h1>
            <p className="mt-2 text-[13.5px] font-normal text-[#4a5a67]">
              Masuk untuk mengelola tindak lanjut hasil pemeriksaan.
            </p>
          </div>

          <form className="mt-6 flex flex-col" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="login"
                className="text-[14px] font-semibold text-[#112438]"
              >
                Email / Username / NIP
              </Label>
              <div className="relative flex items-center">
                <Mail
                  className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#556472]"
                  aria-hidden="true"
                />
                <Input
                  id="login"
                  name="login"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  autoFocus
                  required
                  className="h-[42px] rounded-[8px] border-[#6483a4] bg-white pr-3.5 pl-10 text-[14px] text-[#112438] shadow-xs ring-2 ring-[#6483a4]/20 focus-visible:border-[#4c79ad] focus-visible:ring-2 focus-visible:ring-[#4c79ad]/30"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Label
                htmlFor="password"
                className="text-[14px] font-semibold text-[#112438]"
              >
                Password
              </Label>
              <div className="relative flex items-center">
                <Lock
                  className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#6b7885]"
                  aria-hidden="true"
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="h-[40px] rounded-[8px] border-[#d3dce4] bg-white pr-10 pl-10 text-[14px] text-[#112438] shadow-xs focus-visible:border-[#4c79ad] focus-visible:ring-2 focus-visible:ring-[#4c79ad]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan password"
                      : "Tampilkan password"
                  }
                  className="absolute right-3.5 flex items-center justify-center text-[#6b7885] transition-colors hover:text-[#112438]"
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex justify-end">
              <a
                href="#lupa-password"
                onClick={(e) => e.preventDefault()}
                className="text-[12.5px] font-medium text-[#1b4b82] hover:underline"
              >
                Lupa Password?
              </a>
            </div>

            <div className="mt-3 flex items-center gap-2.5">
              <input
                id="remember"
                name="remember"
                type="checkbox"
                className="h-[15px] w-[15px] cursor-pointer rounded-[4px] border border-[#b4c0cb] bg-white accent-[#1151a4]"
              />
              <label
                htmlFor="remember"
                className="cursor-pointer text-[13.5px] font-normal text-[#1e2d3d] select-none"
              >
                Captcha or remember me
              </label>
            </div>

            {error ? (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={loading}
              className="mt-5 h-[42px] w-full cursor-pointer rounded-[8px] border-0 bg-linear-to-r from-[#114898] via-[#106cb2] to-[#0aa6cf] text-[15px] font-semibold text-white shadow-[0_4px_12px_rgba(14,116,178,0.32)] transition hover:brightness-105"
            >
              {loading ? (
                "Memproses…"
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>Masuk</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                </span>
              )}
            </Button>
          </form>

          <footer className="mt-8 text-center text-[12px] leading-[1.55] text-[#4a5860]">
            <p>© 2026 Inspektorat Daerah Kabupaten Purworejo.</p>
            <p>Semua Hak Cipta Dilindungi.</p>
          </footer>
        </div>
      </section>
    </div>
  )
}
