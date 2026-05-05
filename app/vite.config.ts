import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Base path is set via env so GitHub Pages (project site) works.
// e.g. BASE_PATH=/leetcode-company-tags/
export default defineConfig({
  plugins: [react()],
  base: process.env.BASE_PATH ?? "/",
  build: {
    outDir: "dist",
    assetsInlineLimit: 0,
  },
});
