import { Check } from "lucide-react";

import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { areas, type Access } from "@/lib/site-data";
import { cn } from "@/lib/utils";

const namesFor = (access: Access) =>
  areas.flatMap((area) =>
    area.items.filter((item) => item.access === access).map((item) => item.name),
  );

const tiers = [
  {
    name: "Free to start",
    price: "Free",
    note: "Open the basics without paying.",
    items: namesFor("free-paid").map((name) => `${name} (selected)`),
    featured: false,
  },
  {
    name: "Limited free",
    price: "Free, with limits",
    note: "Try a set amount, then upgrade for more.",
    items: namesFor("limited-free"),
    featured: true,
  },
  {
    name: "Paid",
    price: "Price to be announced",
    note: "Placeholder: amounts will be added here.",
    items: namesFor("paid"),
    featured: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="bg-secondary/60 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Pricing"
            title="Clear about what's free and what's paid"
            description="No hidden charges. Final prices will be listed here before payments open."
          />
        </Reveal>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier, index) => (
            <Reveal key={tier.name} delay={index * 0.08}>
              <article
                className={cn(
                  "card-hover flex h-full flex-col rounded-3xl border bg-card p-6 shadow-soft sm:p-8",
                  tier.featured ? "border-primary ring-2 ring-primary/15" : "border-border",
                )}
              >
                <h3 className="text-lg font-bold text-navy">{tier.name}</h3>
                <p className="mt-3 font-display text-3xl font-extrabold text-navy">{tier.price}</p>
                <p className="mt-2 text-sm text-muted-foreground">{tier.note}</p>
                <ul className="mt-6 space-y-3 border-t border-border pt-6">
                  {tier.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-brand-green-ink"
                        aria-hidden="true"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
