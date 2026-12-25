import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { addInboxItem } from "@/lib/inbox";

export function ContactForm({
  title = "Contact",
  intro = "Send a note about courses, mentoring, hosting or a free demo.",
}: {
  title?: string;
  intro?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form
      className="rounded-3xl border border-border bg-card p-4 shadow-soft sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        addInboxItem({
          kind: "contact",
          name,
          email,
          title: "Contact form",
          body: message,
        });
        setName("");
        setEmail("");
        setMessage("");
        toast.success("Message sent. The IQmath team will review it.");
      }}
    >
      <h2 className="font-display text-2xl font-bold text-navy">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{intro}</p>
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
        Message
        <Textarea className="mt-1" value={message} onChange={(event) => setMessage(event.target.value)} required />
      </label>
      <Button type="submit" className="mt-5 rounded-full">
        Send message
      </Button>
    </form>
  );
}
