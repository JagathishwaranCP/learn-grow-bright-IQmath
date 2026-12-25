import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/practice/coding/")({
  head: () => ({ meta: [{ title: "Coding Practice | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Coding Practice"
      description="Read the problem details, then sign in to solve."
      kind="coding"
    />
  ),
});
