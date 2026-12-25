import { createFileRoute } from "@tanstack/react-router";

import { RequireAuth } from "@/components/app/RequireAuth";
import { RedirectTo } from "@/components/app/RedirectTo";

export const Route = createFileRoute("/practice/hiring/$slug/play")({
  component: HiringPlay,
});

function HiringPlay() {
  const { slug } = Route.useParams();
  return (
    <RequireAuth>
      <RedirectTo href={`/dashboard/catalog/practice/hiring/${slug}`} label="Hiring Practice" />
    </RequireAuth>
  );
}
