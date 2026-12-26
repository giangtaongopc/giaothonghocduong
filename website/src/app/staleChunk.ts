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

/** Tệp code chính (/assets/index-xxxx.js) ghi trong một trang HTML; mỗi lần cập nhật web tên này đổi. */
export const tepChinh = (html: string): string | null => /\/assets\/index-[\w-]+\.js/.exec(html)?.[0] ?? null;

/**
 * Tab mở từ trước lần cập nhật vẫn chạy code cũ khi bấm qua lại trong web, nên không biết nội dung mới thêm. Gọi khi trang
 * định báo "chưa có nội dung": hỏi máy chủ xem đã có bản mới chưa, có thì tải lại một lần. Mất mạng → giữ nguyên trang.
 */
export async function taiLaiNeuBanCu(): Promise<boolean> {
  const dangChay = [...document.scripts].map((s) => tepChinh(s.src)).find(Boolean);
  if (!dangChay) return false; // chạy trên máy lập trình
  try {
    const r = await fetch("/", { cache: "no-store" });
    const moi = r.ok ? tepChinh(await r.text()) : null;
    return !!moi && moi !== dangChay && reloadOnce();
  } catch {
    return false;
  }
}
