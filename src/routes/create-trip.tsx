import { createFileRoute, redirect } from "@tanstack/react-router";

// El antiguo selector "/create-trip" ha sido sustituido por el producto
// "Make Your Own Trip" (Viajes a Medida). Mantenemos la ruta mediante redirección.
export const Route = createFileRoute("/create-trip")({
  beforeLoad: () => {
    throw redirect({ to: "/make-your-own-trip" });
  },
});
