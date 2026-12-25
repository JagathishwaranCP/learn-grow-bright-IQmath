import { Briefcase, GraduationCap, School } from "lucide-react";

import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const audiences = [
  {
    icon: School,
    title: "School students",
    text: "Build strong foundations early with guided courses and regular practice.",
  },
  {
    icon: GraduationCap,
    title: "College students",
    text: "Get placement-ready with mock tests, hiring practice and campus challenges.",
  },
  {
    icon: Briefcase,
    title: "Working professionals",
    text: "Upskill around your job with mentorships and scheduled mock interviews.",
  },
];

export function AudienceSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading eyebrow="Who it's for" title="Built for every stage of learning" />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {audiences.map((audience, index) => (
            <Reveal key={audience.title} delay={index * 0.08}>
              <article className="card-hover h-full rounded-2xl border border-border bg-card p-6 shadow-soft">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green-ink">
                  <audience.icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-bold text-navy">{audience.title}</h3>
                <p className="mt-2 text-muted-foreground">{audience.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
