import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/learn/workshops/")({
  head: () => ({ meta: [{ title: "Workshops | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Workshops"
      description="Read the workshop details, then sign in to register."
      kind="workshop"
      statuses={["open", "upcoming", "recorded"]}
    />
  ),
});
