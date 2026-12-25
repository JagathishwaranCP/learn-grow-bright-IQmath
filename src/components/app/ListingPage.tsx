import { useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";

import { EmptyState } from "@/components/app/EmptyState";
import { OpportunityCard } from "@/components/app/OpportunityCard";
import { AppLink } from "@/components/common/AppLink";
import { HomePhoto } from "@/components/common/HomePhoto";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sectionHref, type Surface } from "@/lib/app-path";
import type { CatalogItem, ListingStatus } from "@/lib/catalog";
import { imageForHref } from "@/lib/item-images";
import { areas } from "@/lib/site-data";

const PAGE_SIZE = 8;

export function ListingPage({
  title,
  description,
  items,
  surface = "public",
  showIntro = true,
}: {
  title: string;
  description: string;
  items: CatalogItem[];
  statuses?: ListingStatus[];
  surface?: Surface;
  showIntro?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const listingPath = pathname.startsWith("/dashboard/catalog")
    ? pathname.slice("/dashboard/catalog".length) || pathname
    : pathname;
  const area = areas.find((entry) =>
    entry.items.some((item) => listingPath === item.href || listingPath.startsWith(`${item.href}/`)),
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!q) return true;
      return [item.title, item.summary, item.organiser, item.category].join(" ").toLowerCase().includes(q);
    });
  }, [items, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="bg-card pb-4 lg:bg-background lg:pb-4">
      <div className="container-page py-2 sm:py-3">
        {showIntro ? (
          <>
            {area ? (
              <p className="text-sm font-semibold text-primary">
                <AppLink href={sectionHref(area.href, surface)}>{area.title}</AppLink>
              </p>
            ) : null}
            <div
              className={
                area
                  ? "mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
                  : "overflow-hidden rounded-2xl border border-border bg-card shadow-soft"
              }
            >
              <div className="grid items-stretch lg:grid-cols-[minmax(0,1fr)_16rem]">
                <div className="px-4 py-3">
                  <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{title}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                </div>
                <div className="relative h-24 overflow-hidden lg:h-28">
                  <HomePhoto src={imageForHref(listingPath)} alt={title} className="absolute inset-0" />
                </div>
              </div>
            </div>
          </>
        ) : (
          <h1 className="sr-only">{title}</h1>
        )}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder={`Search ${title}`}
            aria-label={`Search ${title}`}
            className="h-11 rounded-full bg-background pl-9"
          />
        </div>

        {visible.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No matches" note="Try another search." />
          </div>
        ) : (
          <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
            {visible.map((item) => (
              <OpportunityCard key={item.id} item={item} surface={surface} />
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center justify-center gap-3">
          <Button type="button" variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pages}
          </span>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
