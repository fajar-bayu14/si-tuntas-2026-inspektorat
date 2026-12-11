"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  FileCheck2,
  FileStack,
  FileText,
  LayoutDashboard,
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
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { useUser } from "@/components/user-provider"
import { getInitials, getRoleLabel, hasAdminRole } from "@/lib/utils"

const auditeeNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Daftar LHP", url: "/lhp", icon: FileText },
  { title: "NHP", url: "/nhp", icon: FileStack },
  { title: "Tindak Lanjut", url: "/tindak-lanjut", icon: FileCheck2 },
]

const adminNav = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Daftar LHP", url: "/lhp", icon: FileText },
  { title: "NHP", url: "/nhp", icon: FileStack },
  { title: "Tindak Lanjut", url: "/tindak-lanjut", icon: FileCheck2 },
]

const accountNav = [{ title: "Profil Saya", url: "/profile", icon: UserRound }]

const MENU_BUTTON =
  "h-10 rounded-lg px-3 text-[13px] font-medium text-[#cfe2f0] hover:bg-white/10 hover:text-white data-active:text-white data-active:hover:bg-sidebar-accent"

export function AppSidebar() {
  const pathname = usePathname()
  const { user, loading } = useUser()
  const mainNav = hasAdminRole(user?.roles ?? []) ? adminNav : auditeeNav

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
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <SidebarMenuItem key={index}>
                    <Skeleton className="mx-1 h-10 rounded-lg bg-white/10" />
                  </SidebarMenuItem>
                ))
              ) : user ? (
                mainNav.map((item) => (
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
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              ) : null}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupLabel className="px-2 text-[10.5px] font-semibold tracking-[0.14em] text-[#8fb3cd] uppercase">
            Akun
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {accountNav.map((item) => (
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
          {loading ? (
            <Skeleton className="size-9 rounded-full bg-white/15 group-data-[collapsible=icon]:size-8" />
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#c9a227] text-[11px] font-bold text-[#112438] group-data-[collapsible=icon]:size-8">
              {user ? getInitials(user.nama_lengkap) : "?"}
            </span>
          )}
          {!loading && user ? (
            <span className="grid flex-1 leading-tight group-data-[collapsible=icon]:hidden">
              <span className="text-[12.5px] font-semibold text-white">
                {user.nama_lengkap}
              </span>
              <span className="text-[11px] text-[#9fc0da]">
                {getRoleLabel(user.roles)}
              </span>
            </span>
          ) : null}
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
