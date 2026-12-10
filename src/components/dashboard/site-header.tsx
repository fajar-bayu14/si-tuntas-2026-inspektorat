import Link from "next/link"
import { CalendarDays } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function SiteHeader() {
  return (
    <header className="sticky top-3 z-20 mx-3 mt-3 flex h-14 items-center gap-3 overflow-hidden rounded-[22px] border border-white/70 bg-white/85 px-3 shadow-[0_10px_30px_rgba(7,35,70,0.10),0_1px_2px_rgba(7,35,70,0.06),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(255,255,255,0.35)] ring-1 ring-[#0b3d66]/5 backdrop-blur-2xl backdrop-brightness-105 backdrop-saturate-150 supports-backdrop-filter:bg-white/55 md:mx-4 md:px-4">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/55 via-white/5 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-white/90 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 left-1/3 size-28 rounded-full bg-[#7cc7f0]/20 blur-2xl"
      />

      <div className="relative z-10 flex w-full items-center gap-3">
        <SidebarTrigger className="-ml-1 size-8 text-[#4a5a67] hover:bg-white/70 hover:text-[#112438]" />
        <Separator orientation="vertical" className="h-5 bg-[#112438]/10" />

        <Breadcrumb className="hidden sm:block">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                render={<Link href="/dashboard" />}
                className="text-[12.5px] text-[#6b7a88]"
              >
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="text-[#9aa8b4]" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-[12.5px] font-medium text-[#112438]">
                Rekapitulasi
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="ml-auto flex items-center gap-4">
          <span className="hidden items-center gap-1.5 text-[12px] font-medium text-[#5b6b7a] md:inline-flex">
            <CalendarDays className="size-4 text-[#114898]" />
            Data per 10 Desember 2026
          </span>

          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#0b3d66] text-[11px] font-bold text-white ring-2 ring-white/80">
              AD
            </span>
            <span className="hidden leading-tight lg:grid">
              <span className="text-[12.5px] font-semibold text-[#112438]">
                Administrator
              </span>
              <span className="text-[11px] text-[#6b7a88]">Anev</span>
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
