import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog } from "@/lib/catalog-store";
import { readExtras, writeExtras, type CourseAssessment, type IssuedCertificate } from "@/lib/lms-extras";
import { courseMeta, saveCourseMeta } from "@/lib/lms-store";

export const Route = createFileRoute("/admin/certificates")({
  beforeLoad: () => requireAdminRoute("/admin/certificates"),
  head: () => ({ meta: [{ title: "Certificates | IQmath Technologies" }] }),
  component: CertificatesPage,
});

function CertificatesPage() {
  const { overrides } = useCatalog();
  const courses = managedCatalog(overrides).filter((item) => item.kind === "course");
  const [certs, setCerts] = useState<IssuedCertificate[]>([]);
  const [assessments, setAssessments] = useState<CourseAssessment[]>([]);
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const meta = courseId ? courseMeta(courseId) : null;
  const [prefix, setPrefix] = useState(meta?.certPrefix ?? "IQ");
  const [code, setCode] = useState(meta?.certCode ?? "CRS");

  useEffect(() => {
    const extras = readExtras();
    setCerts(extras.certificates);
    setAssessments(extras.assessments);
  }, []);

  return (
    <AdminShell title="Certificates">
      <form
        className="space-y-3 rounded-2xl border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!courseId) return;
          const current = courseMeta(courseId);
          saveCourseMeta({
            ...current,
            certPrefix: prefix.trim() || "IQ",
            certCode: (code.trim() || "CRS").toUpperCase(),
          });
          toast.success("Certificate ID format saved.");
        }}
      >
        <h2 className="font-semibold text-navy">Certificate ID format</h2>
        <select
          className="h-11 w-full rounded-md border border-input px-2 text-sm"
          value={courseId}
          onChange={(event) => {
            setCourseId(event.target.value);
            const next = courseMeta(event.target.value);
            setPrefix(next.certPrefix);
            setCode(next.certCode);
          }}
        >
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.title}
            </option>
          ))}
        </select>
        <Input value={prefix} onChange={(event) => setPrefix(event.target.value)} placeholder="Prefix" />
        <Input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Code" />
        <p className="text-sm text-muted-foreground">
          Example: {prefix || "IQ"}-{(code || "CRS").toUpperCase()}-001
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save format</Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const extras = readExtras();
              writeExtras({ ...extras, seq: { ...extras.seq, [courseId]: 0 } });
              toast.success("Certificate sequence reset.");
            }}
          >
            Reset start
          </Button>
        </div>
      </form>
      <ul className="mt-4 space-y-2">
        {certs.length === 0 ? <p className="text-sm text-muted-foreground">No certificates issued yet.</p> : null}
        {certs.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-border p-3 text-sm">
            {entry.certId} · {entry.courseTitle} · {entry.at.slice(0, 10)}
          </li>
        ))}
      </ul>
      <h2 className="mt-6 font-semibold text-navy">Assessments</h2>
      <ul className="mt-2 space-y-2">
        {assessments.length === 0 ? <p className="text-sm text-muted-foreground">No assessments submitted yet.</p> : null}
        {assessments.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-border p-3 text-sm">
            {entry.fileName || "No file"} · {entry.link || "No link"} · {entry.at.slice(0, 10)}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
