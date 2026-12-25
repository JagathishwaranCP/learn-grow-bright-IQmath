import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createStaffFn, listStaffFn, setStaffStatusFn } from "@/lib/admin.functions";
import { adminRoleLabel, isAdminRole, type AdminRole, type AdminStaffRecord } from "@/lib/admin-types";

export function StaffAdmin() {
  const [staff, setStaff] = useState<AdminStaffRecord[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("content_editor");

  const reload = () => {
    void listStaffFn().then(setStaff).catch(() => setStaff([]));
  };

  useEffect(() => {
    reload();
  }, []);

  return (
    <section className="mb-8">
      <h2 className="font-semibold text-navy">Staff accounts</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Super Admin can create Content Editor and Support accounts. Passwords are stored hashed in the database.
      </p>
      <form
        className="mt-3 grid gap-2 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          void createStaffFn({ data: { name, email, password, role } }).then((result) => {
            if ("error" in result && result.error) {
              toast.error(result.error);
              return;
            }
            toast.success("Staff account created.");
            setName("");
            setEmail("");
            setPassword("");
            reload();
          });
        }}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" required />
        <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" type="email" required />
        <Input
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          type="password"
          required
        />
        <select
          className="h-11 rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
          value={role}
          onChange={(event) => {
            if (isAdminRole(event.target.value)) setRole(event.target.value);
          }}
        >
          <option value="super_admin">Super Admin</option>
          <option value="content_editor">Content Editor</option>
          <option value="support">Support</option>
        </select>
        <Button type="submit" className="sm:col-span-2">
          Create staff account
        </Button>
      </form>
      <ul className="mt-4 space-y-3">
        {staff.map((entry) => (
          <li key={entry.id} className="rounded-2xl border border-border bg-card p-4">
            <p className="font-semibold text-navy">{entry.name}</p>
            <p className="text-sm text-muted-foreground">
              {entry.email} · {adminRoleLabel(entry.role)} · {entry.status}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              onClick={() => {
                const next = entry.status === "active" ? "suspended" : "active";
                void setStaffStatusFn({ data: { id: entry.id, status: next } }).then((result) => {
                  if ("error" in result && result.error) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success(next === "suspended" ? "Staff account suspended." : "Staff account restored.");
                  reload();
                });
              }}
            >
              {entry.status === "active" ? "Suspend" : "Restore"}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
