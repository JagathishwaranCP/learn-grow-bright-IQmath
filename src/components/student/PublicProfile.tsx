import type { ReactNode } from "react";
import { toast } from "sonner";

import { AppLink } from "@/components/common/AppLink";
import { BadgeList } from "@/components/student/BadgeList";
import { StreakCalendar } from "@/components/student/StreakCalendar";
import { Button } from "@/components/ui/button";
import type { ActivityState } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";
import { itemHref, type CatalogItem } from "@/lib/catalog-index";
import { imageForItem } from "@/lib/item-images";
import { planLabel } from "@/lib/plans";
import type { UserProfile } from "@/lib/session";
import { longestStreak, studentBadges } from "@/lib/student-badges";

const roleLabel: Record<UserProfile["role"], string> = {
  student: "Student",
  mentor: "Mentor",
  organizer: "Organizer",
  admin: "Admin",
};

export function PublicProfile({
  profile,
  activity,
  ownProfile,
}: {
  profile: UserProfile;
  activity: ActivityState;
  ownProfile: boolean;
}) {
  const { items } = useCatalog();
  const badges = studentBadges(activity);
  const enrolled = items.filter((item) => activity.enrolled.includes(item.id));
  const registered = items.filter((item) => activity.registrations.includes(item.id));
  const bookings = activity.bookings.filter((booking) => booking.status === "confirmed");
  const skillChips = uniqueChips([...splitSkills(profile.skills), ...profile.interests]);
  const streak = activity.streak;
  const longest = longestStreak(activity.activeDays);
  const completedCourses = Object.keys(activity.completedLessons).length;

  return (
    <div className="container-page max-w-5xl py-6 sm:py-8">
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
        <div className="h-24 bg-primary-soft sm:h-28" />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt=""
                  className="size-20 rounded-full border-4 border-card object-cover sm:size-24"
                />
              ) : (
                <div className="flex size-20 items-center justify-center rounded-full border-4 border-card bg-primary-soft font-display text-3xl font-extrabold text-primary sm:size-24">
                  {profile.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 pb-1">
                <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{profile.name}</h1>
                <p className="text-sm text-muted-foreground">@{profile.handle}</p>
                <p className="mt-1 text-sm font-medium text-navy">
                  {roleLabel[profile.role]} · {planLabel(profile.plan)} plan
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  void navigator.clipboard.writeText(window.location.href).then(
                    () => toast.success("Profile link copied"),
                    () => toast.error("Could not copy the link"),
                  );
                }}
              >
                Share profile
              </Button>
              {ownProfile ? (
                <Button asChild className="rounded-full">
                  <AppLink href="/dashboard/profile">Edit profile</AppLink>
                </Button>
              ) : null}
            </div>
          </div>
          {ownProfile && !profile.isPublic ? (
            <p className="mt-4 rounded-xl bg-secondary px-3 py-2 text-sm text-navy">
              This profile is private. Only you can open this preview.
            </p>
          ) : null}
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="College or company" value={profile.college || "IQmath learner"} />
            <Detail label="Current streak" value={`${streak} day${streak === 1 ? "" : "s"}`} />
            <Detail label="Longest streak" value={`${longest} day${longest === 1 ? "" : "s"}`} />
            <Detail label="Enrolled" value={String(enrolled.length)} />
            <Detail label="Challenges" value={String(registered.length)} />
            <Detail label="Badges" value={String(badges.length)} />
          </dl>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <div className="space-y-6">
          <Section title="About">
            <p className="text-sm leading-6 text-muted-foreground">
              {profile.bio || "This learner has not added a bio yet."}
            </p>
            {profile.goals ? (
              <p className="mt-3 text-sm text-navy">
                <span className="font-semibold">Goal: </span>
                {profile.goals}
              </p>
            ) : null}
          </Section>
          <Section title="Skills and interests">
            {skillChips.length === 0 ? (
              <p className="text-sm text-muted-foreground">No skills listed yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {skillChips.map((skill) => (
                  <span key={skill} className="rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </Section>
          <Section title="Learning">
            <p className="text-sm text-muted-foreground">
              {enrolled.length} enrolled listing{enrolled.length === 1 ? "" : "s"}
              {completedCourses > 0 ? ` · ${completedCourses} course path${completedCourses === 1 ? "" : "s"} started` : ""}
            </p>
            {enrolled.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">No enrolled courses to show.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {enrolled.slice(0, 6).map((item) => (
                  <ProfileListing key={item.id} item={item} status="Enrolled" />
                ))}
              </ul>
            )}
          </Section>
          <Section title="Challenges and bookings">
            {registered.length === 0 && bookings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No registrations or bookings to show.</p>
            ) : (
              <>
                {registered.length > 0 ? (
                  <ul className="space-y-2">
                    {registered.slice(0, 6).map((item) => (
                      <ProfileListing key={item.id} item={item} status="Registered" />
                    ))}
                  </ul>
                ) : null}
                {bookings.length > 0 ? (
                  <ul className="mt-3 space-y-2 text-sm">
                    {bookings.map((booking) => (
                      <li key={booking.id} className="rounded-xl border border-border px-3 py-2">
                        <p className="font-semibold text-navy">{booking.title}</p>
                        <p className="mt-0.5 text-muted-foreground">{booking.slot}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            )}
          </Section>
          <Section title="Practice results">
            {activity.results.length === 0 ? (
              <p className="text-sm text-muted-foreground">No mock results saved yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {activity.results.slice(0, 8).map((result) => (
                  <li key={result.id} className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
                    <span className="min-w-0">{result.title}</span>
                    <span className="shrink-0 font-semibold text-navy">
                      {result.score}/{result.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
        <div className="min-w-0 space-y-6">
          <Section title="Badges">
            <BadgeList badges={badges} />
          </Section>
          <Section title="Streaks">
            <StreakCalendar activeDays={activity.activeDays} dayCounts={activity.dayCounts} />
          </Section>
        </div>
      </div>
    </div>
  );
}

function ProfileListing({ item, status }: { item: CatalogItem; status: string }) {
  return (
    <li>
      <AppLink
        href={itemHref(item)}
        className="flex items-center gap-3 rounded-2xl border border-border px-3 py-2.5 hover:bg-accent"
      >
        <img src={imageForItem(item)} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-navy">{item.title}</p>
          <p className="truncate text-xs text-muted-foreground">
            {item.organiser} · {item.category}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-navy">{status}</span>
      </AppLink>
    </li>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="mb-3 flex items-center gap-2">
        <span className="h-5 w-1 rounded-full bg-primary" />
        <h2 className="font-display text-xl font-bold text-navy">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-secondary px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-navy">{value}</dd>
    </div>
  );
}

function splitSkills(value: string) {
  return value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function uniqueChips(values: string[]) {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
