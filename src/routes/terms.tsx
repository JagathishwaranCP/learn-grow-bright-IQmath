import { createFileRoute } from "@tanstack/react-router";

import { LiveContentPage } from "@/components/common/LiveContentPage";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms | IQmath Technologies" }] }),
  component: TermsPage,
});

function TermsPage() {
  return <LiveContentPage id="terms" />;
}
