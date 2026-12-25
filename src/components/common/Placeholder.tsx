import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface PlaceholderProps {
  icon: LucideIcon;
  title: string;
  note: string;
  className?: string;
}

/** A clearly labelled empty slot for content the owner has not supplied yet. */
export function Placeholder({ icon: Icon, title, note, className }: PlaceholderProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col items-start gap-3 rounded-2xl border-2 border-dashed border-border bg-card/60 p-6",
        className,
      )}
    >
      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Placeholder
      </span>
      <Icon className="size-6 text-muted-foreground" aria-hidden="true" />
      <h3 className="text-base font-semibold text-navy">{title}</h3>
      <p className="text-sm text-muted-foreground">{note}</p>
    </div>
  );
}
