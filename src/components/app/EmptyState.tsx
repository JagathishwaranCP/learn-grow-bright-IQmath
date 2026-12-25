export function EmptyState({ title, note }: { title: string; note: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-5 text-center">
      <img src="/icons/empty.png" alt="" className="mx-auto size-16 object-contain" />
      <p className="mt-2 font-display text-lg font-bold text-navy">{title}</p>
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
    </div>
  );
}
