import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // Build as a Node.js CLI app (SSR mode = no browser bundling)
    ssr: true,
    target: "node22",
    outDir: "dist",
    rollupOptions: {
      input: "src/main.ts",
      output: {
        format: "es",
        entryFileNames: "[name].js",
      },
    },
  },
});
