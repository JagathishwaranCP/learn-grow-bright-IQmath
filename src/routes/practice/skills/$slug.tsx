import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/practice/skills/$slug")({
  component: () => <Outlet />,
});
