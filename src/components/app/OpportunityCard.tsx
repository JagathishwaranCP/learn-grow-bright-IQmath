
import { useRouterState } from "@tanstack/react-router";
import { CalendarDays, Heart, MapPin, Users } from "lucide-react";
import { toast } from "sonner";

import { ListingActionButton } from "@/components/app/ListingActionButton";
import { AppLink } from "@/components/common/AppLink";
import { listingHref, type Surface } from "@/lib/app-path";
import { loginPath } from "@/lib/auth-path";
import { listingMeta, type CatalogItem } from "@/lib/catalog-index";
import { usePushPath } from "@/lib/nav";
import { imageForItem } from "@/lib/item-images";
import { useActivity } from "@/lib/activity";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export function OpportunityCard({
  item,
  variant = "list",
  surface,
}: {
  item: CatalogItem;
  variant?: "list" | "poster" | "compact" | "rail";
  surface?: Surface;
}) {
  const { user } = useSession();
  const { state, toggleSave } = useActivity();
  const pushPath = usePushPath();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const saved = state.saved.includes(item.id);
  const href = listingHref(item, surface ?? (pathname.startsWith("/dashboard") ? "app" : "public"));
  const visibleTags = item.tags.slice(0, 3);
  const extraTags = item.tags.length - visibleTags.length;

  const save = () => {
    if (!user) {
      toast.error("Sign in to save items.");
      pushPath(loginPath(`${window.location.pathname}${window.location.search}`));
      return;
    }
    toggleSave(item.id);
  };

  if (variant === "poster") {
    return (
      <AppLink href={href} className="block w-64 shrink-0 sm:w-72">
        <div className="relative flex h-44 flex-col justify-end overflow-hidden rounded-2xl p-4 text-navy-foreground shadow-soft sm:h-48">
          <img src={imageForItem(item)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-linear-to-t from-navy/80 via-navy/20 to-transparent" />
          <span className="relative mb-2 w-fit rounded-full bg-navy/55 px-2 py-1 text-[11px] font-semibold capitalize">
            {item.mode} {item.priceInr === 0 ? "Free" : `₹${item.priceInr}`}
          </span>
          <p className="relative line-clamp-3 text-lg font-bold">{item.title}</p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-border px-2.5 py-1 text-xs capitalize text-muted-foreground">
            {item.mode}
          </span>
          <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
            {item.priceInr === 0 ? "Free" : `₹${item.priceInr}`}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm font-semibold text-navy">{item.title}</p>
      </AppLink>
    );
  }

  if (variant === "rail") {
    return (
      <AppLink
        href={href}
        className="block w-[min(18rem,calc(100vw-4.5rem))] shrink-0 rounded-3xl border border-border bg-card p-4 shadow-soft hover:shadow-lift sm:w-72"
      >
        <div className="flex items-start gap-3">
          <img
            src={imageForItem(item)}
            alt=""
            className="size-14 shrink-0 rounded-2xl object-cover"
          />
          <div className="min-w-0">
            <p className="line-clamp-2 font-display text-sm font-bold text-navy">{item.title}</p>
            <p className="mt-1 truncate text-xs text-muted-foreground">{item.organiser}</p>
          </div>
        </div>
        <p className="mt-4 text-xs font-medium text-brand-green-ink">
          {item.prize ?? (item.priceInr === 0 ? "Free" : `₹${item.priceInr}`)}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs capitalize text-muted-foreground">
          <MapPin className="size-3.5" aria-hidden="true" />
          {item.mode}
        </p>
      </AppLink>
    );
  }

  if (variant === "compact") {
    return (
      <article className="rounded-2xl border border-border bg-card p-2.5 shadow-soft">
        <AppLink href={href} className="block hover:opacity-90">
          <div className="flex items-start gap-3">
            <img
              src={imageForItem(item)}
              alt=""
              className="size-11 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <p className="line-clamp-2 font-display text-sm font-bold text-navy">{item.title}</p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.organiser}</p>
            </div>
          </div>
          <p className="mt-2 text-xs font-medium text-brand-green-ink">
            {item.prize ?? (item.priceInr === 0 ? "Free" : `₹${item.priceInr}`)}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            <span className="capitalize">{item.mode}</span>
          </p>
        </AppLink>
        <div className="mt-2">
          <ListingActionButton item={item} />
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-2xl border border-border bg-card p-3 shadow-soft">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <AppLink href={href}>
            <h3 className="font-display text-base font-bold text-navy">{item.title}</h3>
          </AppLink>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">{item.organiser}</p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-foreground/80">
            <p className="flex items-center gap-1.5">
              <Users className="size-3.5 text-primary" aria-hidden="true" />
              {item.teamSize ?? item.duration}
            </p>
            <p className="flex items-center gap-1.5 capitalize">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" />
              {item.mode}
            </p>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <span key={tag} className="rounded-full bg-secondary px-2 py-1 text-xs">
                {tag}
              </span>
            ))}
            {extraTags > 0 ? (
              <span className="rounded-full bg-secondary px-2 py-1 text-xs">+{extraTags}</span>
            ) : null}
            {item.prize ? (
              <span className="rounded-full bg-brand-green-soft px-2 py-1 text-xs text-brand-green-ink">
                {item.prize}
              </span>
            ) : null}
          </div>
        </div>
        <img
          src={imageForItem(item)}
          alt=""
          className="size-14 shrink-0 rounded-xl object-cover"
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {listingMeta(item)}
        </span>
        <div className="flex items-center gap-2">
          <ListingActionButton item={item} />
          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-accent"
            aria-label={saved ? "Unsave" : "Save"}
            onClick={save}
          >
            <Heart className={cn("size-4", saved ? "fill-primary text-primary" : "")} />
          </button>
        </div>
      </div>
    </article>
  );
}
