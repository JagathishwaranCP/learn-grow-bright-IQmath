import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActivity } from "@/lib/activity";
import type { CatalogItem } from "@/lib/catalog";
import { consumePromo, validatePromo } from "@/lib/lms-extras";
import { usePushPath } from "@/lib/nav";

export function CourseEnrollExtras({ item }: { item: CatalogItem }) {
  const activity = useActivity();
  const pushPath = usePushPath();
  const [code, setCode] = useState("");
  const enrolled = activity.state.enrolled.includes(item.id);

  if (item.kind !== "course" || enrolled) return null;

  return (
    <div className="mt-3 space-y-2">
      {item.priceInr > 0 ? (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => {
            activity.enrollTrial(item.id, item.title);
            toast.success("7-day trial started.");
            pushPath(`/learn/courses/${item.slug}/learn`);
          }}
        >
          Start 7-day trial
        </Button>
      ) : null}
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const result = validatePromo(code, item.id, item.priceInr, Date.now());
          if (result.error) {
            toast.error(result.error);
            return;
          }
          if (result.promoId) consumePromo(result.promoId);
          activity.enroll(item.id, item.title);
          toast.success(result.price === 0 ? "Promo applied. Course unlocked." : `Promo applied. Pay ₹${result.price}.`);
          pushPath(`/learn/courses/${item.slug}/learn`);
        }}
      >
        <Input value={code} onChange={(event) => setCode(event.target.value)} placeholder="Promo code" />
        <Button type="submit" variant="outline">
          Apply
        </Button>
      </form>
    </div>
  );
}
