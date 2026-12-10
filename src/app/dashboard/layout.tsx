import type { Metadata } from "next"
import type { ReactNode } from "react"
import "lenis/dist/lenis.css"

import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { SiteHeader } from "@/components/dashboard/site-header"
import { SmoothScroll } from "@/components/dashboard/smooth-scroll"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

export const metadata: Metadata = {
  title: "Dashboard | Si-Tuntas",
  description:
    "Rekapitulasi tindak lanjut hasil pemeriksaan Inspektorat Daerah Kabupaten Purworejo.",
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <TooltipProvider>
      <SmoothScroll />
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="bg-[#f4f8fb]">
          <SiteHeader />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
