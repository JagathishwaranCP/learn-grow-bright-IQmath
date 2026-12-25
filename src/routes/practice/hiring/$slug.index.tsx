import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/practice/hiring/$slug/")({
  component: HiringDetail,
});

function HiringDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="hiring-track" slug={slug} />;
}
