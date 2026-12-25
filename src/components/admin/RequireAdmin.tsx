import { useEffect, type ReactNode } from "react";

import { useAdminSession } from "@/lib/admin-session";
import { canAccessAdminPath } from "@/lib/admin-types";
import { usePushPath } from "@/lib/nav";

export function RequireAdmin({ children, pathname }: { children: ReactNode; pathname: string }) {
  const { ready, admin } = useAdminSession();
  const pushPath = usePushPath();

  useEffect(() => {
    if (!ready) return;
    if (!admin) {
      pushPath("/admin/login");
      return;
    }
    if (!canAccessAdminPath(admin.role, pathname)) pushPath("/admin");
  }, [admin, pathname, pushPath, ready]);

  if (!ready) {
    return <p className="container-page py-16 text-sm text-muted-foreground">Checking admin access…</p>;
  }
  if (!admin || !canAccessAdminPath(admin.role, pathname)) {
    return <p className="container-page py-16 text-sm text-muted-foreground">Admin access required.</p>;
  }
  return children;
}
