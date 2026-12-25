import { createFileRoute } from "@tanstack/react-router";

import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog } from "@/lib/catalog-store";
import { lessonsForCourse } from "@/lib/course-lessons";
import { courseMeta, readLms } from "@/lib/lms-store";

export const Route = createFileRoute("/share/courses/$id")({
  head: () => ({ meta: [{ title: "Course | IQmath Technologies" }] }),
  component: ShareCoursePage,
});

function ShareCoursePage() {
  const { id } = Route.useParams();
  const { overrides, content, ready } = useCatalog();
  const item = managedCatalog(overrides).find((entry) => entry.id === id && entry.kind === "course");
  const meta = courseMeta(id);
  const published = item ? !overrides.hidden.includes(item.id) && meta.published : false;

  if (!ready) return <p className="container-page py-16 text-sm text-muted-foreground">Loading course…</p>;
  if (!item || !published) {
    return (
      <div className="container-page py-16">
        <h1 className="font-display text-2xl font-bold text-navy">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">This course is not published.</p>
      </div>
    );
  }

  const lessons = lessonsForCourse(item.slug, content.courses);
  const modules = [...new Set(lessons.map((entry) => entry.module))];
  const challenges = readLms().challenges.filter((entry) => entry.courseId === item.id);

  return (
    <div className="container-page py-8">
      <p className="text-sm font-semibold text-primary">Course</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy">{item.title}</h1>
      <p className="mt-2 text-muted-foreground">{item.description}</p>
      <p className="mt-3 text-sm font-semibold text-navy">{item.priceInr === 0 ? "Free" : `₹${item.priceInr}`}</p>
      {meta.courseType === "coding" ? (
        <p className="mt-6 text-sm text-muted-foreground">{challenges.length} coding problems · locked</p>
      ) : null}
      <ul className="mt-6 space-y-3">
        {modules.map((module) => (
          <li key={module} className="rounded-2xl border border-border bg-card p-4">
            <p className="font-semibold text-navy">{module}</p>
            <p className="text-sm text-muted-foreground">
              {lessons.filter((entry) => entry.module === module).length} lessons · locked
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
