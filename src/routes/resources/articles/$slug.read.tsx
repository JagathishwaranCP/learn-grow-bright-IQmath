import { createFileRoute } from "@tanstack/react-router";

import { ArticleReader } from "@/components/resources/ArticleReader";
import { getItem } from "@/lib/catalog-index";

export const Route = createFileRoute("/resources/articles/$slug/read")({
  component: ReadArticle,
});

function ReadArticle() {
  const { slug } = Route.useParams();
  const item = getItem("article", slug);
  if (!item) return <p className="container-page py-16">Article not found.</p>;
  return <ArticleReader id={item.id} slug={item.slug} title={item.title} premium={Boolean(item.premium)} />;
}
