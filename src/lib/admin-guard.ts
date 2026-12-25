import { redirect } from "@tanstack/react-router";

import { getAdminSessionFn } from "@/lib/admin.functions";
import { canAccessAdminPath, type AdminSessionUser } from "@/lib/admin-types";

export async function requireAdminRoute(pathname: string): Promise<AdminSessionUser> {
  const session = await getAdminSessionFn();
  if (!session) throw redirect({ to: "/admin/login" });
  if (!canAccessAdminPath(session.role, pathname)) throw redirect({ to: "/admin" });
  return session;
}
