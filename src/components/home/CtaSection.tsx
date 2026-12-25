import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="pb-20 sm:pb-24">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-14 text-center text-navy-foreground sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary/40 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-brand-green/25 blur-3xl"
            />
            <div className="relative">
              <h2 className="text-3xl font-bold sm:text-4xl">Ready to take the first step?</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-navy-muted">
                Start with what's free and move at your own pace.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild size="xl" variant="brand">
                  <Link to="/" hash="learn">
                    Start learning <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="onNavy">
                  <Link to="/" hash="trust">
                    Talk to us
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
