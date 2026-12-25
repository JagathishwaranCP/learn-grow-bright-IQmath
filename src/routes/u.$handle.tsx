import { createFileRoute } from "@tanstack/react-router";

import { EmptyState } from "@/components/app/EmptyState";
import { PublicProfile } from "@/components/student/PublicProfile";
import { readStoredActivity } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/u/$handle")({
  head: () => ({ meta: [{ title: "Student profile | IQmath Technologies" }] }),
  component: PublicProfilePage,
});

function PublicProfilePage() {
  const { handle } = Route.useParams();
  const { ready, findPublicUser, user } = useSession();
  const { features } = useCatalog();
  if (!ready) {
    return <p className="container-page py-16 text-sm text-muted-foreground">Loading profile…</p>;
  }
  if (!features.publicProfiles) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Public profiles are hidden" note="An admin turned this feature off." />
      </div>
    );
  }
  const profile = findPublicUser(handle);
  if (!profile) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Profile not found" note="This learner has not published a public profile." />
      </div>
    );
  }

  return <PublicProfile profile={profile} activity={readStoredActivity(profile.id)} ownProfile={user?.id === profile.id} />;
}
