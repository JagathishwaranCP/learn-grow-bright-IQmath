import { createFileRoute } from "@tanstack/react-router";

import { LiveContentPage } from "@/components/common/LiveContentPage";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About | IQmath Technologies" }] }),
  component: AboutPage,
});

function AboutPage() {
  return <LiveContentPage id="about" />;
}
