import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCatalog } from "@/lib/catalog-context";
import { addInboxItem } from "@/lib/inbox";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/support")({
  head: () => ({ meta: [{ title: "Support | IQmath Technologies" }] }),
  component: SupportPage,
});

function SupportPage() {
  const { user } = useSession();
  const { features } = useCatalog();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [topic, setTopic] = useState("Account");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
  }, [user]);

  if (!features.support) {
    return <p className="container-page py-16 text-sm text-muted-foreground">Support is turned off by an admin.</p>;
  }

  return (
    <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_20rem] lg:py-12">
      <form
        className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          addInboxItem({
            kind: "support",
            name,
            email,
            title: topic,
            body: message,
          });
          setMessage("");
          toast.success("Support request saved. An admin can review it in the console.");
        }}
      >
        <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">Support</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Ask about enrollment, practice limits, payments or hosting. Requests stay in this demo inbox.
        </p>
        <label className="mt-4 block text-sm">
          Name
          <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="mt-4 block text-sm">
          Email
          <Input
            className="mt-1"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="mt-4 block text-sm">
          Topic
          <select
            className="mt-1 h-11 w-full rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          >
            <option>Account</option>
            <option>Courses</option>
            <option>Practice</option>
            <option>Competitions</option>
            <option>Billing</option>
          </select>
        </label>
        <label className="mt-4 block text-sm">
          Message
          <Textarea className="mt-1" value={message} onChange={(event) => setMessage(event.target.value)} required />
        </label>
        <Button type="submit" className="mt-5 rounded-full">
          Send support request
        </Button>
      </form>
      <aside className="h-fit rounded-3xl border border-border bg-card p-4 sm:p-6">
        <h2 className="font-bold text-navy">Need a faster answer?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Help Center and FAQs cover guest browsing and sign-in.
        </p>
        <div className="mt-4 flex flex-col gap-2 text-sm font-semibold text-primary">
          <AppLink href="/help" className="inline-flex min-h-11 items-center">
            Help Center
          </AppLink>
          <AppLink href="/faqs" className="inline-flex min-h-11 items-center">
            FAQs
          </AppLink>
          <AppLink href="/contact" className="inline-flex min-h-11 items-center">
            Contact
          </AppLink>
        </div>
      </aside>
    </div>
  );
}
