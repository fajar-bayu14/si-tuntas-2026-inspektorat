"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BadgeCheck,
  BarChart3,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  ListChecks,
  Settings,
  UserRound,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

const mainNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Temuan", url: "#", icon: ClipboardList },
  { title: "Rekomendasi", url: "#", icon: ListChecks },
  { title: "Tindak Lanjut", url: "/tindak-lanjut", icon: FileCheck2 },
  { title: "Verifikasi", url: "#", icon: BadgeCheck, badge: "231" },
  { title: "Laporan", url: "#", icon: BarChart3 },
]

const adminNav = [
  { title: "Profil Saya", url: "/profile", icon: UserRound },
  { title: "Pengaturan", url: "#", icon: Settings },
]

const MENU_BUTTON =
  "h-10 rounded-lg px-3 text-[13px] font-medium text-[#cfe2f0] hover:bg-white/10 hover:text-white data-active:text-white data-active:hover:bg-sidebar-accent"

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-white/10 px-2 py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/dashboard" />}
              className="h-auto gap-3 px-1 py-2 hover:bg-transparent active:bg-transparent data-active:bg-transparent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/95 p-1 shadow-sm group-data-[collapsible=icon]:size-8">
                <Image
                  src="/images/logo-purworejo.png"
                  alt="Lambang Kabupaten Purworejo"
                  width={183}
                  height={227}
                  className="h-7 w-auto object-contain"
                />
              </span>
              <span className="grid flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                <span className="text-[13px] font-bold tracking-[0.08em] text-white">
                  SI-TUNTAS
                </span>
                <span className="text-[11px] font-normal text-[#9fc0da]">
                  Inspektorat Purworejo
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="py-3">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 text-[10.5px] font-semibold tracking-[0.14em] text-[#8fb3cd] uppercase">
            Menu Utama
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {mainNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={
                      item.url === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname.startsWith(item.url)
                    }
                    tooltip={item.title}
                    render={<Link href={item.url} />}
                    className={MENU_BUTTON}
                  >
                    <item.icon className="size-4 text-[#9fc0da] group-data-[active]/menu-button:text-[#f0d67a]" />
                    <span>{item.title}</span>
                    {item.badge ? (
                      <SidebarMenuBadge className="bg-[#c9a227] font-semibold text-[#112438]">
                        {item.badge}
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel className="px-2 text-[10.5px] font-semibold tracking-[0.14em] text-[#8fb3cd] uppercase">
            Administrasi
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {adminNav.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={pathname.startsWith(item.url)}
                    tooltip={item.title}
                    render={<Link href={item.url} />}
                    className={MENU_BUTTON}
                  >
                    <item.icon className="size-4 text-[#9fc0da]" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 p-2">
        <div className="flex items-center gap-3 rounded-lg bg-white/10 px-2 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#c9a227] text-[11px] font-bold text-[#112438] group-data-[collapsible=icon]:size-8">
            AD
          </span>
          <span className="grid flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="text-[12.5px] font-semibold text-white">
              Administrator
            </span>
            <span className="text-[11px] text-[#9fc0da]">Anev Inspektorat</span>
          </span>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
