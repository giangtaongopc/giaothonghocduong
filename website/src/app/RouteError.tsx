// Màn báo lỗi chung của mọi trang (thay màn lỗi tiếng Anh mặc định của react-router). Lỗi do tab còn bản web cũ → tự
// tải lại để lấy bản mới; lỗi khác → báo bằng tiếng Việt, nút Tải lại / Về trang chủ.
import { useEffect, useState } from "react";
import { useRouteError } from "react-router";
import { isChunkLoadError, reloadOnce } from "./staleChunk";

export default function RouteError() {
  const error = useRouteError();
  const stale = isChunkLoadError(error);
  const [reloading, setReloading] = useState(false);
  useEffect(() => {
    if (stale) setReloading(reloadOnce());
    else console.error(error);
  }, [stale, error]);
  return (
    <main className="flex min-h-dvh items-center justify-center bg-cream p-6 text-center">
      <div className="grid max-w-md gap-4">
        <h1 className="text-2xl">{stale ? "Web vừa được cập nhật" : "Có lỗi khi mở trang"}</h1>
        <p className="text-muted">
          {stale
            ? reloading
              ? "Đang tải bản mới nhất…"
              : "Trang này cần tải lại để dùng bản mới nhất. Nếu vẫn chưa được, hãy kiểm tra kết nối mạng."
            : "Bạn thử tải lại trang. Nếu lỗi còn lặp lại, hãy báo cho thầy cô hoặc ban quản trị."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => window.location.reload()} className="inline-flex min-h-12 items-center rounded-2xl bg-primary px-5 font-extrabold text-ink">
            Tải lại trang
          </button>
          <a href="/" className="inline-flex min-h-12 items-center rounded-2xl border-2 border-ink px-5 font-bold">
            Về trang chủ
          </a>
        </div>
      </div>
    </main>
  );
}
