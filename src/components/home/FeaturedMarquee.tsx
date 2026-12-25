import { OpportunityCard } from "@/components/app/OpportunityCard";
import type { CatalogItem } from "@/lib/catalog";

export function FeaturedMarquee({ items }: { items: CatalogItem[] }) {
  if (items.length === 0) return null;
  const unit = items.length < 5 ? [...items, ...items, ...items] : items;
  const loop = [...unit, ...unit];

  return (
    <div className="featured-marquee mt-4 overflow-hidden">
      <div className="featured-marquee-track flex w-max gap-4">
        {loop.map((item, index) => (
          <OpportunityCard key={`${item.id}-${index}`} item={item} variant="poster" />
        ))}
      </div>
    </div>
  );
}
