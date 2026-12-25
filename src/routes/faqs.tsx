import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/faqs")({
  head: () => ({ meta: [{ title: "FAQs | IQmath Technologies" }] }),
  component: FaqsPage,
});

function FaqsPage() {
  const { content } = useCatalog();
  const [query, setQuery] = useState("");
  const faqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return content.faqs;
    return content.faqs.filter((faq) => `${faq.q} ${faq.a}`.toLowerCase().includes(q));
  }, [content.faqs, query]);

  return (
    <div className="container-page max-w-3xl py-8 lg:py-12">
      <h1 className="font-display text-3xl font-bold text-navy">FAQs</h1>
      <Input
        className="mt-4"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search FAQs"
        aria-label="Search FAQs"
      />
      <dl className="mt-6 space-y-4">
        {faqs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No FAQs match that search.</p>
        ) : (
          faqs.map((faq) => (
            <div key={faq.q} className="rounded-2xl border border-border bg-card p-4">
              <dt className="font-medium text-navy">{faq.q}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{faq.a}</dd>
            </div>
          ))
        )}
      </dl>
    </div>
  );
}
