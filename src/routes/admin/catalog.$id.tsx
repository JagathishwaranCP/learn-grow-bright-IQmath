import { createFileRoute } from "@tanstack/react-router";
import { requireAdminRoute } from "@/lib/admin-guard";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { ListingContentEditor } from "@/components/admin/ListingContentEditor";
import { ListingForm } from "@/components/admin/ListingForm";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog, removeListing, saveListing, uniqueSlug } from "@/lib/catalog-store";
import { usePushPath } from "@/lib/nav";

export const Route = createFileRoute("/admin/catalog/$id")({
  beforeLoad: () => requireAdminRoute("/admin/catalog"),
  head: () => ({ meta: [{ title: "Edit listing | IQmath Technologies" }] }),
  component: AdminEditListing,
});

function AdminEditListing() {
  const { id } = Route.useParams();
  const { overrides, saveOverrides } = useCatalog();
  const pushPath = usePushPath();
  const item = managedCatalog(overrides).find((entry) => entry.id === id);

  if (!item) {
    return (
      <AdminShell title="Edit listing">
        <p className="text-sm text-muted-foreground">This listing is not in the catalog.</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell title="Edit listing">
      <ListingForm
        key={item.id}
        initial={item}
        submitLabel="Save listing"
        onSubmit={(next) => {
          const slug = uniqueSlug(next.slug || next.title, managedCatalog(overrides), next.id);
          saveOverrides(saveListing(overrides, { ...next, slug }));
          toast.success("Listing updated.");
        }}
      />
      {item.kind === "course" ? (
        <AppLink
          href={`/learn/courses/${item.slug}/learn`}
          className="mt-4 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold"
        >
          Preview recorded lessons
        </AppLink>
      ) : null}
      <div className="mt-4">
        <ListingContentEditor key={`${item.id}-${item.slug}`} item={item} />
      </div>
      <Button
        type="button"
        variant="outline"
        className="mt-4"
        onClick={() => {
          saveOverrides(removeListing(overrides, item.id));
          toast.success("Listing removed from the live catalog.");
          pushPath("/admin/catalog");
        }}
      >
        Delete listing
      </Button>
    </AdminShell>
  );
}
