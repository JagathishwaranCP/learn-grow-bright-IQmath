import { createFileRoute } from "@tanstack/react-router";

import { RedirectTo } from "@/components/app/RedirectTo";
import { RequireAuth } from "@/components/app/RequireAuth";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "My Profile | IQmath Technologies" }] }),
  component: () => (
    <RequireAuth>
      <RedirectTo href="/dashboard/profile" label="My Profile" />
    </RequireAuth>
  ),
});
