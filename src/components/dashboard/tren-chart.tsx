"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const monthly = [
  { month: "Jan", value: 148 },
  { month: "Feb", value: 172 },
  { month: "Mar", value: 195 },
  { month: "Apr", value: 163 },
  { month: "Mei", value: 210 },
  { month: "Jun", value: 234 },
]

const maxMonthly = Math.max(...monthly.map((item) => item.value))

export function TrenChart() {
  const chartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const bars = chart.querySelectorAll<HTMLElement>("[data-chart-bar]")
    if (bars.length === 0) return

    gsap.set(bars, { transformOrigin: "bottom", scaleY: 0 })

    const play = () => {
      gsap.to(bars, {
        scaleY: 1,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.08,
        overwrite: true,
      })
    }

    if (typeof IntersectionObserver === "undefined") {
      play()
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        play()
      },
      { threshold: 0.2 }
    )

    observer.observe(chart)

    return () => {
      observer.disconnect()
      gsap.killTweensOf(bars)
    }
  }, [])

  return (
    <Card className="h-full gap-0 rounded-xl border-0 bg-white py-0 ring-1 ring-[#dbe4ec] shadow-[0_1px_2px_rgba(16,42,67,0.04)]">
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="text-[15px] font-semibold text-[#112438]">
          Tren Tindak Lanjut
        </CardTitle>
        <CardDescription className="text-[12.5px] text-[#6b7a88]">
          Jumlah tindak lanjut masuk dalam 6 bulan terakhir.
        </CardDescription>
        <CardAction>
          <Badge
            variant="outline"
            className="border-[#d3dce4] bg-[#f6f9fb] text-[11px] font-medium text-[#114898]"
          >
            2026
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="p-5">
        <div
          ref={chartRef}
          className="flex h-[190px] items-end gap-3 border-b border-[#e3eaf0] pb-3 sm:gap-5"
        >
          {monthly.map((item, index) => {
            const isLatest = index === monthly.length - 1

            return (
              <div
                key={item.month}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span
                  className={`text-[11px] font-semibold ${
                    isLatest ? "text-[#a27b16]" : "text-[#5b6b7a]"
                  }`}
                >
                  {item.value}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    data-chart-bar
                    className={`w-full max-w-[42px] rounded-t-[4px] ${
                      isLatest ? "bg-[#c9a227]" : "bg-[#114898]"
                    }`}
                    style={{
                      height: `${(item.value / maxMonthly) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] font-medium text-[#6b7a88]">
                  {item.month}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11.5px] text-[#6b7a88]">
          <span>Rata-rata 187 tindak lanjut per bulan</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#2f7a4a]">
            <span className="size-1.5 rounded-full bg-[#2f7a4a]" />
            Tren naik 12,4%
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
