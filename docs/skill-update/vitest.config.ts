import { defineConfig } from "vitest/config";

export default defineConfig({
  cacheDir: "docs/skill-update/evidence/.vite",
  esbuild: { jsx: "automatic" },
  test: {
    environment: "jsdom",
    include: ["docs/skill-update/consumer.test.tsx", "frontend/tests/import-package.test.ts", "frontend/tests/markdown.test.tsx"],
    reporters: ["default"],
  },
});
