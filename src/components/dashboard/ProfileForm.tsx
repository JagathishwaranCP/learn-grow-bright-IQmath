import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AppLink } from "@/components/common/AppLink";
import { BadgeList } from "@/components/student/BadgeList";
import { StreakCalendar } from "@/components/student/StreakCalendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/lib/activity";
import { planLabel } from "@/lib/plans";
import { useSession } from "@/lib/session";
import { studentBadges } from "@/lib/student-badges";

export function ProfileForm() {
  const { user, updateProfile, deleteAccount, logout } = useSession();
  const { state } = useActivity();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? "");
  const [college, setCollege] = useState(user?.college ?? "");
  const [skills, setSkills] = useState(user?.skills ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [handle, setHandle] = useState(user?.handle ?? "");
  const [isPublic, setIsPublic] = useState(user?.isPublic ?? false);

  if (!user) return null;

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form
        className="w-full min-w-0 max-w-xl"
        onSubmit={(event) => {
          event.preventDefault();
          updateProfile({ name, college, skills, bio, isPublic, handle });
          toast.success("Profile saved");
        }}
      >
        <p className="text-sm text-muted-foreground">
          {user.name} · {planLabel(user.plan)} plan
        </p>
        <label className="mt-4 block text-sm">
          Name
          <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="mt-4 block text-sm">
          Public handle
          <Input className="mt-1" value={handle} onChange={(event) => setHandle(event.target.value)} />
        </label>
        <label className="mt-4 block text-sm">
          College or company
          <Input className="mt-1" value={college} onChange={(event) => setCollege(event.target.value)} />
        </label>
        <label className="mt-4 block text-sm">
          Skills
          <Input className="mt-1" value={skills} onChange={(event) => setSkills(event.target.value)} />
        </label>
        <label className="mt-4 block text-sm">
          Bio
          <Textarea className="mt-1" value={bio} onChange={(event) => setBio(event.target.value)} />
        </label>
        <label className="mt-4 flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
          Public profile
        </label>
        {handle ? (
          <div className="mt-3">
            <Button asChild variant="outline" className="rounded-full">
              <AppLink href={`/u/${handle}`}>View public profile</AppLink>
            </Button>
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="submit">Save</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
          >
            Log out
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => {
              deleteAccount();
              void navigate({ to: "/" });
            }}
          >
            Delete account
          </Button>
        </div>
      </form>
      <aside className="min-w-0 space-y-6">
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Badges</h2>
          <div className="mt-3">
            <BadgeList badges={studentBadges(state)} />
          </div>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Streaks</h2>
          <div className="mt-3 rounded-2xl border border-border bg-card p-4">
            <StreakCalendar activeDays={state.activeDays} dayCounts={state.dayCounts} />
          </div>
        </section>
      </aside>
    </div>
  );
}
