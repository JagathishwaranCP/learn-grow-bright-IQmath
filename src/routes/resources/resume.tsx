import { createFileRoute } from "@tanstack/react-router";

import { ResumeBuilder } from "@/components/resources/ResumeBuilder";

export const Route = createFileRoute("/resources/resume")({
  validateSearch: (search: Record<string, unknown>) => {
    const template = search["template"];
    return typeof template === "string" && template.length > 0 ? { template } : {};
  },
  head: () => ({ meta: [{ title: "Resume Builder | IQmath Technologies" }] }),
  component: ResumePage,
});

function ResumePage() {
  const { template } = Route.useSearch();
  return <ResumeBuilder initialTemplate={template ?? ""} />;
}
