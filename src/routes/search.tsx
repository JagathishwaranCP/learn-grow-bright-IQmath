import { createFileRoute } from "@tanstack/react-router";

import { ListingPage } from "@/components/app/ListingPage";
import { useCatalog } from "@/lib/catalog-context";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search["q"] === "string" ? search["q"] : "",
  }),
  head: () => ({ meta: [{ title: "Search | IQmath Technologies" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { items } = useCatalog();
  const query = q.trim().toLowerCase();
  const results = query
    ? items.filter((item) =>
        [item.title, item.summary, item.category, item.organiser, ...item.tags]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
    : items;
  return (
    <ListingPage
      title={q ? `Results for “${q}”` : "Search"}
      description="Open a listing to read the details. Sign in to enroll, register, practise or book."
      items={results}
    />
  );
}
