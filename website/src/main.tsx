import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import "./styles/index.css";
import { AuthProvider } from "./lib/auth";
import { router } from "./app/router";
import { reloadOnce } from "./app/staleChunk";
import { registerSkinLoader } from "./game/skins/store";
import { registerFxLoader } from "./fx/store";
import { initLang } from "./i18n";

// Giao diện xe do quản trị xuất bản: tải khi lần đầu có cảnh 3D cần vẽ xe
registerSkinLoader(() => import("./lib/skinsApi").then((m) => m.fetchPublishedSkins()));
// Âm thanh & hiệu ứng do quản trị cài đặt (migration 066): tải khi lần đầu cần tiếng / cảnh báo (bản cũ nhớ trên máy)
registerFxLoader(() => import("./lib/fxApi").then((m) => m.fetchPublishedFx()));

// Ngôn ngữ đã chọn lần trước (mặc định tiếng Việt; gói khác tải riêng)
initLang();

// Tab còn bản web cũ (vừa cập nhật): tệp code cũ không còn trên máy chủ → tải lại một lần để lấy bản mới
window.addEventListener("vite:preloadError", (e) => {
  if (reloadOnce()) e.preventDefault();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>,
);
