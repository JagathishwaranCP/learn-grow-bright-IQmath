import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/resources/coding/$slug")({
  component: () => <Outlet />,
});
