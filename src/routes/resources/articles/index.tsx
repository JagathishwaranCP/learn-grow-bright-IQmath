import { createFileRoute } from "@tanstack/react-router";

import { KindListing } from "@/components/app/KindListing";

export const Route = createFileRoute("/resources/articles/")({
  head: () => ({ meta: [{ title: "Articles | IQmath Technologies" }] }),
  component: () => (
    <KindListing title="Articles" description="Reading for study and career stages." kind="article" />
  ),
});
