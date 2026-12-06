import { createFileRoute, Outlet } from "@tanstack/react-router";

// Layout route: renders whichever child matches — the landing page
// (make-your-own-trip.$slug.index.tsx) or the wizard
// (make-your-own-trip.$slug.book.tsx). Without this <Outlet/> the nested
// "/book" child route matched but never rendered, so "Customize & Book" did
// nothing.
export const Route = createFileRoute("/make-your-own-trip/$slug")({
  component: MotSlugLayout,
});

function MotSlugLayout() {
  const params = Route.useParams();
  return <Outlet key={params.slug} />;
}

