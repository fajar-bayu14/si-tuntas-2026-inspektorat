"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react"

import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getCaptcha, login, type CaptchaChallenge } from "@/lib/api"
import { getLoginErrorMessage, setToken } from "@/lib/auth"

const FIELD =
  "h-[42px] rounded-[8px] border-[#d3dce4] bg-white pl-10 text-[14px] text-[#112438] shadow-xs focus-visible:border-[#4c79ad] focus-visible:ring-2 focus-visible:ring-[#4c79ad]/30"
const CAPTCHA_FIELD =
  "h-[42px] rounded-[8px] border-[#d3dce4] bg-white px-3 text-[14px] text-[#112438] shadow-xs focus-visible:border-[#4c79ad] focus-visible:ring-2 focus-visible:ring-[#4c79ad]/30"
const LABEL = "text-[14px] font-semibold text-[#112438]"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [captcha, setCaptcha] = useState<CaptchaChallenge | null>(null)
  const [captchaError, setCaptchaError] = useState<string | null>(null)
  const [captchaLoading, setCaptchaLoading] = useState(true)

  const loadCaptcha = useCallback(
    () =>
      getCaptcha()
        .then((data) => {
          setCaptcha(data)
          setCaptchaError(null)
        })
        .catch(() => {
          setCaptcha(null)
          setCaptchaError("Captcha gagal dimuat. Coba lagi.")
        })
        .finally(() => setCaptchaLoading(false)),
    [],
  )

  useEffect(() => {
    void loadCaptcha()
  }, [loadCaptcha])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!captcha) {
      setError("Captcha belum tersedia. Muat ulang captcha.")
      return
    }

    setLoading(true)

    const formData = new FormData(event.currentTarget)
    const loginValue = String(formData.get("login") ?? "").trim()
    const password = String(formData.get("password") ?? "")
    const captchaAnswer = String(formData.get("captcha") ?? "").trim()
    const remember = formData.get("remember") === "on"

    try {
      const { token } = await login({
        login: loginValue,
        password,
        captcha_key: captcha.key,
        captcha: captchaAnswer,
      })
      setToken(token, remember)
      router.push("/dashboard")
    } catch (err) {
      setError(getLoginErrorMessage(err))
      setCaptchaLoading(true)
      void loadCaptcha()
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
      <section className="hidden flex-col justify-between bg-linear-to-br from-[#ffffff] via-[#f6fafd] to-[#dbeaf4] px-8 py-10 sm:px-14 lg:flex lg:px-[68px] lg:pt-[64px] lg:pb-[66px]">
        <header className="flex items-center gap-[14px]">
          <Image
            src="/images/logo-purworejo.png"
            alt="Lambang Kabupaten Purworejo"
            width={183}
            height={227}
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
            src="/images/login-illustration.svg"
            alt="Ilustrasi Pengelolaan Tindak Lanjut Pemeriksaan"
            width={452}
            height={368}
            unoptimized
            priority
            className="h-auto w-full max-w-[452px] object-contain"
          />
        </div>

        <div className="flex flex-col">
          <h2 className="mt-2.5 max-w-[26ch] text-[18.5px] leading-snug font-semibold tracking-[-0.01em] text-balance text-[#111827]">
            Sistem Informasi Tindak Lanjut Hasil Pemeriksaan
          </h2>
          <p className="mt-2 text-[15.5px] leading-relaxed text-pretty text-[#2c3744]">
            Setiap rekomendasi ditindaklanjuti, diverifikasi, dan dituntaskan.
          </p>
        </div>
      </section>

      {/* Right panel: Building Background & Frosted Glass Login Card */}
      <section
        className="relative flex min-h-svh items-center justify-center bg-cover bg-center bg-no-repeat p-4 sm:p-10"
        style={{
          backgroundImage:
            "linear-gradient(150deg, rgba(24,81,162,0.92) 0%, rgba(52,169,189,0.65) 55%, rgba(211,167,59,0.55) 100%), url('/images/login-bg-right.jpg')",
        }}
      >
        <div className="w-full max-w-[447px] rounded-[20px] border border-white/70 bg-[#eef7fc]/88 px-6 pt-[36px] pb-[34px] shadow-[0_20px_50px_rgba(7,35,70,0.22)] backdrop-blur-md sm:px-[33px] lg:-translate-x-[14px] lg:translate-y-[26px]">
          <div className="text-center">
            <h1 className="text-[25px] leading-tight font-bold tracking-[-0.015em] text-[#112438]">
              Selamat Datang di Si-Tuntas
            </h1>
            <p className="mt-2 text-[13.5px] font-normal text-[#4a5a67]">
              Masuk untuk mengelola tindak lanjut hasil pemeriksaan.
            </p>
          </div>

          <form className="mt-6 flex flex-col" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="login" className={LABEL}>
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
                  className={cn(FIELD, "pr-3.5")}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <Label htmlFor="password" className={LABEL}>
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
                  className={cn(FIELD, "pr-10")}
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

            <div className="mt-4 flex flex-col gap-2">
              <Label htmlFor="captcha" className={LABEL}>
                Captcha
              </Label>
              <div className="flex items-center gap-3">
                {captcha ? (
                  <Image
                    src={captcha.img}
                    alt="Gambar captcha"
                    width={345}
                    height={65}
                    unoptimized
                    className="h-[42px] w-auto rounded-[6px] border border-[#d3dce4] bg-white"
                  />
                ) : (
                  <span className="flex h-[42px] items-center text-[13px] text-[#4a5a67]">
                    {captchaLoading ? "Memuat captcha…" : "Captcha gagal dimuat"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setCaptchaLoading(true)
                    setCaptchaError(null)
                    void loadCaptcha()
                  }}
                  disabled={captchaLoading}
                  className="shrink-0 text-[13px] font-semibold text-[#114898] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Muat ulang
                </button>
              </div>
              <Input
                key={captcha?.key}
                id="captcha"
                name="captcha"
                type="text"
                autoComplete="off"
                spellCheck={false}
                required
                disabled={captchaLoading || !captcha}
                className={CAPTCHA_FIELD}
              />
              {captchaError ? (
                <p role="alert" className="text-sm text-destructive">
                  {captchaError}
                </p>
              ) : null}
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
                Remember me
              </label>
            </div>

            {error ? (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={loading || !captcha}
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
