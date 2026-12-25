import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/practice/skills/")({
  head: () => ({ meta: [{ title: "Skill Practice | IQmath Technologies" }] }),
  component: () => (
    <KindListing
      title="Skill Practice"
      description="Read the practice details, then sign in to start drills."
      kind="skill-topic"
    />
  ),
});
