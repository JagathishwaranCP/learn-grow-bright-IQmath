import { createFileRoute } from "@tanstack/react-router";

import { RedirectTo } from "@/components/app/RedirectTo";
import { RequireAuth } from "@/components/app/RequireAuth";

export const Route = createFileRoute("/dashboard/registrations")({
  component: () => (
    <RequireAuth>
      <RedirectTo href="/dashboard/catalog/compete/competitions" label="Competitions" />
    </RequireAuth>
  ),
});
