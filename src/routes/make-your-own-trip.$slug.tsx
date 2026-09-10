import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/make-your-own-trip/$slug")({
  component: MotSlugLayout,
});

function MotSlugLayout() {
  const params = Route.useParams();
  return <Outlet key={params.slug} />;
}

