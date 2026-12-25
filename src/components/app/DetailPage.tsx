import { useRouter, useRouterState } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Heart, MapPin, Share2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/app/EmptyState";
import { OpportunityCard } from "@/components/app/OpportunityCard";
import { RegisterDialog } from "@/components/app/RegisterDialog";
import { CourseEnrollExtras } from "@/components/learn/CourseEnrollExtras";
import { useCatalog } from "@/lib/catalog-context";
import { AppLink } from "@/components/common/AppLink";
import { HomePhoto } from "@/components/common/HomePhoto";
import { Button } from "@/components/ui/button";
import { useActivity } from "@/lib/activity";
import { loginPath, withSearch } from "@/lib/auth-path";
import { kindLabels, type CatalogItem } from "@/lib/catalog";
import { listingMeta, relatedItems } from "@/lib/catalog-index";
import { appItemHref, isPublicReadable, publicActionLabel, type Surface } from "@/lib/app-path";
import { usePushPath } from "@/lib/nav";
import { hasPlusPlan } from "@/lib/plans";
import { useSession } from "@/lib/session";
import { imageForItem } from "@/lib/item-images";
import { cn } from "@/lib/utils";

const tabs = ["Details", "Dates & Deadlines", "FAQs"] as const;

export function DetailPage({
  item,
  surface = "public",
}: {
  item: CatalogItem | undefined;
  surface?: Surface;
}) {
  const { user } = useSession();
  const activity = useActivity();
  const router = useRouter();
  const pushPath = usePushPath();
  const nextPath = useRouterState({
    select: (state) => withSearch(state.location.pathname, state.location.searchStr ?? ""),
  });
  const signInHref = loginPath(item ? appItemHref(item) : nextPath);
  const { features } = useCatalog();
  const [slot, setSlot] = useState("2027-01-15 18:00 IST");
  const [tab, setTab] = useState<(typeof tabs)[number]>("Details");
  const [registerOpen, setRegisterOpen] = useState(false);

  useEffect(() => {
    if (item && user) activity.viewItem(item.id);
  }, [activity, item, user]);

  if (!item) {
    return (
      <div className="container-page py-16">
        <EmptyState title="Listing not found" note="This sample item is not in the catalog." />
      </div>
    );
  }

  const enrolled = activity.state.enrolled.includes(item.id);
  const registered = activity.state.registrations.includes(item.id);
  const saved = activity.state.saved.includes(item.id);

  const goLogin = () => {
    toast.error("Sign in to continue.");
    pushPath(signInHref);
  };

  const primary = () => {
    if (surface === "public") {
      if (item.kind === "article") {
        pushPath(`/resources/articles/${item.slug}/read`);
        return;
      }
      if (item.kind === "resume-template") {
        pushPath(`/resources/resume?template=${item.slug}`);
        return;
      }
      if (!user) {
        goLogin();
        return;
      }
      pushPath(appItemHref(item));
      return;
    }
    if (!user) {
      goLogin();
      return;
    }
    if (item.kind === "course" || item.kind === "live-course") {
      if (enrolled) {
        if (item.kind === "course") {
          pushPath(`/learn/courses/${item.slug}/learn`);
          return;
        }
        toast.success("You are already enrolled.");
        return;
      }
      if (item.priceInr > 0 && !hasPlusPlan(user.plan)) {
        activity.enroll(item.id, item.title);
        toast.success("Sample checkout complete. Razorpay keys are not connected yet.");
        if (item.kind === "course") pushPath(`/learn/courses/${item.slug}/learn`);
        return;
      }
      activity.enroll(item.id, item.title);
      toast.success("Enrolled.");
      if (item.kind === "course") pushPath(`/learn/courses/${item.slug}/learn`);
      return;
    }
    if (
      item.kind === "workshop" ||
      item.kind === "competition" ||
      item.kind === "hackathon" ||
      item.kind === "campus"
    ) {
      if (registered) {
        toast.success("Already registered.");
        return;
      }
      if (features.registrationForms) {
        setRegisterOpen(true);
        return;
      }
      activity.register(item.id, item.title);
      toast.success("Registered.");
      return;
    }
    if (item.kind === "mentorship" || item.kind === "mock-interview") {
      activity.book(item.id, item.title, slot);
      toast.success("Booking confirmed in this demo.");
      return;
    }
    if (item.kind === "skill-topic" || item.kind === "mock-test" || item.kind === "coding" || item.kind === "hiring-track") {
      if (!enrolled) {
        activity.enroll(item.id, item.title);
        toast.success("Enrolled.");
      }
      if (item.kind === "skill-topic") {
        pushPath(`/practice/skills/${item.slug}/play`);
        return;
      }
      if (item.kind === "mock-test") {
        pushPath(`/dashboard/catalog/practice/tests/${item.slug}`);
        return;
      }
      if (item.kind === "coding") {
        pushPath(`/practice/coding/${item.slug}/solve`);
        return;
      }
      pushPath(`/dashboard/catalog/practice/hiring/${item.slug}`);
      return;
    }
    startGatedFlow();
  };

  const primaryLabel = () => {
    if (surface === "public") return publicActionLabel(item, Boolean(user));
    if (item.kind === "course") return enrolled ? "Continue learning" : "Enroll";
    if (item.kind === "workshop") return registered ? "Registered" : "Register";
    if (item.kind === "competition" || item.kind === "hackathon" || item.kind === "campus") {
      return registered ? "Registered" : "Register";
    }
    if (item.kind === "mentorship") return "Book session";
    if (item.kind === "mock-interview") return "Book interview";
    if (item.kind === "live-course") return enrolled ? "Continue" : "Enroll";
    if (item.kind === "skill-topic") return enrolled ? "Start practice" : "Enroll";
    if (item.kind === "mock-test") return enrolled ? "Start test" : "Enroll";
    if (item.kind === "hiring-track") return enrolled ? "Start track" : "Enroll";
    if (item.kind === "coding") return enrolled ? "Solve problem" : "Enroll";
    if (item.kind === "article") return "Read article";
    return "Open";
  };

  const startGatedFlow = () => {
    if (item.kind === "hiring-track") {
      pushPath(`/dashboard/catalog/practice/hiring/${item.slug}`);
      return;
    }
    if (item.kind === "article") {
      pushPath(`/resources/articles/${item.slug}/read`);
    }
  };

  return (
    <div className="bg-card pb-[calc(12rem+env(safe-area-inset-bottom))] lg:bg-background lg:pb-4">
      <div className="container-page py-2 sm:py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-accent"
            aria-label="Back"
            onClick={() => router.history.back()}
          >
            <ArrowLeft className="size-5" />
          </button>
          <div className="flex min-w-0 flex-1 gap-4 overflow-x-auto border-b border-border text-sm">
            {tabs.map((entry) => (
              <button
                key={entry}
                type="button"
                className={cn(
                  "inline-flex min-h-11 shrink-0 items-center border-b-2 px-1 py-2 font-semibold",
                  tab === entry ? "border-primary text-primary" : "border-transparent text-muted-foreground",
                )}
                onClick={() => setTab(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-3">
            <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
              <div className="relative h-28 overflow-hidden sm:h-32">
                <HomePhoto src={imageForItem(item)} alt={item.title} className="absolute inset-0" />
              </div>
              <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-full bg-secondary px-2 py-1 text-xs font-semibold capitalize">
                  {item.mode}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center rounded-full hover:bg-accent"
                    aria-label={saved ? "Unsave" : "Save"}
                    onClick={() => {
                      if (!user) {
                        goLogin();
                        return;
                      }
                      activity.toggleSave(item.id);
                    }}
                  >
                    <Heart className={cn("size-4", saved ? "fill-primary text-primary" : "")} />
                  </button>
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center rounded-full hover:bg-accent"
                    aria-label="Share"
                    onClick={() => {
                      void navigator.clipboard.writeText(window.location.href).then(
                        () => toast.success("Link copied"),
                        () => toast.error("Could not copy the link"),
                      );
                    }}
                  >
                    <Share2 className="size-4" />
                  </button>
                </div>
              </div>
              <div className="mt-2 min-w-0">
                <p className="text-sm font-semibold text-primary">{kindLabels[item.kind]}</p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-3xl">
                  {item.title}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">{item.organiser}</p>
              </div>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 text-primary" />
                  <div>
                    <dt className="font-medium text-navy">Mode</dt>
                    <dd className="capitalize text-muted-foreground">{item.mode}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Users className="mt-0.5 size-4 text-primary" />
                  <div>
                    <dt className="font-medium text-navy">Team / duration</dt>
                    <dd className="text-muted-foreground">{item.teamSize ?? item.duration}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <CalendarDays className="mt-0.5 size-4 text-primary" />
                  <div>
                    <dt className="font-medium text-navy">Schedule</dt>
                    <dd className="text-muted-foreground">{listingMeta(item)}</dd>
                  </div>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-secondary px-2 py-1 text-xs">
                    {tag}
                  </span>
                ))}
              </div>
              </div>
            </section>

            {tab === "Details" ? (
              <>
                <section className="rounded-2xl border border-border bg-card p-4">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
                    <span className="h-5 w-1 rounded-full bg-primary" />
                    Eligibility
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">{item.eligibility}</p>
                </section>
                <section className="rounded-2xl border border-border bg-card p-4">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-navy">
                    <span className="h-5 w-1 rounded-full bg-primary" />
                    About this listing
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    {item.whatYouGet.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ul>
                </section>
              </>
            ) : null}

            {tab === "Dates & Deadlines" ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <h2 className="text-lg font-bold text-navy">Dates and deadlines</h2>
                <dl className="mt-2 space-y-2 text-sm">
                  <div>
                    <dt className="font-medium text-navy">Starts</dt>
                    <dd className="text-muted-foreground">{item.startsOn ?? "Open now"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-navy">Closes</dt>
                    <dd className="text-muted-foreground">{item.endsOn ?? "No close date on this sample listing"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-navy">Status</dt>
                    <dd className="capitalize text-muted-foreground">{item.status}</dd>
                  </div>
                </dl>
              </section>
            ) : null}

            {tab === "FAQs" ? (
              <section className="rounded-2xl border border-border bg-card p-4">
                <h2 className="text-lg font-bold text-navy">FAQs</h2>
                <dl className="mt-2 space-y-2">
                  {item.faqs.map((faq) => (
                    <div key={faq.q}>
                      <dt className="font-medium text-navy">{faq.q}</dt>
                      <dd className="text-sm text-muted-foreground">{faq.a}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            <section>
              <h2 className="text-lg font-bold text-navy">Related</h2>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                {relatedItems(item).map((other) => (
                  <OpportunityCard key={other.id} item={other} surface={surface} />
                ))}
              </div>
            </section>
          </div>

          <aside className="hidden h-fit rounded-2xl border border-border bg-card p-4 shadow-soft lg:block">
            <p className="font-display text-2xl font-extrabold text-navy">
              {item.priceInr === 0 ? "Free" : `₹${item.priceInr}`}
            </p>
            {item.prize ? <p className="mt-2 text-sm">Prize: {item.prize}</p> : null}
            <p className="mt-2 text-sm text-muted-foreground">{listingMeta(item)}</p>
            {surface === "app" && (item.kind === "mentorship" || item.kind === "mock-interview") && (
              <label className="mt-4 block text-sm">
                Slot
                <select
                  className="mt-1 h-11 w-full rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
                  value={slot}
                  onChange={(event) => setSlot(event.target.value)}
                >
                  <option>2027-01-15 18:00 IST</option>
                  <option>2027-01-16 11:00 IST</option>
                  <option>2027-01-17 16:30 IST</option>
                </select>
              </label>
            )}
            <Button type="button" className="mt-4 w-full rounded-full" onClick={primary}>
              {primaryLabel()}
            </Button>
            {surface === "app" && item.kind === "course" && enrolled ? (
              <Button asChild variant="outline" className="mt-2 w-full rounded-full">
                <AppLink href={`/learn/courses/${item.slug}/learn`}>Open player</AppLink>
              </Button>
            ) : null}
            {surface === "app" && user ? <CourseEnrollExtras item={item} /> : null}
            {!user && !isPublicReadable(item.kind) ? (
              <p className="mt-3 text-center text-sm text-muted-foreground">
                Sign in to use this on IQmath.{" "}
                <AppLink href={signInHref} className="font-semibold text-primary">
                  Login
                </AppLink>
              </p>
            ) : null}
          </aside>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 px-4 lg:hidden">
        <div className="relative rounded-3xl border border-border bg-card px-3 pb-3 pt-5 shadow-lift">
          <p className="absolute -top-3 left-1/2 max-w-[calc(100%-2rem)] -translate-x-1/2 truncate rounded-full bg-navy px-3 py-1 text-[11px] font-semibold text-navy-foreground">
            {listingMeta(item)}
          </p>
          {surface === "app" && (item.kind === "mentorship" || item.kind === "mock-interview") ? (
            <label className="mb-2 block text-sm">
              Slot
              <select
                className="mt-1 h-11 w-full rounded-md border border-input px-2 text-base"
                value={slot}
                onChange={(event) => setSlot(event.target.value)}
              >
                <option>2027-01-15 18:00 IST</option>
                <option>2027-01-16 11:00 IST</option>
                <option>2027-01-17 16:30 IST</option>
              </select>
            </label>
          ) : null}
          <Button type="button" className="h-12 w-full rounded-full text-base" onClick={primary}>
            {primaryLabel()}
          </Button>
          {!user && !isPublicReadable(item.kind) ? (
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Sign in to use this on IQmath.{" "}
              <AppLink href={signInHref} className="font-semibold text-primary">
                Login
              </AppLink>
            </p>
          ) : null}
        </div>
      </div>
      {surface === "app" && user ? (
        <RegisterDialog item={item} user={user} open={registerOpen} onOpenChange={setRegisterOpen} />
      ) : null}
    </div>
  );
}
