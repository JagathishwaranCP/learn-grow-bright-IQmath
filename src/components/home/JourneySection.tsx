import { AppLink } from "@/components/common/AppLink";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const steps = [
  { title: "Learn", text: "Pick a course or a mentor and build the basics.", href: "/learn" },
  { title: "Practice", text: "Drill skills and sit mock tests until it sticks.", href: "/practice" },
  { title: "Compete", text: "Test yourself in competitions and hackathons.", href: "/compete" },
  {
    title: "Resume and mock interview",
    text: "Polish your resume and rehearse with a scheduled interview.",
    href: "/resources/resume",
  },
];

export function JourneySection() {
  return (
    <section className="bg-navy py-16 text-navy-foreground sm:py-20">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            onNavy
            eyebrow="How it works"
            title="Learn → Practice → Compete → Resume and mock interview"
            description="Follow the steps in order, or jump straight to the part you need."
          />
        </Reveal>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.08}>
              <li className="h-full list-none rounded-2xl border border-navy-foreground/10 bg-navy-foreground/5 p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-green font-display text-base font-bold text-navy">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold">{step.title}</h3>
                <p className="mt-2 text-sm text-navy-muted">{step.text}</p>
                <AppLink href={step.href} className="mt-4 inline-block text-sm font-semibold text-brand-green">
                  Open
                </AppLink>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
