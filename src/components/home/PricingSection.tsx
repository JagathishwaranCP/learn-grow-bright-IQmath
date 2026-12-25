import { Check } from "lucide-react";
import { useState } from "react";

import { AppLink } from "@/components/common/AppLink";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { loginPath } from "@/lib/auth-path";
import { planLabel, planOffers } from "@/lib/plans";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export function PricingSection() {
  const { user } = useSession();
  const [yearly, setYearly] = useState(false);

  return (
    <section id="pricing" className="scroll-mt-20 bg-card pb-6">
      <div className="container-page">
        <Reveal>
          <div className="flex items-center gap-2">
            <span className="h-6 w-1 rounded-full bg-primary" />
            <h2 className="font-display text-2xl font-bold text-navy">Plans</h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Base is free to start. Pro and Premium unlock more practice, courses and career tools after you sign in.
          </p>
          <div className="mt-4 flex gap-2">
            <Button
              type="button"
              variant={yearly ? "outline" : "default"}
              className="rounded-full"
              onClick={() => setYearly(false)}
            >
              Monthly
            </Button>
            <Button
              type="button"
              variant={yearly ? "default" : "outline"}
              className="rounded-full"
              onClick={() => setYearly(true)}
            >
              Yearly
            </Button>
          </div>
        </Reveal>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {planOffers.map((plan, index) => {
            const price = yearly ? plan.yearly : plan.monthly;
            const featured = plan.id === "pro";
            return (
              <Reveal key={plan.id} delay={index * 0.08}>
                <article
                  className={cn(
                    "flex h-full flex-col rounded-3xl border bg-card p-5 shadow-soft",
                    featured ? "border-primary ring-2 ring-primary/15" : "border-border",
                  )}
                >
                  <h3 className="text-lg font-bold text-navy">{plan.name}</h3>
                  <p className="mt-2 font-display text-3xl font-extrabold text-navy">
                    {price === 0 ? "₹0" : `₹${price}`}
                    <span className="ml-1 text-sm font-medium text-muted-foreground">
                      {price === 0 ? "" : yearly ? "/ year" : "/ month"}
                    </span>
                  </p>
                  <p className="mt-3 text-sm text-navy">{plan.summary}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.access}</p>
                  <ul className="mt-4 space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                        <Check className="mt-0.5 size-4 shrink-0 text-brand-green-ink" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="mt-5 rounded-full" variant={featured ? "default" : "outline"}>
                    <AppLink href={planHref(plan.id, Boolean(user))}>
                      {planCta(plan.id, Boolean(user))}
                    </AppLink>
                  </Button>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function planHref(planId: (typeof planOffers)[number]["id"], signedIn: boolean) {
  if (planId === "free") return signedIn ? "/dashboard" : "/signup";
  return signedIn ? "/dashboard/billing" : loginPath("/dashboard/billing");
}

function planCta(planId: (typeof planOffers)[number]["id"], signedIn: boolean) {
  if (planId === "free") return signedIn ? "Open dashboard" : "Start with Base";
  return signedIn ? `Open ${planLabel(planId)} billing` : `Choose ${planLabel(planId)}`;
}
