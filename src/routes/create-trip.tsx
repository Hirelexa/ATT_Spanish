import { createFileRoute, redirect } from "@tanstack/react-router";

// The old "/create-trip" picker is superseded by the standalone
// "Make Your Own Trip" product. Keep the path working with a redirect.
export const Route = createFileRoute("/create-trip")({
  beforeLoad: () => {
    throw redirect({ to: "/make-your-own-trip" });
  },
});
