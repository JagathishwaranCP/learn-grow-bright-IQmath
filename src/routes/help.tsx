import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { LiveContentPage } from "@/components/common/LiveContentPage";
import { Input } from "@/components/ui/input";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/help")({
  head: () => ({ meta: [{ title: "Help Center | IQmath Technologies" }] }),
  component: HelpPage,
});

function HelpPage() {
  const { content } = useCatalog();
  const [query, setQuery] = useState("");
  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return content.faqs;
    return content.faqs.filter((faq) => `${faq.q} ${faq.a}`.toLowerCase().includes(q));
  }, [content.faqs, query]);

  return (
    <div>
      <LiveContentPage id="help" />
      <section className="container-page max-w-3xl pb-12">
        <h2 className="font-display text-2xl font-bold text-navy">Search help</h2>
        <Input
          className="mt-4"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search help topics"
          aria-label="Search help topics"
        />
        <dl className="mt-6 space-y-4">
          {faqs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No help topics match that search.</p>
          ) : (
            faqs.map((faq) => (
              <div key={faq.q} className="rounded-2xl border border-border bg-card p-4">
                <dt className="font-medium text-navy">{faq.q}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{faq.a}</dd>
              </div>
            ))
          )}
        </dl>
      </section>
    </div>
  );
}
