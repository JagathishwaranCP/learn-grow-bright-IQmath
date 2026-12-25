import { kindPaths, type CatalogItem, type ListingKind } from "@/lib/catalog";
import { itemHref } from "@/lib/catalog-index";

export type Surface = "public" | "app";

export function appCatalogPath(publicPath: string) {
  if (publicPath.startsWith("/dashboard")) return publicPath;
  return `/dashboard/catalog${publicPath}`;
}

export function appItemHref(item: CatalogItem) {
  if (item.kind === "resume-template") {
    return `/dashboard/catalog/resources/resume?template=${item.slug}`;
  }
  return appCatalogPath(`${kindPaths[item.kind]}/${item.slug}`);
}

export function listingHref(item: CatalogItem, surface: Surface) {
  return surface === "app" ? appItemHref(item) : itemHref(item);
}

export function sectionHref(publicHref: string, surface: Surface) {
  return surface === "app" ? appCatalogPath(publicHref) : publicHref;
}

export function isPublicReadable(kind: ListingKind) {
  return kind === "article" || kind === "resume-template";
}

export function publicActionLabel(item: CatalogItem, signedIn: boolean) {
  if (item.kind === "article") return "Read article";
  if (item.kind === "resume-template") return "View templates";
  if (signedIn) return "Open in workspace";
  if (item.kind === "course" || item.kind === "live-course") return "Sign in to enroll";
  if (
    item.kind === "workshop" ||
    item.kind === "competition" ||
    item.kind === "hackathon" ||
    item.kind === "campus"
  ) {
    return "Sign in to register";
  }
  if (item.kind === "mentorship" || item.kind === "mock-interview") return "Sign in to book";
  return "Sign in to continue";
}
