import { createFileRoute } from "@tanstack/react-router";

import { RedirectTo } from "@/components/app/RedirectTo";
import { RequireAuth } from "@/components/app/RequireAuth";

export const Route = createFileRoute("/dashboard/results")({
  component: () => (
    <RequireAuth>
      <RedirectTo href="/dashboard/catalog/practice/tests" label="Mock Tests" />
    </RequireAuth>
  ),
});
