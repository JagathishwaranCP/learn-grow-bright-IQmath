import { createFileRoute } from "@tanstack/react-router";

import { DemoContactSection } from "@/components/home/DemoContactSection";
import { AccountBanner, FeaturedHome } from "@/components/home/HomeSections";
import { Hero } from "@/components/home/Hero";
import { HomeTrust } from "@/components/home/HomeTrust";
import { PricingSection } from "@/components/home/PricingSection";

const title = "IQmath Technologies | Learn, practise, compete, get hired";
const description =
  "Courses, mentors, mock tests, competitions and career resources for school students, college students and working professionals.";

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
      <FeaturedHome />
      <HomeTrust />
      <PricingSection />
      <DemoContactSection />
      <AccountBanner />
    </>
  );
}
