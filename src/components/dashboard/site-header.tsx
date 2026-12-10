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
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b border-[#dbe4ec] bg-white/95 px-4 backdrop-blur supports-backdrop-filter:bg-white/85 md:px-6">
      <SidebarTrigger className="-ml-1 size-8 text-[#4a5a67] hover:bg-[#eef4f8] hover:text-[#112438]" />
      <Separator orientation="vertical" className="h-5 bg-[#dbe4ec]" />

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
          <span className="flex size-8 items-center justify-center rounded-full bg-[#0b3d66] text-[11px] font-bold text-white ring-2 ring-[#dbe4ec]">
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
    </header>
  )
}
