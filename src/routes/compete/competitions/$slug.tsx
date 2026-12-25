import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/compete/competitions/$slug")({
  head: () => ({ meta: [{ title: "Competition | IQmath Technologies" }] }),
  component: CompetitionDetail,
});

function CompetitionDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="competition" slug={slug} />;
}
