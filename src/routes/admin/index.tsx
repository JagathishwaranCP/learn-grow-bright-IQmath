import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { AppLink } from "@/components/common/AppLink";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useAdminSession } from "@/lib/admin-session";
import { canAccessAdminPath } from "@/lib/admin-types";
import { kindLabels } from "@/lib/catalog";
import { useCatalog } from "@/lib/catalog-context";
import { listingKinds, managedCatalog } from "@/lib/catalog-store";
import { readInbox } from "@/lib/inbox";
import { useSession } from "@/lib/session";
import { areas } from "@/lib/site-data";

export const Route = createFileRoute("/admin/")({
  beforeLoad: () => requireAdminRoute("/admin"),
  head: () => ({ meta: [{ title: "Admin | IQmath Technologies" }] }),
  component: AdminHome,
});

function AdminHome() {
  const { items, overrides } = useCatalog();
  const { listUsers } = useSession();
  const [inboxCount, setInboxCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const managed = managedCatalog(overrides);

  useEffect(() => {
    setInboxCount(readInbox().filter((item) => item.status === "new").length);
    setUserCount(listUsers().length);
  }, [listUsers]);

  return (
    <AdminShell title="Overview">
      <dl className="grid gap-3 sm:grid-cols-4">
        <Stat label="Live listings" value={items.length} />
        <Stat label="Hidden" value={managed.length - items.length} />
        <Stat label="New inbox" value={inboxCount} />
        <Stat label="Users" value={userCount} />
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {areas.map((area) => (
          <section key={area.id} className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-semibold text-navy">{area.title}</h2>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              {listingKinds
                .filter((kind) => managed.some((item) => item.kind === kind && item.area === area.id))
                .map((kind) => (
                  <li key={kind}>
                    {kindLabels[kind]}: {items.filter((item) => item.kind === kind).length} live
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <OverviewLinks />
      </div>
    </AdminShell>
  );
}

function OverviewLinks() {
  const { admin } = useAdminSession();
  if (!admin) return null;
  return (
    <>
      {canAccessAdminPath(admin.role, "/admin/catalog") ? (
        <AppLink href="/admin/catalog" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Manage catalog
        </AppLink>
      ) : null}
      {canAccessAdminPath(admin.role, "/admin/catalog/new") ? (
        <AppLink href="/admin/catalog/new" className="rounded-full border border-border px-4 py-2 text-sm font-semibold">
          Add listing
        </AppLink>
      ) : null}
      {canAccessAdminPath(admin.role, "/admin/inbox") ? (
        <AppLink href="/admin/inbox" className="rounded-full border border-border px-4 py-2 text-sm font-semibold">
          Open inbox
        </AppLink>
      ) : null}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-bold text-navy">{value}</dd>
    </div>
  );
}
