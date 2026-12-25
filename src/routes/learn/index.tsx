import { createFileRoute } from "@tanstack/react-router";

import { SectionHub } from "@/components/app/SectionHub";

export const Route = createFileRoute("/learn/")({
  head: () => ({ meta: [{ title: "Learn | IQmath Technologies" }] }),
  component: () => <SectionHub areaId="learn" />,
});
