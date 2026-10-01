/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    // Gói three.js/R3F (~1 MB, ~260 KB gzip) chỉ tải khi vào trang 3D – trang chủ không kéo theo.
    chunkSizeWarningLimit: 1100,
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
