import { createFileRoute } from "@tanstack/react-router";

import { RedirectTo } from "@/components/app/RedirectTo";
import { RequireAuth } from "@/components/app/RequireAuth";

export const Route = createFileRoute("/dashboard/courses")({
  component: () => (
    <RequireAuth>
      <RedirectTo href="/dashboard/catalog/learn/courses" label="Courses" />
    </RequireAuth>
  ),
});
