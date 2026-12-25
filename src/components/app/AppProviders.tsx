import type { ReactNode } from "react";

import { ActivityProvider } from "@/lib/activity";
import { AdminSessionProvider } from "@/lib/admin-session";
import { CatalogProvider } from "@/lib/catalog-context";
import { SessionProvider } from "@/lib/session";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <AdminSessionProvider>
        <CatalogProvider>
          <ActivityProvider>{children}</ActivityProvider>
        </CatalogProvider>
      </AdminSessionProvider>
    </SessionProvider>
  );
}
