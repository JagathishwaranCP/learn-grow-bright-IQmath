import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/learn/live/$slug")({
  component: LiveDetail,
});

function LiveDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="live-course" slug={slug} />;
}
