import { createFileRoute } from "@tanstack/react-router";

import { LiveContentPage } from "@/components/common/LiveContentPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy | IQmath Technologies" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <LiveContentPage id="privacy" />;
}
