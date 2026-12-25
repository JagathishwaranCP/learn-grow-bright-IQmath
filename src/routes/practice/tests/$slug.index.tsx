import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/practice/tests/$slug/")({
  component: TestDetail,
});

function TestDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="mock-test" slug={slug} />;
}
