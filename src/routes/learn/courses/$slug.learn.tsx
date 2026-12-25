import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { RequireAuth } from "@/components/app/RequireAuth";
import { AppLink } from "@/components/common/AppLink";
import { CodingCoursePlayer } from "@/components/coding/CodingCoursePlayer";
import { CoursePlayer } from "@/components/learn/CoursePlayer";
import { useActivity } from "@/lib/activity";
import { useAdminSession } from "@/lib/admin-session";
import { useCatalog } from "@/lib/catalog-context";
import { managedCatalog } from "@/lib/catalog-store";
import { courseAccess, isCoursePublished } from "@/lib/course-access";
import { courseMeta } from "@/lib/lms-store";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/learn/courses/$slug/learn")({
  head: () => ({ meta: [{ title: "Course player | IQmath Technologies" }] }),
  component: CourseLearn,
});

function CourseLearn() {
  const { slug } = Route.useParams();
  const { overrides, ready } = useCatalog();
  const activity = useActivity();
  const { user } = useSession();
  const { admin, ready: adminReady } = useAdminSession();
  const [nowMs, setNowMs] = useState<number | null>(null);
  const item = managedCatalog(overrides).find((entry) => entry.kind === "course" && entry.slug === slug);
  const meta = item ? courseMeta(item.id) : null;

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  const access =
    item && nowMs !== null
      ? courseAccess({
          courseId: item.id,
          published: isCoursePublished(item.id, overrides.hidden),
          instructor: Boolean(admin),
          userId: user?.id ?? null,
          enrolledIds: activity.state.enrolled,
          nowMs,
        })
      : null;

  const body =
    !ready || !activity.ready || !adminReady || nowMs === null ? (
      <p className="container-page py-16 text-sm text-muted-foreground">Loading course…</p>
    ) : !item || !meta ? (
      <p className="container-page py-16">Course not found.</p>
    ) : access?.reason === "trial_expired" ? (
      <div className="container-page py-16">
        <h1 className="font-display text-2xl font-bold text-navy">Trial Expired</h1>
        <p className="mt-2 text-sm text-muted-foreground">Enroll or upgrade to keep watching this course.</p>
      </div>
    ) : !access?.canPlay ? (
      <div className="container-page py-16">
        <h1 className="font-display text-2xl font-bold text-navy">{item.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enroll in this course to open the player. Lesson links stay hidden until enrollment.
        </p>
        <AppLink
          href={`/dashboard/catalog/learn/courses/${item.slug}`}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Open course to enroll
        </AppLink>
      </div>
    ) : meta.courseType === "coding" ? (
      <CodingCoursePlayer
        courseId={item.id}
        slug={item.slug}
        title={item.title}
        language={meta.language ?? "python"}
      />
    ) : (
      <CoursePlayer courseId={item.id} slug={item.slug} title={item.title} />
    );

  if (admin) return body;
  return <RequireAuth>{body}</RequireAuth>;
}
