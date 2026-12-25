export type AdminRole = "super_admin" | "content_editor" | "support";
export type AdminStatus = "active" | "suspended";

export interface AdminSessionUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AdminStaffRecord {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  status: AdminStatus;
  createdAt: string;
  lastLoginAt: string | null;
}

export function isAdminRole(value: unknown): value is AdminRole {
  return value === "super_admin" || value === "content_editor" || value === "support";
}

export function isAdminStatus(value: unknown): value is AdminStatus {
  return value === "active" || value === "suspended";
}

export function adminRoleLabel(role: AdminRole) {
  if (role === "super_admin") return "Super Admin";
  if (role === "content_editor") return "Content Editor";
  return "Support";
}

export function canAccessAdminPath(role: AdminRole, pathname: string) {
  if (pathname === "/admin" || pathname === "/admin/") return true;
  if (pathname.startsWith("/admin/login") || pathname.startsWith("/admin/reset")) return true;
  if (
    pathname.startsWith("/admin/catalog") ||
    pathname.startsWith("/admin/listings") ||
    pathname.startsWith("/admin/courses") ||
    pathname.startsWith("/admin/create-course") ||
    pathname.startsWith("/admin/course") ||
    pathname.startsWith("/admin/code-arena") ||
    pathname.startsWith("/admin/certificates") ||
    pathname.startsWith("/admin/promo-codes") ||
    pathname.startsWith("/admin/assignments")
  ) {
    return role === "super_admin" || role === "content_editor";
  }
  if (pathname.startsWith("/admin/inbox") || pathname.startsWith("/admin/messages")) {
    return role === "super_admin" || role === "support";
  }
  if (
    pathname.startsWith("/admin/users") ||
    pathname.startsWith("/admin/students") ||
    pathname.startsWith("/admin/add-admits") ||
    pathname.startsWith("/admin/settings")
  ) {
    return role === "super_admin" || role === "support";
  }
  return role === "super_admin";
}
