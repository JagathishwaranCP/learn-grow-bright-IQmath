import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

import { AuthForm } from "@/components/app/AuthForm";
import { parseAuthSearch } from "@/lib/auth-path";
import { useAdminSession } from "@/lib/admin-session";
import { usePushPath } from "@/lib/nav";

export const Route = createFileRoute("/login")({
  validateSearch: parseAuthSearch,
  head: () => ({ meta: [{ title: "Log in | IQmath Technologies" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { ready, admin } = useAdminSession();
  const pushPath = usePushPath();

  useEffect(() => {
    if (ready && admin) pushPath("/admin");
  }, [admin, pushPath, ready]);

  if (ready && admin) {
    return <p className="container-page py-16 text-sm text-muted-foreground">Opening the admin workspace…</p>;
  }
  return <AuthForm mode="login" />;
}
