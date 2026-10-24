// Tab mở từ TRƯỚC lần cập nhật web: tên các tệp code đã đổi, tệp cũ bị xoá khỏi máy chủ → chuyển trang báo
// "Failed to fetch dynamically imported module" (Chrome) / "Importing a module script failed" (Safari iPhone). Cách xử
// lý: tải lại trang một lần để lấy bản mới (chặn tải lại liên tục nếu lỗi do mất mạng thật).
const KEY = "tdm:stale-reload-at";

export function isChunkLoadError(e: unknown): boolean {
  const msg = e instanceof Error ? `${e.name} ${e.message}` : String(e ?? "");
  return /dynamically imported module|module script failed|error loading dynamically imported|Unable to preload CSS|ChunkLoadError|Importing a module script/i.test(msg);
}

/** Tải lại trang nếu 30 giây gần đây chưa tải lại vì lý do này. Trả về true nếu đang tải lại. */
export function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // trình duyệt chặn sessionStorage (chế độ riêng tư): vẫn tải lại một lần
  }
  window.location.reload();
  return true;
}
