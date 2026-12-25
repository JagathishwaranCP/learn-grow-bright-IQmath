import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/resources/coding/$slug/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/practice/coding/$slug", params: { slug: params.slug } });
  },
});
