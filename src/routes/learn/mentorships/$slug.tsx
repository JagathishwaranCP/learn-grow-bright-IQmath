import { createFileRoute } from "@tanstack/react-router";

import { CatalogDetail } from "@/components/app/CatalogDetail";

export const Route = createFileRoute("/learn/mentorships/$slug")({
  component: MentorDetail,
});

function MentorDetail() {
  const { slug } = Route.useParams();
  return <CatalogDetail kind="mentorship" slug={slug} />;
}
