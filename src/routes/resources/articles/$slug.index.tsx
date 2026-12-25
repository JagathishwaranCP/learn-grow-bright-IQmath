import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/resources/articles/$slug/")({
  component: ArticleDetail,
});

function ArticleDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="article" slug={slug} />;
}
