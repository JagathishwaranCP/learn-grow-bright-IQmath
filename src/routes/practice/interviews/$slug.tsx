import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/practice/interviews/$slug")({
  component: InterviewDetail,
});

function InterviewDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="mock-interview" slug={slug} />;
}
