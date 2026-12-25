import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/resources/coding/$slug/solve")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/practice/coding/$slug/solve", params: { slug: params.slug } });
  },
});
