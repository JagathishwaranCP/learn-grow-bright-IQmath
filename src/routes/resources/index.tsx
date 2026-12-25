import { createFileRoute } from "@tanstack/react-router";

import { SectionHub } from "@/components/app/SectionHub";

export const Route = createFileRoute("/resources/")({
  head: () => ({ meta: [{ title: "Resources | IQmath Technologies" }] }),
  component: () => <SectionHub areaId="resources" />,
});
