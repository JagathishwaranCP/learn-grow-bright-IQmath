import { createFileRoute } from "@tanstack/react-router";

import { AreasSection } from "@/components/home/AreasSection";
import { AudienceSection } from "@/components/home/AudienceSection";
import { CtaSection } from "@/components/home/CtaSection";
import { Hero } from "@/components/home/Hero";
import { JourneySection } from "@/components/home/JourneySection";
import { PricingSection } from "@/components/home/PricingSection";
import {
  InstructorsSection,
  PolicyContactSection,
  ProofSection,
} from "@/components/home/TrustSections";

const title = "IQmath Technologies | Learn, practise, compete, get hired";
const description =
  "Courses, 1:1 mentors, mock tests, mock interviews, competitions and career resources for school students, college students and working professionals.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <AreasSection />
      <JourneySection />
      <AudienceSection />
      <PricingSection />
      <InstructorsSection />
      <ProofSection />
      <PolicyContactSection />
      <CtaSection />
    </>
  );
}
