import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/practice/coding/$slug/")({
  component: CodingDetail,
});

function CodingDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="coding" slug={slug} />;
}
