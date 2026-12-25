import { createFileRoute } from "@tanstack/react-router";

import { RedirectTo } from "@/components/app/RedirectTo";
import { RequireAuth } from "@/components/app/RequireAuth";

export const Route = createFileRoute("/dashboard/bookings")({
  component: () => (
    <RequireAuth>
      <RedirectTo href="/dashboard/catalog/learn/mentorships" label="Mentorship" />
    </RequireAuth>
  ),
});
