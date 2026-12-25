import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/practice/coding/$slug")({
  component: () => <Outlet />,
});
