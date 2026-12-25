import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { requireAdminRoute } from "@/lib/admin-guard";
import { readExtras, writeExtras, type AssignmentSubmission } from "@/lib/lms-extras";

export const Route = createFileRoute("/admin/assignments")({
  beforeLoad: () => requireAdminRoute("/admin/assignments"),
  head: () => ({ meta: [{ title: "Assignment verification | IQmath Technologies" }] }),
  component: AssignmentsPage,
});

function AssignmentsPage() {
  const [rows, setRows] = useState<AssignmentSubmission[]>([]);

  useEffect(() => {
    setRows(readExtras().submissions);
  }, []);

  const setStatus = (id: string, status: AssignmentSubmission["status"]) => {
    const extras = readExtras();
    const submissions = extras.submissions.map((entry) => (entry.id === id ? { ...entry, status } : entry));
    writeExtras({ ...extras, submissions });
    setRows(submissions);
    toast.success(status === "verified" ? "Assignment verified." : "Assignment rejected.");
  };

  return (
    <AdminShell title="Verification">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">No assignment submissions yet.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={row.id} className="rounded-2xl border border-border bg-card p-4">
              <p className="font-semibold text-navy">{row.lessonTitle}</p>
              <p className="text-sm text-muted-foreground">
                {row.studentName} · {row.fileName || "No file"} · {row.status}
              </p>
              {row.link ? (
                <a href={row.link} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary">
                  Open link
                </a>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" onClick={() => setStatus(row.id, "verified")}>
                  Verify
                </Button>
                <Button type="button" variant="outline" onClick={() => setStatus(row.id, "rejected")}>
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
