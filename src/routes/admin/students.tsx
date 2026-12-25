import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdminRoute } from "@/lib/admin-guard";
import { readStoredActivity } from "@/lib/activity";
import { removeUserLmsRecords } from "@/lib/course-access";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog } from "@/lib/catalog-store";
import { useSession, type UserProfile } from "@/lib/session";

export const Route = createFileRoute("/admin/students")({
  beforeLoad: () => requireAdminRoute("/admin/students"),
  head: () => ({ meta: [{ title: "Students | IQmath Technologies" }] }),
  component: StudentsPage,
});

function StudentsPage() {
  const { listUsers, adminDeleteUser, adminResetPassword } = useSession();
  const { overrides } = useCatalog();
  const courses = managedCatalog(overrides).filter((item) => item.kind === "course");
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [resetId, setResetId] = useState<string | null>(null);
  const [password, setPassword] = useState("");

  useEffect(() => {
    setUsers(listUsers().filter((entry) => entry.role === "student"));
  }, [listUsers]);

  return (
    <AdminShell title="Students">
      <ul className="space-y-3">
        {users.map((student) => {
          const enrolled = readStoredActivity(student.id).enrolled;
          const titles = courses.filter((course) => enrolled.includes(course.id)).map((course) => course.title);
          return (
            <li key={student.id} className="rounded-2xl border border-border bg-card p-4">
              <p className="font-semibold text-navy">{student.name}</p>
              <p className="text-sm text-muted-foreground">{student.email}</p>
              <p className="mt-1 text-sm">{titles.length > 0 ? titles.join(", ") : "No courses yet"}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" variant="outline" onClick={() => setResetId(student.id)}>
                  Reset password
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const error = adminDeleteUser(student.id);
                    if (error) {
                      toast.error(error);
                      return;
                    }
                    removeUserLmsRecords(student.id);
                    localStorage.removeItem(`iqmath.activity.${student.id}`);
                    setUsers(listUsers().filter((entry) => entry.role === "student"));
                    toast.success("Student deleted.");
                  }}
                >
                  Delete
                </Button>
              </div>
              {resetId === student.id ? (
                <form
                  className="mt-3 flex flex-wrap gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void adminResetPassword(student.id, password).then((error) => {
                      if (error) {
                        toast.error(error);
                        return;
                      }
                      toast.success("Password updated.");
                      setResetId(null);
                      setPassword("");
                    });
                  }}
                >
                  <Input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="New password"
                    required
                  />
                  <Button type="submit">Save password</Button>
                </form>
              ) : null}
            </li>
          );
        })}
      </ul>
    </AdminShell>
  );
}
