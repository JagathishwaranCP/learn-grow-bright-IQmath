import { BadgeCheck, Star } from "lucide-react";

import { HomePhoto } from "@/components/common/HomePhoto";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { useCatalog } from "@/lib/catalog-context";
import { homeSteps, homeTrustPoints, homeTrustStats } from "@/lib/site-data";

export function HomeTrust() {
  const { content } = useCatalog();
  const homeReviews = content.reviews;
  return (
    <div className="bg-card">
      <div className="container-page space-y-6 pb-6">
        <Reveal>
          <section>
            <SectionTitle title="How IQmath works" />
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              A clear path from browsing to practice, with every action explained before you sign in.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {homeSteps.map((item) => (
                <article key={item.step} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <div className="h-28">
                    <HomePhoto src={item.image} alt={item.title} />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-semibold text-primary">{item.step}</p>
                    <h3 className="mt-2 font-display text-lg font-bold text-navy">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section className="overflow-hidden rounded-3xl bg-navy text-navy-foreground">
            <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
              <div className="h-56 lg:h-full lg:min-h-80">
                <HomePhoto src="/home/trust-learners.jpg" alt="Students collaborating on a learning task" />
              </div>
              <div className="px-5 py-8 sm:px-8">
                <h2 className="font-display text-2xl font-bold">Trusted by students and learners</h2>
                <p className="mt-2 max-w-2xl text-sm text-navy-muted">
                  Learner activity, certificates and ratings from IQmath cohorts.
                </p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {homeTrustStats.map((stat) => (
                    <article key={stat.label} className="rounded-2xl bg-navy-foreground/10 p-4">
                      <p className="font-display text-3xl font-bold">
                        {stat.decimals ? (stat.value / 10).toFixed(stat.decimals) : <Counter value={stat.value} />}
                        {stat.suffix}
                      </p>
                      <p className="mt-1 text-sm font-semibold">{stat.label}</p>
                      <p className="mt-1 text-xs text-navy-muted">{stat.detail}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section>
            <SectionTitle title="Why learners trust IQmath" />
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {homeTrustPoints.map((point) => (
                <article key={point.title} className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
                  <div className="h-32">
                    <HomePhoto src={point.image} alt={point.title} />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-bold text-navy">{point.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{point.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </Reveal>

        <Reveal>
          <section>
            <SectionTitle title="Certified student reviews" />
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Reviews from certified learners who completed a course path.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {homeReviews.map((review) => (
                <article key={review.name} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <img
                    src={review.image}
                    alt={review.name}
                    className="size-14 rounded-full object-cover"
                  />
                  <div className="mt-3 flex items-center gap-1 text-primary" aria-label="Five star sample review">
                    <Star className="size-4 fill-primary" aria-hidden="true" />
                    <Star className="size-4 fill-primary" aria-hidden="true" />
                    <Star className="size-4 fill-primary" aria-hidden="true" />
                    <Star className="size-4 fill-primary" aria-hidden="true" />
                    <Star className="size-4 fill-primary" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm text-foreground">{review.quote}</p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-navy">{review.name}</p>
                      <p className="text-xs text-muted-foreground">{review.role}</p>
                    </div>
                    {review.certified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-green-soft px-2 py-1 text-[11px] font-semibold text-brand-green-ink">
                        <BadgeCheck className="size-3.5" aria-hidden="true" />
                        Certified
                      </span>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </Reveal>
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
