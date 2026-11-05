import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@sbd-figures": "/home/raulin/Documents/Endra/02_Areas/A003_Learning/Semester-5/IF3140_Sistem-Basis-Data/Catatan/UTS-HTML/figures",
    },
  },
  server: { port: 5173 },
  preview: { port: 4173 },
  build: { sourcemap: true }
});
