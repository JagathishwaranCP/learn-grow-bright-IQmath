import { SectionHeading } from "@/components/common/SectionHeading";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { platformFacts } from "@/lib/site-data";

const steps = [
  { title: "Learn", text: "Pick a course or a mentor and build the basics." },
  { title: "Practice", text: "Drill skills and sit mock tests until it sticks." },
  { title: "Compete", text: "Test yourself in competitions and hackathons." },
  { title: "Get hired", text: "Polish your resume and rehearse with mock interviews." },
];

export function JourneySection() {
  return (
    <section className="bg-navy py-20 text-navy-foreground sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            onNavy
            eyebrow="How it works"
            title="A clear route from learning to hiring"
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
              </li>
            </Reveal>
          ))}
        </ol>
        <Reveal>
          <dl className="mt-14 grid gap-8 border-t border-navy-foreground/10 pt-10 text-center sm:grid-cols-3">
            {platformFacts.map((fact) => (
              <div key={fact.label}>
                <dd className="font-display text-5xl font-extrabold text-brand-green">
                  <Counter value={fact.value} />
                </dd>
                <dt className="mt-2 text-sm text-navy-muted">{fact.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
