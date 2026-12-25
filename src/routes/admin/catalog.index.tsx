import { createFileRoute } from "@tanstack/react-router";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { kindLabels } from "@/lib/catalog";
import { useCatalog } from "@/lib/catalog-context";
import { listingKinds, managedCatalog, removeListing, saveListing } from "@/lib/catalog-store";
import { areas } from "@/lib/site-data";

export const Route = createFileRoute("/admin/catalog/")({
  beforeLoad: () => requireAdminRoute("/admin/catalog"),
  head: () => ({ meta: [{ title: "Admin catalog | IQmath Technologies" }] }),
  component: AdminCatalog,
});

function AdminCatalog() {
  const { overrides, saveOverrides } = useCatalog();
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("all");
  const [kind, setKind] = useState("all");
  const items = managedCatalog(overrides);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery = !q || [item.title, item.slug, item.category, item.organiser].join(" ").toLowerCase().includes(q);
      const matchesArea = area === "all" || item.area === area;
      const matchesKind = kind === "all" || item.kind === kind;
      return matchesQuery && matchesArea && matchesKind;
    });
  }, [area, items, kind, query]);

  return (
    <AdminShell title="Catalog">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Add, edit, feature, hide or delete courses, practice, events and resources.
        </p>
        <Button asChild className="rounded-full">
          <AppLink href="/admin/catalog/new">Add listing</AppLink>
        </Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search catalog" />
        <select
          className="h-9 rounded-md border border-input px-2 text-sm"
          value={area}
          onChange={(event) => setArea(event.target.value)}
        >
          <option value="all">All areas</option>
          {areas.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {entry.title}
            </option>
          ))}
        </select>
        <select
          className="h-9 rounded-md border border-input px-2 text-sm"
          value={kind}
          onChange={(event) => setKind(event.target.value)}
        >
          <option value="all">All sections</option>
          {listingKinds.map((entry) => (
            <option key={entry} value={entry}>
              {kindLabels[entry]}
            </option>
          ))}
        </select>
      </div>
      <ul className="mt-4 space-y-3">
        {visible.map((item) => {
          const hidden = overrides.hidden.includes(item.id);
          return (
            <li key={item.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-navy">{item.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {kindLabels[item.kind]} · {item.status} · {item.area}
                    {hidden ? " · hidden" : ""}
                    {item.featured ? " · featured" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline">
                    <AppLink href={`/admin/catalog/${item.id}`}>Edit</AppLink>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      saveOverrides(saveListing(overrides, { ...item, featured: !item.featured }));
                    }}
                  >
                    {item.featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      saveOverrides({
                        ...overrides,
                        hidden: hidden
                          ? overrides.hidden.filter((id) => id !== item.id)
                          : [...overrides.hidden, item.id],
                      });
                    }}
                  >
                    {hidden ? "Show" : "Hide"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      saveOverrides(removeListing(overrides, item.id));
                      toast.success(
                        overrides.extras.some((entry) => entry.id === item.id)
                          ? "Listing removed."
                          : "Listing hidden from the site.",
                      );
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
