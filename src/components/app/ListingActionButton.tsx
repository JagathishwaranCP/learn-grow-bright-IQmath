import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useActivity } from "@/lib/activity";
import { appItemHref } from "@/lib/app-path";
import { loginPath } from "@/lib/auth-path";
import type { CatalogItem } from "@/lib/catalog";
import { useCatalog } from "@/lib/catalog-context";
import { isEnrollKind, isRegisterKind, listingActionLabel } from "@/lib/listing-action";
import { playPath } from "@/lib/mcq-data";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export function ListingActionButton({ item }: { item: CatalogItem }) {
  const { user } = useSession();
  const activity = useActivity();
  const { features } = useCatalog();
  const pushPath = usePushPath();
  const enrolled = activity.state.enrolled.includes(item.id);
  const registered = activity.state.registrations.includes(item.id);
  const label = listingActionLabel(item, {
    signedIn: Boolean(user),
    enrolled,
    registered,
  });
  const detailHref = appItemHref(item);

  const continueAfterEnroll = () => {
    if (item.kind === "course") {
      pushPath(`/learn/courses/${item.slug}/learn`);
      return;
    }
    if (item.kind === "skill-topic") {
      pushPath(playPath("skill", item.slug));
      return;
    }
    if (item.kind === "coding") {
      pushPath(`/practice/coding/${item.slug}/solve`);
      return;
    }
    if (item.kind === "mock-test") {
      pushPath(`/dashboard/catalog/practice/tests/${item.slug}`);
      return;
    }
    if (item.kind === "hiring-track") {
      pushPath(`/dashboard/catalog/practice/hiring/${item.slug}`);
      return;
    }
    if (item.kind === "live-course") {
      toast.success("You are enrolled in this live session.");
    }
  };

  const run = () => {
    if (!user) {
      toast.error("Sign in to continue.");
      pushPath(loginPath(appItemHref(item)));
      return;
    }
    if (isEnrollKind(item.kind)) {
      if (!enrolled) {
        activity.enroll(item.id, item.title);
        toast.success(item.priceInr > 0 ? "Sample checkout complete. You are enrolled." : "Enrolled.");
      }
      continueAfterEnroll();
      return;
    }
    if (isRegisterKind(item.kind)) {
      if (registered) {
        toast.success("Already registered.");
        return;
      }
      if (features.registrationForms) {
        pushPath(detailHref);
        return;
      }
      activity.register(item.id, item.title);
      toast.success("Registered.");
      return;
    }
    if (item.kind === "mentorship" || item.kind === "mock-interview") {
      activity.book(item.id, item.title, "2027-01-15 18:00 IST");
      toast.success("Booking confirmed in this demo.");
      return;
    }
    if (item.kind === "article") {
      pushPath(`/resources/articles/${item.slug}/read`);
      return;
    }
    if (item.kind === "resume-template") {
      pushPath(`/dashboard/catalog/resources/resume?template=${item.slug}`);
      return;
    }
    pushPath(detailHref);
  };

  return (
    <Button type="button" className="h-11 rounded-full px-3 text-sm" onClick={run}>
      {label}
    </Button>
  );
}
