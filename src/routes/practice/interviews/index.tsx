import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/practice/interviews/")({
  head: () => ({ meta: [{ title: "Mock Interviews | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Mock Interviews"
      description="Read the interview details, then sign in to book."
      kind="mock-interview"
    />
  ),
});
