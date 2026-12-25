import { createFileRoute } from "@tanstack/react-router";

import { SectionHub } from "@/components/app/SectionHub";

export const Route = createFileRoute("/practice/")({
  head: () => ({ meta: [{ title: "Practice | IQmath Technologies" }] }),
  component: () => <SectionHub areaId="practice" />,
});
