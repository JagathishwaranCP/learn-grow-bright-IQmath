import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { getAdminSessionFn, logoutAdminFn } from "@/lib/admin.functions";
import type { AdminSessionUser } from "@/lib/admin-types";

interface AdminSessionValue {
  ready: boolean;
  admin: AdminSessionUser | null;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminSessionContext = createContext<AdminSessionValue>({
  ready: false,
  admin: null,
  refresh: async () => undefined,
  logout: async () => undefined,
});

export function AdminSessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState<AdminSessionUser | null>(null);

  const refresh = useCallback(async () => {
    try {
      const session = await getAdminSessionFn();
      setAdmin(session);
    } catch {
      setAdmin(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    try {
      await logoutAdminFn();
    } catch {
      // Cookie clear still happens on the next session read if the server call fails.
    }
    setAdmin(null);
  }, []);

  const value = useMemo(() => ({ ready, admin, refresh, logout }), [admin, logout, ready, refresh]);
  return <AdminSessionContext.Provider value={value}>{children}</AdminSessionContext.Provider>;
}

export function useAdminSession() {
  return useContext(AdminSessionContext);
}
