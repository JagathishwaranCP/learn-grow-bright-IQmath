import type { Access } from "@/lib/site-data";
import {
  type AreaId,
  type CatalogItem,
  type ListingKind,
  type ListingStatus,
} from "@/lib/catalog";
import { seedItems } from "@/lib/catalog-live";

export interface CatalogOverrides {
  extras: CatalogItem[];
  patches: Record<string, Partial<CatalogItem>>;
  hidden: string[];
}

const CATALOG_KEY = "iqmath.catalog";

const kinds: ListingKind[] = [
  "course",
  "live-course",
  "workshop",
  "mentorship",
  "skill-topic",
  "mock-test",
  "hiring-track",
  "mock-interview",
  "competition",
  "hackathon",
  "campus",
  "article",
  "coding",
  "resume-template",
];

export const kindAreas: Record<ListingKind, AreaId> = {
  course: "learn",
  "live-course": "learn",
  workshop: "learn",
  mentorship: "learn",
  "skill-topic": "practice",
  "mock-test": "practice",
  "hiring-track": "practice",
  "mock-interview": "practice",
  competition: "compete",
  hackathon: "compete",
  campus: "compete",
  article: "resources",
  coding: "practice",
  "resume-template": "resources",
};

export function isListingKind(value: unknown): value is ListingKind {
  return typeof value === "string" && kinds.some((kind) => kind === value);
}

export function isAccess(value: unknown): value is Access {
  return value === "free-paid" || value === "limited-free" || value === "paid" || value === "coming-soon";
}

export function isStatus(value: unknown): value is ListingStatus {
  return value === "open" || value === "upcoming" || value === "live" || value === "ended" || value === "recorded";
}

export function isMode(value: unknown): value is CatalogItem["mode"] {
  return value === "online" || value === "offline" || value === "hybrid";
}

export const listingKinds = kinds;

function isArea(value: unknown): value is AreaId {
  return value === "learn" || value === "practice" || value === "compete" || value === "resources";
}

function stringList(value: unknown) {
  return Array.isArray(value) ? value.filter((entry) => typeof entry === "string") : [];
}

export function isCatalogItem(value: unknown): value is CatalogItem {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    "slug" in value &&
    "kind" in value &&
    "area" in value &&
    "title" in value &&
    "organiser" in value &&
    "summary" in value &&
    "description" in value &&
    "access" in value &&
    "priceInr" in value &&
    "category" in value &&
    "level" in value &&
    "language" in value &&
    "duration" in value &&
    "rating" in value &&
    "mode" in value &&
    "status" in value &&
    "tags" in value &&
    "banner" in value &&
    "featured" in value &&
    "whatYouGet" in value &&
    "eligibility" in value &&
    "faqs" in value &&
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    isListingKind(value.kind) &&
    isArea(value.area) &&
    typeof value.title === "string" &&
    typeof value.organiser === "string" &&
    typeof value.summary === "string" &&
    typeof value.description === "string" &&
    isAccess(value.access) &&
    typeof value.priceInr === "number" &&
    typeof value.category === "string" &&
    typeof value.level === "string" &&
    typeof value.language === "string" &&
    typeof value.duration === "string" &&
    typeof value.rating === "number" &&
    isMode(value.mode) &&
    isStatus(value.status) &&
    Array.isArray(value.tags) &&
    typeof value.banner === "string" &&
    typeof value.featured === "boolean" &&
    Array.isArray(value.whatYouGet) &&
    typeof value.eligibility === "string" &&
    Array.isArray(value.faqs)
  );
}

function isPatch(value: unknown): value is Partial<CatalogItem> {
  return typeof value === "object" && value !== null;
}

export function emptyOverrides(): CatalogOverrides {
  return { extras: [], patches: {}, hidden: [] };
}

export function readCatalogOverrides(): CatalogOverrides {
  try {
    const raw = localStorage.getItem(CATALOG_KEY);
    if (!raw) return emptyOverrides();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptyOverrides();
    const extras =
      "extras" in parsed && Array.isArray(parsed.extras) ? parsed.extras.filter(isCatalogItem) : [];
    const hidden = "hidden" in parsed ? stringList(parsed.hidden) : [];
    const patches: Record<string, Partial<CatalogItem>> = {};
    if ("patches" in parsed && typeof parsed.patches === "object" && parsed.patches !== null) {
      for (const [id, patch] of Object.entries(parsed.patches)) {
        if (isPatch(patch)) patches[id] = patch;
      }
    }
    return { extras, patches, hidden };
  } catch {
    return emptyOverrides();
  }
}

export function writeCatalogOverrides(overrides: CatalogOverrides) {
  localStorage.setItem(CATALOG_KEY, JSON.stringify(overrides));
}

