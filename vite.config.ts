import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { metadataProxy } from "./scripts/metadata-proxy.mjs";

export default defineConfig({
  plugins: [react(), metadataProxy()],
  build: {
    outDir: "dist/app",
    emptyOutDir: true
  }
});
