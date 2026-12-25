import { AccessBadge } from "@/components/common/AccessBadge";
import { AppLink } from "@/components/common/AppLink";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { areas } from "@/lib/site-data";

export function AreasSection() {
  return (
    <section className="py-12 sm:py-16">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="What you get"
            title="Four areas, one connected journey"
            description="Every activity shows up front whether it is free, limited free or paid."
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {areas.map((area, index) => (
            <Reveal key={area.id} delay={(index % 2) * 0.1}>
              <article
                id={area.id}
                className="card-hover h-full rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <area.icon className="size-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-green-ink">{area.tagline}</p>
                    <h3 className="text-2xl font-bold text-navy">
                      <span className="text-primary">{area.number}</span> {area.title}
                    </h3>
                  </div>
                </div>
                <p className="mt-4 text-muted-foreground">{area.description}</p>
                <ul className="mt-6 divide-y divide-border rounded-2xl border border-border">
                  {area.items.map((item) => (
                    <li key={item.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3">
                      <AppLink href={item.href} className="min-w-0 font-medium text-foreground hover:text-primary">
                        {item.name}
                      </AppLink>
                      <AccessBadge access={item.access} />
                    </li>
                  ))}
                </ul>
                <Button asChild className="mt-5">
                  <AppLink href={area.href}>Explore {area.title}</AppLink>
                </Button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
