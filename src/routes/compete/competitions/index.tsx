import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/compete/competitions/")({
  head: () => ({ meta: [{ title: "Competitions | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Competitions"
      description="Read the challenge details, then sign in to register."
      kind="competition"
      statuses={["open", "upcoming", "ended"]}
    />
  ),
});
