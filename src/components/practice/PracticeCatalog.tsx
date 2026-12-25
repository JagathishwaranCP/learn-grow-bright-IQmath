import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/app/EmptyState";
import { ListingActionButton } from "@/components/app/ListingActionButton";
import { Input } from "@/components/ui/input";
import type { Surface } from "@/lib/app-path";
import { useCatalog } from "@/lib/catalog-context";
import type { CatalogItem, ListingKind } from "@/lib/catalog";
import { hiringTrack } from "@/lib/hiring-data";
import { hiringRoundQuestions } from "@/lib/hiring-questions";
import { imageForItem } from "@/lib/item-images";
import { useSession } from "@/lib/session";

export function PracticeCatalog({
  kind,
  title,
  description,
}: {
  kind: ListingKind;
  title: string;
  description: string;
  surface?: Surface;
}) {
  const { items, content, ready } = useCatalog();
  const { user } = useSession();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"skills" | "topics">("skills");
  const listings = items.filter((item) => item.kind === kind);
  const showTabs = kind === "skill-topic";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((item) => {
      if (!q) return true;
      return [item.title, item.summary, item.category].join(" ").toLowerCase().includes(q);
    });
  }, [listings, query]);

  const topicGroups = useMemo(() => {
    const groups = new Map<string, CatalogItem[]>();
    for (const item of filtered) {
      const current = groups.get(item.category) ?? [];
      current.push(item);
      groups.set(item.category, current);
    }
    return [...groups.entries()];
  }, [filtered]);

  if (!ready) {
    return <p className="container-page py-8 text-sm text-muted-foreground">Loading listings…</p>;
  }

  const questionCount = (item: CatalogItem) => {
    if (item.kind === "mock-test") return content.tests[item.slug]?.questions.length ?? 0;
    if (item.kind === "hiring-track") {
      return (
        hiringTrack(item.slug)
          ?.rounds.filter((round) => round.kind === "test")
          .reduce((sum, round) => sum + hiringRoundQuestions(item.slug, round.id).length, 0) ?? 0
      );
    }
    return content.skills[item.slug]?.length ?? 0;
  };

  return (
    <div className="bg-background pb-6">
      <div className="container-page py-3 sm:py-4">
        <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">
          {kind === "skill-topic" ? "Choose From the Top Skills/Topics" : title}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {kind === "skill-topic"
            ? "Find a skill that fits your goals and start practicing"
            : user
              ? "Find a practice set that fits your goals and start practicing"
              : description}
        </p>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {showTabs ? (
            <div className="flex gap-2">
              <button
                type="button"
                className={`min-h-11 rounded-full px-4 py-2 text-sm ${
                  tab === "skills" ? "bg-primary text-primary-foreground" : "bg-card text-navy"
                }`}
                onClick={() => setTab("skills")}
              >
                Skills
              </button>
              <button
                type="button"
                className={`min-h-11 rounded-full px-4 py-2 text-sm ${
                  tab === "topics" ? "bg-primary text-primary-foreground" : "bg-card text-navy"
                }`}
                onClick={() => setTab("topics")}
              >
                Topics
              </button>
            </div>
          ) : (
            <p className="text-sm font-semibold text-navy">{title}</p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 basis-full sm:min-w-[14rem] sm:basis-auto">
              <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={kind === "skill-topic" ? "Search for Skills..." : `Search ${title}`}
                aria-label={`Search ${title}`}
                className="h-11 rounded-full bg-card pl-9"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6">
            <EmptyState title="No matches" note="Try another search." />
          </div>
        ) : tab === "topics" && showTabs ? (
          <div className="mt-5 space-y-6">
            {topicGroups.map(([group, groupItems]) => (
              <section key={group}>
                <h2 className="font-display text-lg font-bold text-navy">{group}</h2>
                <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {groupItems.map((item) => (
                    <PracticeCard key={item.id} item={item} count={questionCount(item)} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <PracticeCard key={item.id} item={item} count={questionCount(item)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PracticeCard({ item, count }: { item: CatalogItem; count: number }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="relative h-36">
        <img src={imageForItem(item)} alt="" className="h-full w-full object-cover" />
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-navy">{item.title}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{count} sample questions</p>
          <ListingActionButton item={item} />
        </div>
      </div>
    </article>
  );
}
