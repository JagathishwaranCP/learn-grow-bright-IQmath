import { createFileRoute } from "@tanstack/react-router";

import { RequireAuth } from "@/components/app/RequireAuth";
import { HiringInterviewPage } from "@/components/practice/HiringInterviewPage";

export const Route = createFileRoute("/practice/hiring/$slug/interviews/$roundId")({
  component: HiringInterviewRound,
});

function HiringInterviewRound() {
  const { slug, roundId } = Route.useParams();
  return (
    <RequireAuth>
      <HiringInterviewPage slug={slug} roundId={roundId} />
    </RequireAuth>
  );
}
