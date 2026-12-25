import { kindPaths, type CatalogItem, type ListingKind } from "@/lib/catalog";
import { getLiveItems } from "@/lib/catalog-live";

export type { CatalogItem };

export function getAllItems() {
  return getLiveItems();
}

export function getItem(kind: ListingKind, slug: string) {
  return getLiveItems().find((item) => item.kind === kind && item.slug === slug);
}

export function itemsByKind(kind: ListingKind) {
  return getLiveItems().filter((item) => item.kind === kind);
}

export function itemsByKinds(kinds: ListingKind[]) {
  return getLiveItems().filter((item) => kinds.includes(item.kind));
}

export function itemsByArea(area: CatalogItem["area"]) {
  return getLiveItems().filter((item) => item.area === area);
}

const hrefKinds: Record<string, ListingKind> = {
  "/learn/courses": "course",
  "/learn/live": "live-course",
  "/learn/workshops": "workshop",
  "/learn/mentorships": "mentorship",
  "/practice/skills": "skill-topic",
  "/practice/tests": "mock-test",
  "/practice/hiring": "hiring-track",
  "/practice/interviews": "mock-interview",
  "/compete/competitions": "competition",
  "/compete/hackathons": "hackathon",
  "/compete/campus": "campus",
  "/resources/articles": "article",
  "/practice/coding": "coding",
  "/resources/coding": "coding",
  "/resources/resume": "resume-template",
};

export function itemsForHref(href: string) {
  const kind = hrefKinds[href];
  return kind ? itemsByKind(kind) : [];
}

export function openItems(items: CatalogItem[]) {
  return items.filter((item) => item.status === "open" || item.status === "live" || item.status === "upcoming");
}

export function featuredItems() {
  return getLiveItems().filter((item) => item.featured);
}

export function searchItems(query: string) {
  const q = query.trim().toLowerCase();
  const items = getLiveItems();
  if (!q) return items;
  return items.filter((item) =>
    [item.title, item.summary, item.category, item.organiser, ...item.tags]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
}

export function listingMeta(item: CatalogItem) {
  if (item.endsOn) return `Closes ${item.endsOn}`;
  if (item.startsOn) return `Starts ${item.startsOn}`;
  return item.status;
}

export function itemHref(item: CatalogItem) {
  if (item.kind === "resume-template") {
    return `/resources/resume?template=${item.slug}`;
  }
  return `${kindPaths[item.kind]}/${item.slug}`;
}

export function relatedItems(item: CatalogItem, limit = 3) {
  return getLiveItems()
    .filter((other) => other.id !== item.id && other.kind === item.kind)
    .slice(0, limit);
}

export function getCatalogCounts() {
  const items = getLiveItems();
  return {
    listings: items.length,
    courses: items.filter((item) => item.kind === "course").length,
    competitions: items.filter(
      (item) => item.kind === "competition" || item.kind === "hackathon" || item.kind === "campus",
    ).length,
    mentors: items.filter((item) => item.kind === "mentorship").length,
    articles: items.filter((item) => item.kind === "article").length,
  };
}

