import { createFileRoute } from "@tanstack/react-router";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ProfileForm } from "@/components/dashboard/ProfileForm";

export const Route = createFileRoute("/dashboard/profile")({
  head: () => ({ meta: [{ title: "My Profile | IQmath Technologies" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <DashboardShell title="My Profile">
      <ProfileForm />
    </DashboardShell>
  );
}
