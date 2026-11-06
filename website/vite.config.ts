/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { checkAllContent, formatIssues } from "./scripts/check_content_basis.ts";

/**
 * Bước build: kiểm tra căn cứ pháp lý của nội dung trong mã nguồn (lời giải thích lỗi feedback.json, dữ liệu xe ưu tiên
 * Điều 27). Còn mục thiếu căn cứ, còn "TODO", mục kỹ năng an toàn dùng chữ "luật/phạt"… → build THẤT BẠI
 * (xem scripts/check_content_basis.ts).
 */
function contentBasis(): Plugin {
  return {
    name: "check-content-basis",
    apply: "build",
    buildStart() {
      const issues = checkAllContent();
      const errors = issues.filter((i) => i.level === "error");
      const warns = issues.filter((i) => i.level === "warn");
      if (warns.length > 0)
        this.warn(`check_content_basis: ${warns.length} nhắc nhở (chưa đối chiếu)
${formatIssues(warns)}`);
      if (errors.length > 0)
        this.error(`check_content_basis: ${errors.length} lỗi căn cứ pháp lý – chưa được build
${formatIssues(errors)}`);
    },
  };
}

/**
 * Tải sớm font chữ thường (400) + chữ tiêu đề (800): không chờ tải xong CSS mới biết cần font – rút ngắn chuỗi
 * "HTML → CSS → font" (Lighthouse: cây phụ thuộc mạng) trên điện thoại.
 */
function preloadFonts(): Plugin {
  return {
    name: "preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) => /be-vietnam-pro-(latin|vietnamese)-(400|800)-normal-[^/]*\.woff2$/.test(f));
        return files.map((f) => ({
          tag: "link",
          attrs: { rel: "preload", as: "font", type: "font/woff2", href: `/${f}`, crossorigin: "" },
          injectTo: "head" as const,
        }));
      },
    },
  };
}

export default defineConfig({
  plugins: [contentBasis(), react(), tailwindcss(), preloadFonts()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    // Gói three.js/R3F (~1 MB, ~260 KB gzip) chỉ tải khi vào trang 3D – trang chủ không kéo theo.
    chunkSizeWarningLimit: 1100,
  },
  test: {
    // supabase/tests: kiểm tra quyền (RLS) của migration trên PGlite – Postgres chạy ngay trong Node
    include: ["src/**/*.test.ts", "supabase/tests/**/*.test.ts"],
    environment: "node",
  },
});
