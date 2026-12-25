import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/learn/courses/$slug")({
  component: () => <Outlet />,
});
