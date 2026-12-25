import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/practice/hiring/$slug")({
  component: () => <Outlet />,
});
