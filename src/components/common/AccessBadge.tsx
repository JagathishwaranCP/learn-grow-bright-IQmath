import { accessLabels, type Access } from "@/lib/site-data";
import { cn } from "@/lib/utils";

const styles: Record<Access, string> = {
  "free-paid": "bg-primary-soft text-primary",
  "limited-free": "bg-brand-green-soft text-brand-green-ink",
  paid: "bg-warn-soft text-warn-ink",
  "coming-soon": "bg-muted text-muted-foreground",
};

export function AccessBadge({ access }: { access: Access }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        styles[access],
      )}
    >
      {accessLabels[access]}
    </span>
  );
}
