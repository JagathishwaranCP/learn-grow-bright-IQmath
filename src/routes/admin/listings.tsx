import { createFileRoute, redirect } from "@tanstack/react-router";

import { requireAdminRoute } from "@/lib/admin-guard";

export const Route = createFileRoute("/admin/listings")({
  beforeLoad: async () => {
    await requireAdminRoute("/admin/listings");
    throw redirect({ to: "/admin/catalog" });
  },
});
