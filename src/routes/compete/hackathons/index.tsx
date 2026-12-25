import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/compete/hackathons/")({
  head: () => ({ meta: [{ title: "Hackathons | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Hackathons"
      description="Read the hackathon details, then sign in to register."
      kind="hackathon"
      statuses={["open", "upcoming", "ended"]}
    />
  ),
});
