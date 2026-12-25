import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/compete/hackathons/$slug")({
  component: HackathonDetail,
});

function HackathonDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="hackathon" slug={slug} />;
}
