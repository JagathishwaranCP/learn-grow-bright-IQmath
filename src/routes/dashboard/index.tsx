import { createFileRoute } from "@tanstack/react-router";

import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { EmptyState } from "@/components/app/EmptyState";
import { OpportunityCard } from "@/components/app/OpportunityCard";
import { BadgeList } from "@/components/student/BadgeList";
import { StreakCalendar } from "@/components/student/StreakCalendar";
import { useActivity } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";
import { useSession } from "@/lib/session";
import { planLabel } from "@/lib/plans";
import { studentBadges } from "@/lib/student-badges";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Overview | IQmath Technologies" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { user } = useSession();
  const { items } = useCatalog();
  const { state, remaining } = useActivity();
  const enrolled = items.filter((item) => state.enrolled.includes(item.id));
  const registered = items.filter((item) => state.registrations.includes(item.id));
  const saved = items.filter((item) => state.saved.includes(item.id));
  const bookings = state.bookings.filter((booking) => booking.status === "confirmed");
  const badges = studentBadges(state);

  return (
    <DashboardShell title="Overview">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground sm:text-base">
            Welcome back{user ? `, ${user.name}` : ""}. Continue courses, challenges and practice from here.
          </p>
          {user ? <p className="mt-1 text-sm font-semibold text-navy">{planLabel(user.plan)} plan</p> : null}
          {user?.college ? <p className="mt-1 text-sm text-navy">{user.college}</p> : null}
        </div>
        {user?.handle ? (
          <Button asChild className="rounded-full">
            <AppLink href={`/u/${user.handle}`}>View public profile</AppLink>
          </Button>
        ) : null}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Streak" value={`${state.streak} day${state.streak === 1 ? "" : "s"}`} />
        <Stat label="Badges" value={String(badges.length)} />
        <Stat label="Saved" value={String(saved.length)} />
        <Stat label="Practice left" value={String(remaining("skillPracticePerDay"))} />
      </div>
      <ActivityStrip
        title="Continue learning"
        empty="Enroll from Courses. Your enrolled courses appear on the Courses page."
        href="/dashboard/catalog/learn/courses"
        items={enrolled}
      />
      <ActivityStrip
        title="Registrations"
        empty="Register from Competitions or Hackathons. Your entries stay on those pages."
        href="/dashboard/catalog/compete/competitions"
        items={registered}
      />
      <section className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-navy">Bookings</h2>
          <AppLink
            href="/dashboard/catalog/learn/mentorships"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-primary"
          >
            Open Mentorship
          </AppLink>
        </div>
        {bookings.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Book a mentor or mock interview from those sections.</p>
        ) : (
          <ul className="mt-2 space-y-2 text-sm">
            {bookings.map((booking) => (
              <li key={booking.id}>
                {booking.title} · {booking.slot}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-navy">Results</h2>
          <AppLink href="/dashboard/catalog/practice/tests" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">
            Open Mock Tests
          </AppLink>
        </div>
        {state.results.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Submit a mock test to see analysis on the Mock Tests page.</p>
        ) : (
          <ul className="mt-2 space-y-2 text-sm">
            {state.results.slice(0, 4).map((result) => (
              <li key={result.id}>
                {result.title}: {result.score}/{result.total}
              </li>
            ))}
          </ul>
        )}
      </section>
      <h2 className="mt-5 text-lg font-bold text-navy">Badges</h2>
      <div className="mt-2">
        <BadgeList badges={badges} />
      </div>
      <h2 className="mt-5 text-lg font-bold text-navy">Streaks</h2>
      <div className="mt-2 min-w-0 overflow-hidden rounded-2xl border border-border bg-card p-3">
        <StreakCalendar activeDays={state.activeDays} dayCounts={state.dayCounts} />
      </div>
    </DashboardShell>
  );
}

function ActivityStrip({
  title,
  empty,
  href,
  items,
}: {
  title: string;
  empty: string;
  href: string;
  items: { id: string }[];
}) {
  const { items: catalog } = useCatalog();
  const cards = catalog.filter((item) => items.some((entry) => entry.id === item.id)).slice(0, 4);
  return (
    <section className="mt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-navy">{title}</h2>
        <AppLink href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">
          View section
        </AppLink>
      </div>
      {cards.length === 0 ? (
        <div className="mt-2">
          <EmptyState title={`No ${title.toLowerCase()} yet`} note={empty} />
        </div>
      ) : (
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {cards.map((item) => (
            <OpportunityCard key={item.id} item={item} variant="compact" />
          ))}
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-navy">{value}</p>
    </div>
  );
}
