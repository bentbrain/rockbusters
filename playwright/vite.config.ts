import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));

// Serves the component story gallery at /playwright/gallery/index.html.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": projectRoot,
    },
  },
  root: projectRoot,
  server: {
    port: 3100,
    strictPort: true,
  },
});
