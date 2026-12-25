import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireAdminRoute } from "@/lib/admin-guard";
import { notifyUsers } from "@/lib/activity";
import { useAdminSession } from "@/lib/admin-session";
import { useSession } from "@/lib/session";
import { useCatalog } from "@/lib/catalog-context";
import { buildCatalogItem, managedCatalog, saveListing, uniqueSlug } from "@/lib/catalog-store";
import { certCodeFromTitle, isCodingLanguage, isCourseKind, saveCourseMeta, type CodingLanguage, type CourseKind } from "@/lib/lms-store";
import { usePushPath } from "@/lib/nav";

export const Route = createFileRoute("/admin/create-course")({
  beforeLoad: () => requireAdminRoute("/admin/create-course"),
  head: () => ({ meta: [{ title: "Create course | IQmath Technologies" }] }),
  component: CreateCoursePage,
});

function CreateCoursePage() {
  const { admin } = useAdminSession();
  const { listUsers } = useSession();
  const { overrides, saveOverrides, contentOverrides, saveContent } = useCatalog();
  const pushPath = usePushPath();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [imageUrl, setImageUrl] = useState("");
  const [duration, setDuration] = useState("");
  const [courseType, setCourseType] = useState<CourseKind>("standard");
  const [language, setLanguage] = useState<CodingLanguage>("python");

  return (
    <AdminShell title="Create Course">
      <form
        className="space-y-3 rounded-2xl border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim() || !description.trim()) {
            toast.error("Title and description are required.");
            return;
          }
          const priceInr = Number(price) || 0;
          const fullDescription = duration.trim()
            ? `${description.trim()}\n\n[Duration: ${duration.trim()}]`
            : description.trim();
          const created = buildCatalogItem({
            id: crypto.randomUUID(),
            title: title.trim(),
            slug: uniqueSlug(title, managedCatalog(overrides)),
            kind: "course",
            summary: description.trim(),
            description: fullDescription,
            category: courseType === "coding" ? "Coding" : "Course",
            status: "recorded",
            priceInr,
            featured: false,
            language: courseType === "coding" ? language : "English",
            duration: duration.trim() || "Self paced",
            banner: imageUrl.trim() || "from-primary to-navy",
          });
          const next = saveListing(overrides, created);
          saveOverrides({ ...next, hidden: [...next.hidden.filter((id) => id !== created.id), created.id] });
          if (courseType === "standard") {
            saveContent({
              ...contentOverrides,
              courses: { ...contentOverrides.courses, [created.slug]: [] },
            });
          }
          saveCourseMeta({
            courseId: created.id,
            courseType,
            language: courseType === "coding" ? language : null,
            published: false,
            instructorId: admin?.id ?? "",
            certPrefix: "IQ",
            certCode: certCodeFromTitle(created.title),
          });
          notifyUsers(
            listUsers().filter((user) => user.role === "student").map((user) => user.id),
            `New course '${created.title}' is now available.`,
          );
          toast.success(`New course '${created.title}' is now available.`);
          pushPath(`/admin/course/${created.id}/builder`);
        }}
      >
        <label className="block text-sm">
          Title
          <Input className="mt-1" value={title} onChange={(event) => setTitle(event.target.value)} required />
        </label>
        <label className="block text-sm">
          Description
          <Textarea className="mt-1" value={description} onChange={(event) => setDescription(event.target.value)} required />
        </label>
        <label className="block text-sm">
          Price
          <Input className="mt-1" type="number" min="0" value={price} onChange={(event) => setPrice(event.target.value)} />
        </label>
        <label className="block text-sm">
          Image URL
          <Input className="mt-1" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} />
        </label>
        <label className="block text-sm">
          Duration
          <Input className="mt-1" value={duration} onChange={(event) => setDuration(event.target.value)} />
        </label>
        <label className="block text-sm">
          Course type
          <select
            className="mt-1 h-11 w-full rounded-md border border-input px-2 text-sm"
            value={courseType}
            onChange={(event) => {
              if (isCourseKind(event.target.value)) setCourseType(event.target.value);
            }}
          >
            <option value="standard">Standard</option>
            <option value="coding">Coding</option>
          </select>
        </label>
        {courseType === "coding" ? (
          <label className="block text-sm">
            Language
            <select
              className="mt-1 h-11 w-full rounded-md border border-input px-2 text-sm"
              value={language}
              onChange={(event) => {
                if (isCodingLanguage(event.target.value)) setLanguage(event.target.value);
              }}
            >
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="javascript">JavaScript</option>
            </select>
          </label>
        ) : null}
        <Button type="submit">Create course</Button>
      </form>
    </AdminShell>
  );
}
