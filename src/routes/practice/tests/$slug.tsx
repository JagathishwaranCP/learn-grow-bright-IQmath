import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/practice/tests/$slug")({
  component: () => <Outlet />,
});
