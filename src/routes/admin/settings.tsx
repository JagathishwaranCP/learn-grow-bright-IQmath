import { createFileRoute } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/AdminShell";
import { AppLink } from "@/components/common/AppLink";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useAdminSession } from "@/lib/admin-session";

export const Route = createFileRoute("/admin/settings")({
  beforeLoad: () => requireAdminRoute("/admin/settings"),
  head: () => ({ meta: [{ title: "Admin settings | IQmath Technologies" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { admin } = useAdminSession();
  return (
    <AdminShell title="Settings">
      <section className="rounded-2xl border border-border bg-card p-4">
        <p className="font-semibold text-navy">{admin?.name}</p>
        <p className="text-sm text-muted-foreground">{admin?.email}</p>
        <AppLink href="/admin/reset" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
          Change instructor password
        </AppLink>
      </section>
    </AdminShell>
  );
}
