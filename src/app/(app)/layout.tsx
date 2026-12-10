import type { Metadata } from "next"
import type { ReactNode } from "react"
import "lenis/dist/lenis.css"

import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { SiteHeader } from "@/components/dashboard/site-header"
import { SmoothScroll } from "@/components/dashboard/smooth-scroll"
import { UserProvider } from "@/components/user-provider"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

export const metadata: Metadata = {
  title: "Dashboard | Si-Tuntas",
  description:
    "Rekapitulasi tindak lanjut hasil pemeriksaan Inspektorat Daerah Kabupaten Purworejo.",
}

// Segment ini digerbangi AuthGuard client-side (token di localStorage), jadi
// navigasi bisa tertahan sampai cek sesi selesai — bukan kandidat instant.
export const instant = false

export default function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <TooltipProvider>
      <UserProvider>
        <SmoothScroll />
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset className="bg-[#f4f8fb]">
            <SiteHeader />
            {children}
          </SidebarInset>
        </SidebarProvider>
      </UserProvider>
    </TooltipProvider>
  )
}
