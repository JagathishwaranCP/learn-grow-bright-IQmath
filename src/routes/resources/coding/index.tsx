import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/resources/coding/")({
  beforeLoad: () => {
    throw redirect({ to: "/practice/coding" });
  },
});
