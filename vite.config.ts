import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    define: {
      "import.meta.env.VITE_SITE_LANG": JSON.stringify("es"),
      "process.env.VITE_SITE_LANG": JSON.stringify("es"),
    },
    ssr: {
      noExternal: ["dotted-map", "@turf/boolean-point-in-polygon", "proj4", "motion", "motion/react"]
    }
  }
});
