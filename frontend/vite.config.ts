import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@knowledge-content": fileURLToPath(new URL("../content/knowledge", import.meta.url)),
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  build: { sourcemap: true }
});
