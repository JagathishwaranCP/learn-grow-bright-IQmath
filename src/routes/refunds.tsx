import { createFileRoute } from "@tanstack/react-router";

import { LiveContentPage } from "@/components/common/LiveContentPage";

export const Route = createFileRoute("/refunds")({
  head: () => ({ meta: [{ title: "Refunds | IQmath Technologies" }] }),
  component: RefundsPage,
});

function RefundsPage() {
  return <LiveContentPage id="refunds" />;
}
