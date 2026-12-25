import { createFileRoute } from "@tanstack/react-router";

import { ExplorePage } from "@/components/app/ExplorePage";

export const Route = createFileRoute("/explore")({
  head: () => ({ meta: [{ title: "Explore | IQmath Technologies" }] }),
  component: ExplorePage,
});
