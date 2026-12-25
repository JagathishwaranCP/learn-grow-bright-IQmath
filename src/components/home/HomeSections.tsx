import { ArrowRight } from "lucide-react";

import { AppLink } from "@/components/common/AppLink";
import { HomePhoto } from "@/components/common/HomePhoto";
import { OpportunityCard } from "@/components/app/OpportunityCard";
import { FeaturedMarquee } from "@/components/home/FeaturedMarquee";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { appCatalogPath } from "@/lib/app-path";
import { useActivity } from "@/lib/activity";
import type { CatalogItem } from "@/lib/catalog";
import { useCatalog } from "@/lib/catalog-context";
import { areas, homeAudience, homeHighlights, homeRails } from "@/lib/site-data";
import { useSession } from "@/lib/session";

export function FeaturedHome() {
  const { items } = useCatalog();
  const featured = items.filter((item) => item.featured);
  const partners = [...new Set(items.map((item) => item.organiser))];
  const { user } = useSession();
  const { state } = useActivity();
  const continuing = items.filter(
    (item) => state.enrolled.includes(item.id) || state.registrations.includes(item.id),
  );

  return (
    <div className="bg-card">
      <div className="container-page space-y-6 py-3 pb-6">
        {user && continuing.length > 0 ? (
          <HomeRail
            title="Continue learning"
            description="Pick up from your dashboard."
            href="/dashboard"
            image="/home/hero-learners.jpg"
            items={continuing.slice(0, 8)}
          />
        ) : null}
        <section>
          <SectionTitle title="Featured" />
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Featured listings from Learn, Practice and Compete. Open a card to read the full details, then sign in
            when you want to enroll, register or attempt.
          </p>
          <FeaturedMarquee items={featured} />
        </section>
        {partners.length > 0 ? <PartnerStrip names={partners} /> : null}
        {homeRails.map((rail) => (
          <HomeRail
            key={rail.title}
            title={rail.title}
            description={rail.description}
            href={rail.href}
            image={rail.image}
            items={items.filter((item) => rail.kinds.includes(item.kind)).slice(0, 8)}
          />
        ))}
        <HighlightRow />
        <AreaRow />
        <AudienceRow />
      </div>
    </div>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-6 w-1 rounded-full bg-primary" />
      <h2 className="font-display text-2xl font-bold text-navy">{title}</h2>
    </div>
  );
}

function PartnerStrip({ names }: { names: string[] }) {
  const loop = [...names, ...names];
  return (
    <section>
      <h2 className="text-center font-display text-2xl font-bold text-navy">
        Trusted by <span className="text-primary">learning partners</span>
      </h2>
      <div className="partner-marquee mt-6 overflow-hidden">
        <div className="partner-marquee-track flex w-max items-center gap-8">
          {loop.map((name, index) => (
            <span
              key={`${name}-${index}`}
              className="shrink-0 text-sm font-semibold tracking-wide text-muted-foreground uppercase"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomeRail({
  title,
  description,
  href,
  image,
  items,
}: {
  title: string;
  description: string;
  href: string;
  image: string;
  items: CatalogItem[];
}) {
  const { user } = useSession();
  if (items.length === 0) return null;
  return (
    <Reveal>
      <section>
        <div className="flex items-end justify-between gap-3">
          <div>
            <SectionTitle title={title} />
            <p className="mt-1 pl-3 text-sm text-muted-foreground">{description}</p>
          </div>
          <AppLink
            href={user ? appCatalogPath(href) : href}
            className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary"
          >
            View All
          </AppLink>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-[16rem_1fr]">
          <div className="h-40 overflow-hidden rounded-2xl lg:min-h-52">
            <HomePhoto src={image} alt={title} />
          </div>
          <div className="home-rail flex gap-3 overflow-x-auto pb-1">
            {items.map((item) => (
              <OpportunityCard key={item.id} item={item} variant="rail" />
            ))}
          </div>
        </div>
        <AppLink
          href={user ? appCatalogPath(href) : href}
          className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-primary-soft py-3 text-sm font-semibold text-primary sm:hidden"
        >
          View All
          <ArrowRight className="size-4" aria-hidden="true" />
        </AppLink>
      </section>
    </Reveal>
  );
}

function AreaRow() {
  const { user } = useSession();
  return (
    <section>
      <SectionTitle title="Learn, practise, compete" />
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Four connected areas cover courses and mentors, daily practice, challenges, and study resources.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {areas.map((area) => (
          <AppLink
            key={area.id}
            href={user ? appCatalogPath(area.href) : area.href}
            className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft hover:shadow-lift"
          >
            <div className="h-40">
              <HomePhoto src={area.image} alt={area.title} />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-primary">{area.tagline}</p>
              <h3 className="mt-1 font-display text-xl font-bold text-navy">{area.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{area.description}</p>
            </div>
          </AppLink>
        ))}
      </div>
    </section>
  );
}

function AudienceRow() {
  const { user } = useSession();
  return (
    <section>
      <SectionTitle title="Built for every stage" />
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        School, college and working learners can start with the same catalog and move at a pace that fits their goals.
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {homeAudience.map((item) => (
          <article key={item.title} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="h-40">
              <HomePhoto src={item.image} alt={item.title} />
            </div>
            <div className="p-5">
              <h3 className="font-display text-xl font-bold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              <AppLink
                href={user ? appCatalogPath(item.href) : item.href}
                className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary"
              >
                Explore this path
              </AppLink>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function HighlightRow() {
  const { user } = useSession();
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {homeHighlights.map((item) => (
        <article key={item.href} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <div className="h-40">
            <HomePhoto src={item.image} alt={item.title} />
          </div>
          <div className="p-5">
            <h2 className="font-display text-xl font-bold text-navy">{item.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
            <Button asChild className="mt-5 h-11 rounded-full">
              <AppLink href={user ? appCatalogPath(item.href) : item.href}>{item.cta}</AppLink>
            </Button>
          </div>
        </article>
      ))}
    </section>
  );
}

export function AccountBanner() {
  const { ready, user } = useSession();
  if (!ready || user) return null;
  return (
    <section className="bg-card pb-8">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0">
            <HomePhoto src="/home/hero-learners.jpg" alt="Students learning together" />
            <div className="absolute inset-0 bg-navy/75" />
          </div>
          <div className="relative px-5 py-8 text-center text-navy-foreground">
            <h2 className="font-display text-3xl font-bold">Create a free student account</h2>
            <p className="mx-auto mt-3 max-w-xl text-navy-muted">
              Sign up to enroll, save listings, sit mocks and keep badges, streaks and registrations in one
              place.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Button asChild size="xl" className="rounded-full">
                <AppLink href="/signup">Create free account</AppLink>
              </Button>
              <Button asChild size="xl" variant="onNavy" className="rounded-full">
                <AppLink href="/#contact">Get a free demo</AppLink>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
