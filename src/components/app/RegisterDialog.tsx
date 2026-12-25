import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useActivity } from "@/lib/activity";
import type { CatalogItem } from "@/lib/catalog";
import { addInboxItem } from "@/lib/inbox";
import type { UserProfile } from "@/lib/session";

export function RegisterDialog({
  item,
  user,
  open,
  onOpenChange,
}: {
  item: CatalogItem;
  user: UserProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const activity = useActivity();
  const [phone, setPhone] = useState("");
  const [college, setCollege] = useState(user.college);
  const [year, setYear] = useState("");
  const [team, setTeam] = useState("");
  const [note, setNote] = useState("");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100vw-1.5rem)] overflow-y-auto sm:w-full">
        <DialogHeader>
          <DialogTitle>Register for {item.title}</DialogTitle>
          <DialogDescription>
            Your profile is filled in. Confirm the details, then submit this sample registration.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            activity.register(item.id, item.title);
            addInboxItem({
              kind: "registration",
              name: user.name,
              email: user.email,
              title: item.title,
              body: [college, year, team, phone, note].filter(Boolean).join(" · "),
            });
            toast.success("Registration saved.");
            onOpenChange(false);
          }}
        >
          <label className="block text-sm">
            Name
            <Input className="mt-1" value={user.name} readOnly />
          </label>
          <label className="block text-sm">
            Email
            <Input className="mt-1" value={user.email} readOnly />
          </label>
          <label className="block text-sm">
            College or company
            <Input className="mt-1" value={college} onChange={(event) => setCollege(event.target.value)} required />
          </label>
          <label className="block text-sm">
            Year or role
            <Input className="mt-1" value={year} onChange={(event) => setYear(event.target.value)} />
          </label>
          {item.teamSize ? (
            <label className="block text-sm">
              Team name
              <Input className="mt-1" value={team} onChange={(event) => setTeam(event.target.value)} />
            </label>
          ) : null}
          <label className="block text-sm">
            Phone
            <Input className="mt-1" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <label className="block text-sm">
            Note
            <Textarea className="mt-1" value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <Button type="submit" className="w-full rounded-full">
            Submit registration
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
