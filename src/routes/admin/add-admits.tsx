import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdminRoute } from "@/lib/admin-guard";
import { enrollUserInCourses } from "@/lib/activity";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog } from "@/lib/catalog-store";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/admin/add-admits")({
  beforeLoad: () => requireAdminRoute("/admin/add-admits"),
  head: () => ({ meta: [{ title: "Add admits | IQmath Technologies" }] }),
  component: AddAdmitsPage,
});

function generatedPassword() {
  return `Iq${crypto.randomUUID().replaceAll("-", "").slice(0, 8)}`;
}

function parseCsv(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .flatMap((line, index) => {
      const [name, email] = line.split(",").map((part) => part.trim());
      if (index === 0 && name?.toLowerCase() === "name") return [];
      if (!email || !email.includes("@")) return [];
      return [{ name: name || email, email: email.toLowerCase() }];
    });
}

function AddAdmitsPage() {
  const { overrides } = useCatalog();
  const { listUsers, findUserByEmail, adminCreateUser } = useSession();
  const courses = managedCatalog(overrides).filter((item) => item.kind === "course");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkCourse, setBulkCourse] = useState("");
  const [issued, setIssued] = useState<{ email: string; password: string }[]>([]);

  const titles = useMemo(
    () => Object.fromEntries(courses.map((course) => [course.id, course.title])),
    [courses],
  );

  const admitOne = async (fullName: string, studentEmail: string, courseIds: string[], givenPassword: string) => {
    const existing = findUserByEmail(studentEmail);
    let usedPassword = givenPassword;
    if (!existing) {
      usedPassword = givenPassword.trim() || generatedPassword();
      const error = await adminCreateUser({
        name: fullName,
        email: studentEmail,
        password: usedPassword,
        role: "student",
        plan: "free",
        college: "",
      });
      if (error) return error;
      setIssued((current) => [...current, { email: studentEmail, password: usedPassword }]);
    }
    const user = findUserByEmail(studentEmail) ?? listUsers().find((entry) => entry.email === studentEmail);
    if (!user) return "Could not find the student after admit.";
    enrollUserInCourses(user.id, courseIds, titles);
    return null;
  };

  return (
    <AdminShell title="Add Admits">
      <form
        className="space-y-3 rounded-2xl border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (selected.length === 0) {
            toast.error("Select at least one course.");
            return;
          }
          void admitOne(name, email, selected, password).then((error) => {
            if (error) {
              toast.error(error);
              return;
            }
            toast.success("Student admitted and enrolled.");
            setName("");
            setEmail("");
            setPassword("");
          });
        }}
      >
        <h2 className="font-semibold text-navy">Single admit</h2>
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" required />
        <Input value={email} type="email" onChange={(event) => setEmail(event.target.value)} placeholder="Email" required />
        <Input
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password (optional for new students)"
        />
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-navy">Courses</legend>
          {courses.map((course) => (
            <label key={course.id} className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(course.id)}
                onChange={(event) =>
                  setSelected((current) =>
                    event.target.checked ? [...current, course.id] : current.filter((id) => id !== course.id),
                  )
                }
              />
              {course.title}
            </label>
          ))}
        </fieldset>
        <Button type="submit">Admit student</Button>
      </form>

      <form
        className="mt-4 space-y-3 rounded-2xl border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const input = event.currentTarget.elements.namedItem("csv");
          if (!(input instanceof HTMLInputElement) || !input.files?.[0] || !bulkCourse) {
            toast.error("Choose a CSV file and a course.");
            return;
          }
          const file = input.files[0];
          void file.text().then(async (text) => {
            const rows = parseCsv(text);
            if (rows.length === 0) {
              toast.error("No valid Name,Email rows found.");
              return;
            }
            for (const row of rows) {
              const error = await admitOne(row.name, row.email, [bulkCourse], "");
              if (error && !error.includes("already exists")) {
                toast.error(`${row.email}: ${error}`);
                return;
              }
              if (error) {
                const user = findUserByEmail(row.email);
                if (user) enrollUserInCourses(user.id, [bulkCourse], titles);
              }
            }
            toast.success(`Enrolled ${rows.length} students.`);
          });
        }}
      >
        <h2 className="font-semibold text-navy">Bulk admit</h2>
        <p className="text-sm text-muted-foreground">CSV columns: Name,Email</p>
        <select
          className="h-11 w-full rounded-md border border-input px-2 text-sm"
          value={bulkCourse}
          onChange={(event) => setBulkCourse(event.target.value)}
        >
          <option value="">Select a course</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        <input name="csv" type="file" accept=".csv,text/csv" className="block text-sm" />
        <Button type="submit">Upload CSV</Button>
      </form>

      {issued.length > 0 ? (
        <section className="mt-4 rounded-2xl border border-border bg-card p-4">
          <h2 className="font-semibold text-navy">Generated passwords</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Email delivery is not connected. Copy these credentials for the students.
          </p>
          <ul className="mt-2 space-y-1 text-sm">
            {issued.map((entry) => (
              <li key={`${entry.email}-${entry.password}`}>
                {entry.email} · {entry.password}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </AdminShell>
  );
}
