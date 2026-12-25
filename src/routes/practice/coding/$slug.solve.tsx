import { createFileRoute } from "@tanstack/react-router";

import { RequireAuth } from "@/components/app/RequireAuth";
import { CodingSolver } from "@/components/practice/CodingSolver";
import { getItem } from "@/lib/catalog-index";

export const Route = createFileRoute("/practice/coding/$slug/solve")({
  component: SolvePage,
});

function SolvePage() {
  const { slug } = Route.useParams();
  const item = getItem("coding", slug);
  return (
    <RequireAuth>
      <CodingSolver slug={slug} title={item?.title ?? "Coding problem"} />
    </RequireAuth>
  );
}
