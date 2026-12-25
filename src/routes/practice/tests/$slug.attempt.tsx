import { createFileRoute } from "@tanstack/react-router";

import { RequireAuth } from "@/components/app/RequireAuth";
import { McqAssessment } from "@/components/practice/McqAssessment";
import { getItem } from "@/lib/catalog-index";

export const Route = createFileRoute("/practice/tests/$slug/attempt")({
  component: AttemptPage,
});

function AttemptPage() {
  const { slug } = Route.useParams();
  const item = getItem("mock-test", slug);
  return (
    <RequireAuth>
      <McqAssessment
        kind="test"
        slug={slug}
        title={`${item?.title ?? "Mock test"} - Mock Test`}
        exitTo={`/dashboard/catalog/practice/tests/${slug}`}
      />
    </RequireAuth>
  );
}
