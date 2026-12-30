import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/fenotipe/",
  plugins: [react()],
  resolve: {
    alias: {
      "@fenotipe/data-schema": path.resolve(__dirname, "../../packages/data-schema/src/index.ts"),
      "@fenotipe/scientific-engine": path.resolve(__dirname, "../../packages/scientific-engine/src/index.ts"),
      "@fenotipe/research-evidence": path.resolve(__dirname, "../../packages/research-evidence/src/index.ts"),
      "@fenotipe/internationalization": path.resolve(__dirname, "../../packages/internationalization/src/index.tsx"),
      "@fenotipe/visualization": path.resolve(__dirname, "../../packages/visualization/src/index.tsx"),
      "@fenotipe/ui": path.resolve(__dirname, "../../packages/ui/src/index.tsx"),
      "@fenotipe/research-workstation": path.resolve(__dirname, "../research-workstation/src/index.ts"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        platform: path.resolve(__dirname, "platform/index.html"),
        workstation: path.resolve(__dirname, "workstation/index.html"),
      },
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "lucide-react"],
          katex: ["katex"],
        },
      },
    },
  },
});