export function mergeCatalog(overrides: CatalogOverrides): CatalogItem[] {
  return managedCatalog(overrides).filter((item) => !overrides.hidden.includes(item.id));
}

export function managedCatalog(overrides: CatalogOverrides): CatalogItem[] {
  const seeded = seedItems.map((item) => {
    const patch = overrides.patches[item.id];
    const next = patch ? { ...item, ...patch, id: item.id, kind: patch.kind ?? item.kind } : item;
    return { ...next, area: kindAreas[next.kind] };
  });
  const extras = overrides.extras
    .filter((item) => !seeded.some((seed) => seed.id === item.id))
    .map((item) => ({ ...item, area: kindAreas[item.kind] }));
  return [...seeded, ...extras];
}

export function slugify(value: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || `listing-${Date.now()}`;
}

export function uniqueSlug(base: string, items: CatalogItem[], ignoreId?: string) {
  const root = slugify(base);
  let slug = root;
  let index = 2;
  while (items.some((item) => item.slug === slug && item.id !== ignoreId)) {
    slug = `${root}-${index}`;
    index += 1;
  }
  return slug;
}

export function saveListing(overrides: CatalogOverrides, item: CatalogItem): CatalogOverrides {
  const nextItem = { ...item, area: kindAreas[item.kind] };
  const seeded = seedItems.some((entry) => entry.id === nextItem.id);
  if (seeded) {
    return {
      ...overrides,
      patches: { ...overrides.patches, [nextItem.id]: nextItem },
      hidden: overrides.hidden.filter((id) => id !== nextItem.id),
    };
  }
  const exists = overrides.extras.some((entry) => entry.id === nextItem.id);
  return {
    ...overrides,
    extras: exists
      ? overrides.extras.map((entry) => (entry.id === nextItem.id ? nextItem : entry))
      : [nextItem, ...overrides.extras],
    hidden: overrides.hidden.filter((id) => id !== nextItem.id),
  };
}

export function removeListing(overrides: CatalogOverrides, id: string): CatalogOverrides {
  const seeded = seedItems.some((entry) => entry.id === id);
  if (seeded) {
    return {
      ...overrides,
      hidden: overrides.hidden.includes(id) ? overrides.hidden : [...overrides.hidden, id],
    };
  }
  return {
    ...overrides,
    extras: overrides.extras.filter((entry) => entry.id !== id),
    hidden: overrides.hidden.filter((entry) => entry !== id),
  };
}

export function buildCatalogItem(input: {
  title: string;
  kind: ListingKind;
  summary: string;
  category: string;
  status: ListingStatus;
  priceInr: number;
  featured: boolean;
} & Partial<CatalogItem>): CatalogItem {
  const slug = input.slug?.trim() ? slugify(input.slug) : slugify(input.title);
  return {
    id: input.id ?? crypto.randomUUID(),
    slug,
    kind: input.kind,
    area: kindAreas[input.kind],
    title: input.title.trim(),
    organiser: input.organiser?.trim() || "IQmath Technologies",
    summary: input.summary.trim(),
    description: input.description?.trim() || input.summary.trim(),
    access: input.access ?? (input.priceInr > 0 ? "paid" : "free-paid"),
    priceInr: input.priceInr,
    category: input.category.trim() || "General",
    level: input.level?.trim() || "All levels",
    language: input.language?.trim() || "English",
    duration: input.duration?.trim() || "Self paced",
    rating: input.rating ?? 4.5,
    mode: input.mode ?? "online",
    status: input.status,
    tags: input.tags && input.tags.length > 0 ? input.tags : [input.kind],
    banner: input.banner ?? "from-primary to-navy",
    featured: input.featured,
    whatYouGet:
      input.whatYouGet && input.whatYouGet.length > 0
        ? input.whatYouGet
        : ["Clear outcomes", "Progress you can track", "A next step after you finish"],
    eligibility: input.eligibility?.trim() || "Open to school students, college students and working learners.",
    faqs:
      input.faqs && input.faqs.length > 0
        ? input.faqs
        : [
            {
              q: "Is this listing managed by admin?",
              a: "Yes. Admins can publish, feature, edit or hide listings from the console.",
            },
          ],
    ...(input.startsOn ? { startsOn: input.startsOn } : {}),
    ...(input.endsOn ? { endsOn: input.endsOn } : {}),
    ...(typeof input.seatsLeft === "number" ? { seatsLeft: input.seatsLeft } : {}),
    ...(input.prize ? { prize: input.prize } : {}),
    ...(input.teamSize ? { teamSize: input.teamSize } : {}),
    ...(typeof input.premium === "boolean" ? { premium: input.premium } : {}),
  };
}

