export { cn } from "cn"

export const ROLE_LABELS: Record<string, string> = {
  Auditee: "Objek Pemeriksaan",
  Anev: "Anev",
  "Super Admin": "Super Admin",
  Administrator: "Administrator",
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) {
    return "?"
  }
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
}

export function getRoleLabel(roles: string[]): string {
  return roles.map((role) => ROLE_LABELS[role] ?? role).join(", ")
}

const ADMIN_ROLES = ["Anev", "Administrator", "Super Admin"]

export function hasAdminRole(roles: string[]): boolean {
  return roles.some((role) => ADMIN_ROLES.includes(role))
}
