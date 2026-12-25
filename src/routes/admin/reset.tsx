import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/reset")({
  component: AdminResetLayout,
});

function AdminResetLayout() {
  return <Outlet />;
}
