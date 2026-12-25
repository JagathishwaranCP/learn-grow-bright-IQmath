import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { loginPath } from "@/lib/auth-path";
import { usePushPath } from "@/lib/nav";
import { planOffers } from "@/lib/plans";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "Pricing | IQmath Technologies" }] }),
  component: PricingPage,
});

function PricingPage() {
  const { user } = useSession();
  const pushPath = usePushPath();
  const [yearly, setYearly] = useState(false);

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">Pricing</h1>
      <p className="mt-2 text-muted-foreground">
        Sample prices until live amounts are confirmed. Razorpay is not connected yet, so plan changes are simulated
        after sign-in.
      </p>
      <div className="mt-4 flex gap-2">
        <Button type="button" variant={yearly ? "outline" : "default"} onClick={() => setYearly(false)}>
          Monthly
        </Button>
        <Button type="button" variant={yearly ? "default" : "outline"} onClick={() => setYearly(true)}>
          Yearly
        </Button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {planOffers.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          return (
            <article
              key={plan.id}
              className={`rounded-3xl border bg-card p-6 ${plan.id === "pro" ? "border-primary ring-2 ring-primary/15" : "border-border"}`}
            >
              <h2 className="text-xl font-bold text-navy">{plan.name}</h2>
              <p className="mt-2 font-display text-3xl font-extrabold">
                {price === 0 ? "₹0" : `₹${price}`}
              </p>
              <p className="mt-3 text-sm text-navy">{plan.summary}</p>
              <p className="mt-2 text-sm text-muted-foreground">{plan.access}</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {plan.features.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              {plan.id === "free" ? null : (
                <Button
                  type="button"
                  className="mt-4"
                  onClick={() => {
                    if (!user) {
                      pushPath(loginPath("/dashboard/billing"));
                      return;
                    }
                    pushPath("/dashboard/billing");
                  }}
                >
                  {user ? "Open billing" : "Sign in to upgrade"}
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
