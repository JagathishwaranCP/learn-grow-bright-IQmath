import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/learn/workshops/$slug")({
  component: WorkshopDetail,
});

function WorkshopDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="workshop" slug={slug} />;
}
