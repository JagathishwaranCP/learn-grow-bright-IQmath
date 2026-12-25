import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/compete/campus/")({
  head: () => ({ meta: [{ title: "Campus Challenges | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Campus Challenges"
      description="Read the campus listing, then sign in to register."
      kind="campus"
      statuses={["open", "upcoming", "ended"]}
    />
  ),
});
