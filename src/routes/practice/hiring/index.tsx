import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/practice/hiring/")({
  head: () => ({ meta: [{ title: "Hiring Practice | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Hiring Practice"
      description="Read the track details, then sign in to practise."
      kind="hiring-track"
    />
  ),
});
