import { useEffect, type ReactNode } from "react";

import { loginPath } from "@/lib/auth-path";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { ready, user } = useSession();
  const pushPath = usePushPath();

  useEffect(() => {
    if (!ready || user) return;
    const next = `${window.location.pathname}${window.location.search}`;
    pushPath(loginPath(next));
  }, [pushPath, ready, user]);

  if (!ready) {
    return <p className="container-page py-8 text-sm text-muted-foreground">Loading your account…</p>;
  }
  if (!user) {
    return <p className="container-page py-8 text-sm text-muted-foreground">Redirecting to sign in…</p>;
  }
  return children;
}
