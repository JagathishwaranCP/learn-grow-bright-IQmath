import { createFileRoute } from "@tanstack/react-router";

import { SectionHub } from "@/components/app/SectionHub";

export const Route = createFileRoute("/compete/")({
  head: () => ({ meta: [{ title: "Compete | IQmath Technologies" }] }),
  component: () => <SectionHub areaId="compete" />,
});
