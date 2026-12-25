import type { StudentBadge } from "@/lib/student-badges";

export function BadgeList({ badges }: { badges: StudentBadge[] }) {
  return (
    <ul className="space-y-3">
      {badges.map((badge) => (
        <li key={badge.id} className="rounded-2xl border border-border bg-card p-4">
          <p className="font-semibold text-navy">{badge.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{badge.note}</p>
        </li>
      ))}
    </ul>
  );
}
