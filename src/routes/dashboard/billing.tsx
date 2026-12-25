import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { planLabel, planOffers, type PlanOffer } from "@/lib/plans";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/dashboard/billing")({
  head: () => ({ meta: [{ title: "Plans & Billing | IQmath Technologies" }] }),
  component: BillingPage,
});

function BillingPage() {
  const { user, updateProfile } = useSession();
  const [yearly, setYearly] = useState(false);

  const choose = (plan: PlanOffer) => {
    updateProfile({ plan: plan.id });
    toast.success(`${plan.name} is active in this demo. Connect Razorpay for live payments.`);
  };

  return (
    <DashboardShell title="Plans & Billing">
      <p className="text-sm text-muted-foreground">
        Sample prices for this demo. Razorpay is not connected yet, so plan changes are simulated here.
      </p>
      <p className="mt-2 text-sm text-navy">Current plan: {planLabel(user?.plan)}</p>
      <div className="mt-4 flex gap-2">
        <Button type="button" variant={yearly ? "outline" : "default"} onClick={() => setYearly(false)}>
          Monthly
        </Button>
        <Button type="button" variant={yearly ? "default" : "outline"} onClick={() => setYearly(true)}>
          Yearly
        </Button>
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        {planOffers.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          const active = user?.plan === plan.id;
          return (
            <article
              key={plan.id}
              className={`flex flex-col rounded-3xl border bg-card p-5 ${
                active ? "border-primary ring-2 ring-primary/15" : "border-border"
              }`}
            >
              <h2 className="text-xl font-bold text-navy">{plan.name}</h2>
              <p className="mt-2 font-display text-3xl font-extrabold text-navy">
                {price === 0 ? "₹0" : `₹${price}`}
                <span className="ml-1 text-sm font-medium text-muted-foreground">
                  {price === 0 ? "" : yearly ? "/ year" : "/ month"}
                </span>
              </p>
              <p className="mt-3 text-sm text-navy">{plan.summary}</p>
              <p className="mt-2 text-sm text-muted-foreground">{plan.access}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <Button
                type="button"
                className="mt-5"
                variant={active ? "outline" : "default"}
                disabled={active}
                onClick={() => choose(plan)}
              >
                {active ? `${plan.name} is active` : plan.id === "free" ? "Switch to Base" : `Choose ${plan.name}`}
              </Button>
            </article>
          );
        })}
      </div>
    </DashboardShell>
  );
}
