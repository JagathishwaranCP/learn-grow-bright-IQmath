import { catalog, type CatalogItem } from "@/lib/catalog";
import { moreCatalog } from "@/lib/catalog-more";
import { cloudSkillItems } from "@/lib/cloud-practice";

export const seedItems: CatalogItem[] = [...catalog, ...moreCatalog, ...cloudSkillItems];

let liveItems: CatalogItem[] = seedItems;

export function getLiveItems() {
  return liveItems;
}

export function setLiveItems(items: CatalogItem[]) {
  liveItems = items;
}
