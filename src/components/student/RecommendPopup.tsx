import { useEffect, useMemo, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { X } from "lucide-react";

import { AppLink } from "@/components/common/AppLink";
import { HomePhoto } from "@/components/common/HomePhoto";
import { Button } from "@/components/ui/button";
import { appItemHref, listingHref } from "@/lib/app-path";
import { loginPath } from "@/lib/auth-path";
import type { CatalogItem, ListingKind } from "@/lib/catalog";
import { useCatalog } from "@/lib/catalog-context";
import { imageForItem } from "@/lib/item-images";
import { useSession } from "@/lib/session";

const SWAP_MS = 15_000;
const FIRST_DELAY_MS = 1_200;

type PopupKind = "recommended" | "new-courses" | "competitions" | "practice" | "updates";

const popupKinds: PopupKind[] = ["recommended", "new-courses", "competitions", "practice", "updates"];

const popupCopy: Record<PopupKind, { eyebrow: string; cta: string }> = {
  recommended: { eyebrow: "Recommended for you", cta: "Open listing" },
  "new-courses": { eyebrow: "New courses", cta: "Open course" },
  competitions: { eyebrow: "Competitions", cta: "Open challenge" },
  practice: { eyebrow: "Practice", cta: "Open practice" },
  updates: { eyebrow: "New updates", cta: "Open update" },
};

function isExplorePath(pathname: string) {
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return false;
  if (pathname.startsWith("/signup") || pathname.startsWith("/onboarding")) return false;
  if (pathname === "/dashboard") return false;
  const parts = pathname.split("/").filter(Boolean);
  if (pathname.startsWith("/dashboard/catalog")) return parts.length <= 4;
  if (pathname.startsWith("/dashboard")) return false;
  if (parts.length >= 3) return false;
  return (
    pathname === "/" ||
    pathname.startsWith("/learn") ||
    pathname.startsWith("/practice") ||
    pathname.startsWith("/compete") ||
    pathname.startsWith("/resources") ||
    pathname.startsWith("/explore") ||
    pathname.startsWith("/search")
  );
}

function popupKind(wave: number): PopupKind {
  return popupKinds[wave % popupKinds.length] ?? "recommended";
}

function itemsOfKind(items: CatalogItem[], kinds: ListingKind[]) {
  return items.filter((item) => kinds.includes(item.kind));
}

function pickItem(kind: PopupKind, items: CatalogItem[], wave: number) {
  const rotate = (list: CatalogItem[]) => {
    if (list.length === 0) return undefined;
    return list[wave % list.length];
  };
  if (kind === "recommended") {
    const courses = items.filter((item) => item.kind === "course");
    const featured = courses.filter((item) => item.featured);
    return rotate(featured.length > 0 ? featured : courses);
  }
  if (kind === "new-courses") {
    return rotate(itemsOfKind(items, ["course", "live-course"]).toReversed());
  }
  if (kind === "competitions") {
    return rotate(itemsOfKind(items, ["competition", "hackathon", "campus"]));
  }
  if (kind === "practice") {
    return rotate(itemsOfKind(items, ["mock-test", "skill-topic", "coding"]));
  }
  const articles = items.filter((item) => item.kind === "article");
  const fresh = items.filter((item) => item.status === "upcoming" || item.status === "live" || item.featured);
  return rotate([...articles, ...fresh]);
}

export function RecommendPopup() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { items, ready } = useCatalog();
  const { user } = useSession();
  const [visible, setVisible] = useState(false);
  const [wave, setWave] = useState(0);
  const [dismissedWave, setDismissedWave] = useState<number | null>(null);
  const kind = popupKind(wave);
  const copy = popupCopy[kind];
  const pick = useMemo(() => pickItem(kind, items, wave), [items, kind, wave]);
  const active = isExplorePath(pathname) && ready && Boolean(pick);

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return undefined;
    }
    const compactPhone = window.matchMedia("(max-width: 767px)").matches;
    const shortPhone = window.matchMedia("(max-height: 700px)").matches;
    if (compactPhone && shortPhone) {
      setVisible(false);
      return undefined;
    }
    const delay = compactPhone ? 3_200 : FIRST_DELAY_MS;
    const first = window.setTimeout(() => {
      setWave(0);
      setDismissedWave(null);
      setVisible(true);
    }, delay);
    const cycle = window.setInterval(() => {
      setWave((current) => current + 1);
      setVisible(true);
    }, SWAP_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(cycle);
    };
  }, [active, pathname]);

  if (!visible || !pick || dismissedWave === wave) return null;

  const itemHref = user ? appItemHref(pick) : listingHref(pick, "public");

  return (
    <aside className="fixed right-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-lift lg:right-4 lg:bottom-4">
      <div className="relative hidden h-36 sm:block">
        <HomePhoto src={imageForItem(pick)} alt={pick.title} className="absolute inset-0" />
        <button
          type="button"
          className="absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-full bg-card/90 hover:bg-accent"
          aria-label="Dismiss popup"
          onClick={() => {
            setDismissedWave(wave);
            setVisible(false);
          }}
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-primary">{copy.eyebrow}</p>
            <h2 className="mt-1 font-display text-base font-bold text-navy sm:text-lg">{pick.title}</h2>
          </div>
          <button
            type="button"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-accent sm:hidden"
            aria-label="Dismiss popup"
            onClick={() => {
              setDismissedWave(wave);
              setVisible(false);
            }}
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-1 hidden line-clamp-2 text-xs text-muted-foreground sm:block">{pick.summary}</p>
        <Button asChild className="mt-3 h-11 w-full rounded-full">
          <AppLink
            href={user ? itemHref : loginPath(itemHref)}
            onClick={() => {
              setDismissedWave(wave);
              setVisible(false);
            }}
          >
            {user ? copy.cta : "Sign in to continue"}
          </AppLink>
        </Button>
      </div>
    </aside>
  );
}
