import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ArenaPlay } from "@/components/coding/ArenaPlay";

export const Route = createFileRoute("/dashboard/code-arena")({
  head: () => ({ meta: [{ title: "Code Test | IQmath Technologies" }] }),
  component: StudentArenaPage,
});

function StudentArenaPage() {
  const [tick, setTick] = useState(0);
  return (
    <DashboardShell title="Code Test">
      <ArenaPlay key={tick} onDone={() => setTick((value) => value + 1)} />
    </DashboardShell>
  );
}
