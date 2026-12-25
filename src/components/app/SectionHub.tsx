import { ArrowRight } from "lucide-react";

import { OpportunityCard } from "@/components/app/OpportunityCard";
import { AppLink } from "@/components/common/AppLink";
import { HomePhoto } from "@/components/common/HomePhoto";
import { appCatalogPath } from "@/lib/app-path";
import type { AreaId, CatalogItem } from "@/lib/catalog";
import { useCatalog } from "@/lib/catalog-context";
import { itemsForHref, openItems } from "@/lib/catalog-index";
import { useSession } from "@/lib/session";
import { imageForHref } from "@/lib/item-images";
import { areas, workspaceTitle } from "@/lib/site-data";

export function SectionHub({ areaId }: { areaId: AreaId }) {
  const area = areas.find((entry) => entry.id === areaId);
  const { user } = useSession();
  const { items: catalogItems } = useCatalog();
  if (!area) return null;
  const areaTitle = user ? (workspaceTitle(area.id) ?? area.title) : area.title;

  const items = catalogItems.filter((item) => item.area === areaId);
  const featured = items.filter((item) => item.featured).slice(0, 6);
  const open = openItems(items).slice(0, 6);

  return (
    <div className="bg-card pb-4 lg:bg-background lg:pb-4">
      <div className="container-page space-y-4 py-2 sm:py-3">
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <div className="grid items-stretch lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="px-4 py-3">
              <p className="text-sm font-semibold text-primary">{areaTitle}</p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-3xl">{area.tagline}</h1>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{area.description}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse every listing in this area as a guest. Sign in when you want to enroll, register, practise or book.
              </p>
            </div>
            <div className="relative h-24 overflow-hidden lg:h-32">
              <HomePhoto src={area.image} alt={`${areaTitle} on IQmath`} className="absolute inset-0" />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-navy">Browse {areaTitle}</h2>
          <div className="mt-3 grid items-start gap-3 md:grid-cols-2">
            {area.items.map((entry) => {
              const sectionItems = itemsForHref(entry.href);
              const preview = sectionItems.slice(0, 2);
              const itemName = user ? (workspaceTitle(entry.href.replace(/^\//, "")) ?? entry.name) : entry.name;
              return (
                <article key={entry.href} className="rounded-2xl border border-border bg-card p-3 shadow-soft">
                  <div className="flex items-start gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                      <HomePhoto src={imageForHref(entry.href)} alt="" className="absolute inset-0" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-navy">{itemName}</h3>
                        <AppLink
                          href={user ? appCatalogPath(entry.href) : entry.href}
                          className="flex items-center gap-1 text-sm font-semibold text-primary"
                        >
                          Open {itemName}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </AppLink>
                      </div>
                    </div>
                  </div>
                  {preview.length > 0 ? (
                    <div className="mt-3 grid gap-2">
                      {preview.map((item) => (
                        <OpportunityCard key={item.id} item={item} variant="compact" />
                      ))}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>

        {featured.length > 0 ? <HubRow title="Featured" items={featured} /> : null}
        {area.items[0] ? (
          <HubRow title="Open now" items={open} href={user ? appCatalogPath(area.items[0].href) : area.items[0].href} />
        ) : null}
      </div>
    </div>
  );
}

function HubRow({ title, items, href }: { title: string; items: CatalogItem[]; href?: string }) {
  if (items.length === 0) return null;
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-5 w-1 rounded-full bg-primary" />
          <h2 className="font-display text-xl font-bold text-navy">{title}</h2>
        </div>
        {href ? (
          <AppLink href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">
            View listings
          </AppLink>
        ) : null}
      </div>
      <div className="grid items-start gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <OpportunityCard key={item.id} item={item} variant="compact" />
        ))}
      </div>
    </section>
  );
}
