import { useMemo, useState } from "react";

import { ListingPage } from "@/components/app/ListingPage";
import { AppLink } from "@/components/common/AppLink";
import { appCatalogPath } from "@/lib/app-path";
import { useCatalog } from "@/lib/catalog-context";
import { kindLabels, type ListingKind } from "@/lib/catalog";
import { useSession } from "@/lib/session";
import { areas, homeTiles } from "@/lib/site-data";
import { cn } from "@/lib/utils";

const kinds = Object.keys(kindLabels).filter((kind): kind is ListingKind => kind in kindLabels);

export function ExplorePage() {
  const { items, features } = useCatalog();
  const { user } = useSession();
  const [area, setArea] = useState("all");
  const [kind, setKind] = useState<string>("all");
  const visibleTiles = homeTiles.filter((tile) => features.homeTiles.includes(tile.href));

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesArea = area === "all" || item.area === area;
      const matchesKind = kind === "all" || item.kind === kind;
      return matchesArea && matchesKind;
    });
  }, [area, items, kind]);

  if (!features.explore) {
    return (
      <div className="container-page py-16">
        <p className="text-sm text-muted-foreground">Explore is turned off by an admin.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="container-page pt-2">
        <div className="relative isolate flex gap-2 overflow-x-auto pb-1">
          {visibleTiles.map((tile) => (
            <AppLink
              key={tile.href}
              href={user ? appCatalogPath(tile.href) : tile.href}
              className="relative w-28 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-border bg-card text-center text-xs font-semibold text-navy hover:shadow-lift"
            >
              <img src={tile.image} alt="" className="h-16 w-full object-cover" />
              <span className="block px-2 py-2">{tile.label}</span>
            </AppLink>
          ))}
        </div>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-navy sm:text-3xl">
          Explore <span className="text-primary">IQmath sections</span>
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Search courses, practice, competitions, mentors and resources.
        </p>
        <div className="chip-row relative isolate mt-3 pb-1">
          <FilterChip label="All areas" active={area === "all"} onClick={() => setArea("all")} />
          {areas.map((entry) => (
            <FilterChip
              key={entry.id}
              label={entry.title}
              active={area === entry.id}
              onClick={() => {
                setArea(entry.id);
                setKind("all");
              }}
            />
          ))}
        </div>
        {area === "all" ? null : (
          <div className="chip-row relative isolate mt-3 pb-1">
            <FilterChip label="All types" active={kind === "all"} onClick={() => setKind("all")} />
            {kinds
              .filter((entry) => items.some((item) => item.kind === entry && item.area === area))
              .map((entry) => (
                <FilterChip
                  key={entry}
                  label={kindLabels[entry]}
                  active={kind === entry}
                  onClick={() => setKind(entry)}
                />
              ))}
          </div>
        )}
      </div>
      <ListingPage
        title="Listings"
        description="Open a listing to read the details. Sign in to enroll, register, practise or book."
        items={filtered}
        statuses={["open", "upcoming", "live", "ended", "recorded"]}
        showIntro={false}
      />
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "min-h-11 shrink-0 cursor-pointer rounded-full border px-3.5 py-2 text-sm hover:border-primary hover:bg-accent",
        active ? "border-primary bg-primary-soft text-primary" : "border-border bg-card text-foreground",
      )}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
