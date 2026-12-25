import type { ContentPageData } from "@/lib/page-content";

export function ContentPage({ page }: { page: ContentPageData }) {
  return (
    <article className="container-page max-w-3xl py-8 lg:py-12">
      <h1 className="font-display text-3xl font-bold text-navy">{page.title}</h1>
      <p className="mt-4 text-muted-foreground">{page.intro}</p>
      <div className="mt-8 space-y-6">
        {page.sections.map((section) => (
          <section key={section.heading} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold text-navy">{section.heading}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
