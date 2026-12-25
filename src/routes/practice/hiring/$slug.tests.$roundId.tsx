import { createFileRoute } from "@tanstack/react-router";

import { RequireAuth } from "@/components/app/RequireAuth";
import { McqAssessment } from "@/components/practice/McqAssessment";
import { useActivity } from "@/lib/activity";
import { hiringRound } from "@/lib/hiring-data";
import { previousRoundsCleared } from "@/lib/hiring-progress";
import { hiringRoundMinutes, hiringRoundQuestions } from "@/lib/hiring-questions";

export const Route = createFileRoute("/practice/hiring/$slug/tests/$roundId")({
  component: HiringTestRound,
});

function HiringTestRound() {
  const { slug, roundId } = Route.useParams();
  return (
    <RequireAuth>
      <HiringTestInner slug={slug} roundId={roundId} />
    </RequireAuth>
  );
}

function HiringTestInner({ slug, roundId }: { slug: string; roundId: string }) {
  const { state } = useActivity();
  const round = hiringRound(slug, roundId);

  if (!round || round.kind !== "test") {
    return <p className="container-page py-8">This sample test round was not found.</p>;
  }

  if (!previousRoundsCleared(state.results, slug, roundId)) {
    return <p className="container-page py-8">Clear the previous rounds before this mock test.</p>;
  }

  return (
    <McqAssessment
      kind="hiring"
      slug={slug}
      title={`${round.title} - Hiring Practice`}
      resultId={`hiring:${slug}:${roundId}`}
      exitTo={`/dashboard/catalog/practice/hiring/${slug}`}
      bank={hiringRoundQuestions(slug, roundId)}
      minutes={hiringRoundMinutes(slug, roundId)}
    />
  );
}
