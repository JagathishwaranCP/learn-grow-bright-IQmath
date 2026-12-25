import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/learn/live/")({
  head: () => ({ meta: [{ title: "Live Classes | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Live Classes"
      description="Read the class details, then sign in to enroll."
      kind="live-course"
      statuses={["open", "upcoming", "live", "ended"]}
    />
  ),
});
