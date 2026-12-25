import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { areas } from "@/lib/site-data";

const points = ["Start free on many activities", "For school, college and working learners"];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-32 size-[34rem] rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -left-48 size-[24rem] rounded-full bg-brand-green/20 blur-3xl"
      />
      <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-28">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-navy shadow-soft">
            <span className="size-2 rounded-full bg-brand-green" aria-hidden="true" />
            One platform, four ways to grow
          </p>
          <h1 className="mt-6 text-4xl font-extrabold text-navy sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Learn it. Practise it. <span className="text-primary">Prove it.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            IQmath Technologies takes you from your first lesson to your first interview with
            courses, practice, competitions and career resources that work together.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="xl">
              <Link to="/" hash="learn">
                Explore the platform <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link to="/" hash="pricing">
                See what's free
              </Link>
            </Button>
          </div>
          <ul className="mt-8 flex flex-col gap-2 text-sm text-foreground/80 sm:flex-row sm:gap-6">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-brand-green-ink" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 motion-reduce:animate-none">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lift sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">Your path</p>
            <ol className="mt-5 space-y-3">
              {areas.map((area, index) => (
                <li key={area.id}>
                  <Link
                    to="/"
                    hash={area.id}
                    className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary-soft"
                  >
                    <span
                      className={
                        index % 2 === 0
                          ? "flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground"
                          : "flex size-11 items-center justify-center rounded-xl bg-brand-green text-navy"
                      }
                    >
                      <area.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-base font-bold text-navy">
                        {area.number} {area.title}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {area.tagline}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
