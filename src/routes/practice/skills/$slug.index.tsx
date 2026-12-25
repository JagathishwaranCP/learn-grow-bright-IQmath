import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/practice/skills/$slug/")({
  component: SkillDetail,
});

function SkillDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="skill-topic" slug={slug} />;
}
