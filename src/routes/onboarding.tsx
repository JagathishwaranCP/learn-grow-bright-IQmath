import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { RequireAuth } from "@/components/app/RequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseAuthSearch } from "@/lib/auth-path";
import { usePushPath } from "@/lib/nav";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/onboarding")({
  validateSearch: parseAuthSearch,
  head: () => ({ meta: [{ title: "Onboarding | IQmath Technologies" }] }),
  component: OnboardingPage,
});

function OnboardingPage() {
  return (
    <RequireAuth>
      <OnboardingForm />
    </RequireAuth>
  );
}

function OnboardingForm() {
  const { user, updateProfile } = useSession();
  const { next } = Route.useSearch();
  const pushPath = usePushPath();
  const [college, setCollege] = useState(user?.college ?? "");
  const [goals, setGoals] = useState(user?.goals ?? "");
  const [role, setRole] = useState(user?.role ?? "student");

  return (
    <form
      className="container-page max-w-lg py-8 lg:py-12"
      onSubmit={(event) => {
        event.preventDefault();
        updateProfile({ college, goals, role, onboarded: true });
        pushPath(next ?? "/dashboard");
      }}
    >
      <h1 className="font-display text-3xl font-bold text-navy">Tell us about you</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        This helps IQmath show relevant courses, practice and competitions on your dashboard.
      </p>
      <label className="mt-4 block text-sm">
        Role
        <select
          className="mt-1 h-11 w-full rounded-md border border-input px-2 text-base lg:h-9 lg:text-sm"
          value={role}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "student" || value === "mentor" || value === "organizer") {
              setRole(value);
            }
          }}
        >
          <option value="student">Student</option>
          <option value="mentor">Mentor</option>
          <option value="organizer">Organizer</option>
        </select>
      </label>
      <label className="mt-4 block text-sm">
        College or company
        <Input className="mt-1" value={college} onChange={(event) => setCollege(event.target.value)} />
      </label>
      <label className="mt-4 block text-sm">
        Goals
        <Input className="mt-1" value={goals} onChange={(event) => setGoals(event.target.value)} />
      </label>
      <Button type="submit" className="mt-6">
        Save and continue
      </Button>
    </form>
  );
}
