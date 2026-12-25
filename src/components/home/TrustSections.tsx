import {
  BarChart3,
  Handshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UserRound,
} from "lucide-react";

import { Placeholder } from "@/components/common/Placeholder";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";

const instructorSlots = ["Instructor 1", "Instructor 2", "Instructor 3"];
const reviewSlots = ["Student review 1", "Student review 2", "Student review 3"];
const partnerSlots = ["Partner 1", "Partner 2", "Partner 3", "Partner 4"];

export function InstructorsSection() {
  return (
    <section id="instructors" className="py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Instructors"
            title="Meet the people who teach you"
            description="Real names, photos and experience will appear here."
          />
        </Reveal>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {instructorSlots.map((slot, index) => (
            <Reveal key={slot} delay={index * 0.08}>
              <Placeholder
                icon={UserRound}
                title={slot}
                note="Add photo, name, subject and qualifications."
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ProofSection() {
  return (
    <section className="bg-secondary/60 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Reviews and results"
            title="Proof, once we have it to share"
            description="We only show real feedback and verified outcomes, so these spaces stay empty for now."
          />
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {reviewSlots.map((slot, index) => (
            <Reveal key={slot} delay={index * 0.08}>
              <Placeholder icon={Star} title={slot} note="Add a real student's words and name." />
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-6">
          <Placeholder
            icon={BarChart3}
            title="Results"
            note="Add verified numbers such as learners taught, tests taken or placements."
          />
        </Reveal>
        <div className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {partnerSlots.map((slot, index) => (
            <Reveal key={slot} delay={index * 0.05}>
              <Placeholder icon={Handshake} title={slot} note="Add partner logo." />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const contactSlots = [
  { icon: Mail, label: "Email" },
  { icon: Phone, label: "Phone" },
  { icon: MapPin, label: "Address" },
];

export function PolicyContactSection() {
  return (
    <section id="trust" className="py-20 sm:py-24">
      <div className="container-page grid gap-6 lg:grid-cols-2">
        <Reveal>
          <article className="h-full rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-green-soft text-brand-green-ink">
              <ShieldCheck className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-navy">Refund policy</h2>
            <p className="mt-3 text-muted-foreground">
              Paid items will come with a written refund policy you can read before you pay.
            </p>
            <p className="mt-4 rounded-xl border-2 border-dashed border-border p-4 text-sm text-muted-foreground">
              <strong className="font-semibold text-navy">Placeholder:</strong> add the refund
              window and conditions.
            </p>
          </article>
        </Reveal>
        <Reveal delay={0.08}>
          <article className="h-full rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Mail className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-navy">Contact us</h2>
            <p className="mt-3 text-muted-foreground">
              Questions before you join? Reach us directly.
            </p>
            <ul className="mt-4 space-y-3">
              {contactSlots.map((slot) => (
                <li
                  key={slot.label}
                  className="flex items-center gap-3 rounded-xl border-2 border-dashed border-border p-3 text-sm text-muted-foreground"
                >
                  <slot.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-navy">{slot.label}:</strong> placeholder,
                    to be added
                  </span>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
