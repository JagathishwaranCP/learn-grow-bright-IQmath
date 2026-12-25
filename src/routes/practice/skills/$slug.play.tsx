import { createFileRoute } from "@tanstack/react-router";

import { RequireAuth } from "@/components/app/RequireAuth";
import { McqAssessment } from "@/components/practice/McqAssessment";
import { getItem } from "@/lib/catalog-index";

export const Route = createFileRoute("/practice/skills/$slug/play")({
  component: PlaySkill,
});

function PlaySkill() {
  const { slug } = Route.useParams();
  const item = getItem("skill-topic", slug);
  return (
    <RequireAuth>
      <McqAssessment kind="skill" slug={slug} title={`${item?.title ?? "Skill"} - Skill Mock Test`} />
    </RequireAuth>
  );
}
