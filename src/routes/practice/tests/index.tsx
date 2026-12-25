import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/practice/tests/")({
  head: () => ({ meta: [{ title: "Mock Tests | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Mock Tests"
      description="Read the test details, then sign in to attempt."
      kind="mock-test"
    />
  ),
});
