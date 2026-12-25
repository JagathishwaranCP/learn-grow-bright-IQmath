import { createFileRoute } from "@tanstack/react-router";

import { ContactForm } from "@/components/common/ContactForm";
import { AppLink } from "@/components/common/AppLink";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact | IQmath Technologies" }] }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem] lg:py-12">
      <ContactForm intro="Send a note about courses, mentoring, hosting or a free demo." />
      <aside className="h-fit rounded-3xl border border-border bg-card p-4 sm:p-6">
        <h2 className="font-bold text-navy">Before you write</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Account, enrollment and practice questions are also covered in Help Center and FAQs.
        </p>
        <div className="mt-4 flex flex-col gap-2 text-sm font-semibold text-primary">
          <AppLink href="/help" className="inline-flex min-h-11 items-center">
            Help Center
          </AppLink>
          <AppLink href="/faqs" className="inline-flex min-h-11 items-center">
            FAQs
          </AppLink>
        </div>
      </aside>
    </div>
  );
}
