import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { CodingCourseBuilder } from "@/components/admin/CodingCourseBuilder";
import { StandardCourseBuilder } from "@/components/admin/StandardCourseBuilder";
import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireAdminRoute } from "@/lib/admin-guard";
import { useAdminSession } from "@/lib/admin-session";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog, saveListing } from "@/lib/catalog-store";
import { courseMeta, saveCourseMeta } from "@/lib/lms-store";

export const Route = createFileRoute("/admin/course/$id/builder")({
  beforeLoad: () => requireAdminRoute("/admin/course"),
  head: () => ({ meta: [{ title: "Course builder | IQmath Technologies" }] }),
  component: CourseBuilderPage,
});

function CourseBuilderPage() {
  const { id } = Route.useParams();
  const { admin } = useAdminSession();
  const { overrides, saveOverrides } = useCatalog();
  const item = managedCatalog(overrides).find((entry) => entry.id === id && entry.kind === "course");
  const meta = courseMeta(id);
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(String(item?.priceInr ?? 0));
  const [editing, setEditing] = useState(false);

  if (!item) {
    return (
      <AdminShell title="Course builder">
        <p className="text-sm text-muted-foreground">Course not found.</p>
      </AdminShell>
    );
  }

  if (meta.instructorId && admin && meta.instructorId !== admin.id && admin.role !== "super_admin") {
    return (
      <AdminShell title="Course builder">
        <p className="text-sm text-muted-foreground">You can edit only courses you own.</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell title="Course builder">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="font-display text-xl font-bold text-navy">{item.title}</h2>
        <Button type="button" variant="outline" onClick={() => setEditing((value) => !value)}>
          Edit details
        </Button>
        <Button asChild variant="outline">
          <AppLink href={`/admin/course/${item.id}/preview`}>Preview</AppLink>
        </Button>
        <Button
          type="button"
          onClick={() => {
            saveCourseMeta({ ...meta, courseId: item.id, published: true });
            saveOverrides({
              ...overrides,
              hidden: overrides.hidden.filter((entry) => entry !== item.id),
            });
            toast.success("Course published.");
          }}
        >
          Publish
        </Button>
      </div>
      {editing ? (
        <form
          className="mb-4 space-y-2 rounded-2xl border border-border bg-card p-4"
          onSubmit={(event) => {
            event.preventDefault();
            saveOverrides(
              saveListing(overrides, {
                ...item,
                title: title.trim() || item.title,
                description: description.trim() || item.description,
                priceInr: Number(price) || 0,
              }),
            );
            toast.success("Course details saved.");
            setEditing(false);
          }}
        >
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
          <Textarea value={description} onChange={(event) => setDescription(event.target.value)} />
          <Input type="number" min="0" value={price} onChange={(event) => setPrice(event.target.value)} />
          <Button type="submit">Save details</Button>
        </form>
      ) : null}
      {meta.courseType === "coding" ? (
        <CodingCourseBuilder courseId={item.id} />
      ) : (
        <StandardCourseBuilder slug={item.slug} />
      )}
    </AdminShell>
  );
}
