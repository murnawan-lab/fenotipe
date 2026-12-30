import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@fenotipe/data-schema": path.resolve(__dirname, "packages/data-schema/src/index.ts"),
      "@fenotipe/scientific-engine": path.resolve(__dirname, "packages/scientific-engine/src/index.ts"),
      "@fenotipe/research-evidence": path.resolve(__dirname, "packages/research-evidence/src/index.ts"),
      "@fenotipe/internationalization": path.resolve(__dirname, "packages/internationalization/src/index.tsx"),
      "@fenotipe/visualization": path.resolve(__dirname, "packages/visualization/src/index.tsx"),
      "@fenotipe/ui": path.resolve(__dirname, "packages/ui/src/index.tsx"),
      "@fenotipe/research-workstation": path.resolve(__dirname, "apps/research-workstation/src/index.ts"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
