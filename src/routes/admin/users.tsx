import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { StaffAdmin } from "@/components/admin/StaffAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useAdminSession } from "@/lib/admin-session";
import { isPlanId, planLabel } from "@/lib/plans";
import { useSession, type PlanId, type UserProfile, type UserRole } from "@/lib/session";

export const Route = createFileRoute("/admin/users")({
  beforeLoad: () => requireAdminRoute("/admin/users"),
  head: () => ({ meta: [{ title: "Admin users | IQmath Technologies" }] }),
  component: AdminUsers,
});

function isRole(value: string): value is UserRole {
  return value === "student" || value === "mentor" || value === "organizer" || value === "admin";
}

function isPlan(value: string): value is PlanId {
  return isPlanId(value);
}

function AdminUsers() {
  const { admin } = useAdminSession();
  const canWrite = admin?.role === "super_admin";
  const { listUsers, adminUpdateUser, adminDeleteUser, adminCreateUser } = useSession();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [plan, setPlan] = useState<PlanId>("free");

  useEffect(() => {
    setUsers(listUsers());
  }, [listUsers]);

  const visible = users.filter((entry) => {
    const q = query.trim().toLowerCase();
    return !q || [entry.name, entry.email, entry.role, entry.plan].join(" ").toLowerCase().includes(q);
  });

  return (
    <AdminShell title="Users">
      {canWrite ? <StaffAdmin /> : null}
      <h2 className="font-semibold text-navy">Learner accounts</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Learner accounts still live in this browser demo store until a later phase moves them to the database.
        {canWrite ? "" : " Support can view these records and cannot change them."}
      </p>
      {canWrite ? (
        <form
          className="mt-3 grid gap-2 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            void adminCreateUser({ name, email, password, role, plan, college }).then((message) => {
              if (message) {
                toast.error(message);
                return;
              }
              toast.success("User created.");
              setName("");
              setEmail("");
              setPassword("");
              setCollege("");
              setUsers(listUsers());
            });
          }}
        >
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" required />
          <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email" type="email" required />
          <Input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" type="password" required />
          <Input value={college} onChange={(event) => setCollege(event.target.value)} placeholder="College" />
          <select
            className="h-11 rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
            value={role}
            onChange={(event) => {
              if (isRole(event.target.value)) setRole(event.target.value);
            }}
          >
            <option value="student">student</option>
            <option value="mentor">mentor</option>
            <option value="organizer">organizer</option>
          </select>
          <select
            className="h-11 rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
            value={plan}
            onChange={(event) => {
              if (isPlan(event.target.value)) setPlan(event.target.value);
            }}
          >
            <option value="free">Base</option>
            <option value="pro">Pro</option>
            <option value="pro-plus">Premium</option>
          </select>
          <Button type="submit" className="sm:col-span-2">
            Create user
          </Button>
        </form>
      ) : null}
      <Input className="mt-4" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users" />
      <ul className="mt-4 space-y-3">
        {visible.map((entry) => (
          <li key={entry.id} className="rounded-2xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">
              {entry.email} · /u/{entry.handle}
            </p>
            {canWrite ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Input
                  defaultValue={entry.name}
                  onBlur={(event) => {
                    const message = adminUpdateUser(entry.id, {
                      name: event.target.value,
                      role: entry.role,
                      plan: entry.plan,
                      college: entry.college,
                    });
                    if (message) toast.error(message);
                    else setUsers(listUsers());
                  }}
                />
                <Input
                  defaultValue={entry.college}
                  placeholder="College"
                  onBlur={(event) => {
                    const message = adminUpdateUser(entry.id, {
                      name: entry.name,
                      role: entry.role,
                      plan: entry.plan,
                      college: event.target.value,
                    });
                    if (message) toast.error(message);
                    else setUsers(listUsers());
                  }}
                />
                <select
                  className="h-11 rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
                  value={entry.role}
                  onChange={(event) => {
                    if (!isRole(event.target.value)) return;
                    const message = adminUpdateUser(entry.id, {
                      name: entry.name,
                      role: event.target.value,
                      plan: entry.plan,
                      college: entry.college,
                    });
                    if (message) toast.error(message);
                    else setUsers(listUsers());
                  }}
                >
                  <option value="student">student</option>
                  <option value="mentor">mentor</option>
                  <option value="organizer">organizer</option>
                </select>
                <select
                  className="h-11 rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
                  value={entry.plan}
                  onChange={(event) => {
                    if (!isPlan(event.target.value)) return;
                    const message = adminUpdateUser(entry.id, {
                      name: entry.name,
                      role: entry.role,
                      plan: event.target.value,
                      college: entry.college,
                    });
                    if (message) toast.error(message);
                    else setUsers(listUsers());
                  }}
                >
                  <option value="free">Base</option>
                  <option value="pro">Pro</option>
                  <option value="pro-plus">Premium</option>
                </select>
              </div>
            ) : (
              <p className="mt-2 text-sm">
                {entry.name} · {entry.role} · {planLabel(entry.plan)} · {entry.college || "No college"}
              </p>
            )}
            {canWrite ? (
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={() => {
                  const message = adminDeleteUser(entry.id);
                  if (message) toast.error(message);
                  else {
                    toast.success("User removed.");
                    setUsers(listUsers());
                  }
                }}
              >
                Delete user
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
