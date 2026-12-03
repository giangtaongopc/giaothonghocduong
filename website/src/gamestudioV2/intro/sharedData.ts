/**
 * Tải dữ liệu dùng chung giữa màn mở đầu (gói nhẹ) và cảnh game (gói nặng): mỗi tệp chỉ tải MỘT lần, và được ghi vào bộ đếm
 * tải thật (gs2Boot). Màn mở đầu bắt đầu tải bản đồ Nguyễn Huệ ngay khi mở trang – cảnh game dùng lại đúng promise đó.
 */
import { gs2Boot } from "./bootStore";

/** Cùng đường dẫn với world/mapData.ts MAP_URL (không import để gói màn mở đầu không kéo mã cảnh). */
export const NGUYEN_HUE_URL = "/gs2/maps/nguyen-hue.json";
export const INTRO_MAP_URL = "/gs2/intro/intro-map.json";

const cache = new Map<string, Promise<unknown>>();

async function getJson(url: string): Promise<unknown> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Không tải được ${url} (${r.status})`);
  return r.json();
}

/** JSON bản đồ phố đi bộ Nguyễn Huệ (thiết yếu cho sảnh). Lỗi → xoá bộ nhớ đệm để lần sau thử lại. */
export function fetchNguyenHueJson(): Promise<unknown> {
  let p = cache.get(NGUYEN_HUE_URL);
  if (!p) {
    p = gs2Boot.track(NGUYEN_HUE_URL, "Bản đồ phố đi bộ Nguyễn Huệ", getJson(NGUYEN_HUE_URL));
    p.catch(() => cache.delete(NGUYEN_HUE_URL));
    cache.set(NGUYEN_HUE_URL, p);
  }
  return p;
}

/** Dữ liệu vẽ màn mở đầu (đất liền Natural Earth + đường lớn TP.HCM) – không thiết yếu: lỗi thì màn mở đầu dùng nền đơn giản. */
export function fetchIntroMap(): Promise<unknown> {
  let p = cache.get(INTRO_MAP_URL);
  if (!p) {
    p = getJson(INTRO_MAP_URL);
    p.catch(() => cache.delete(INTRO_MAP_URL));
    cache.set(INTRO_MAP_URL, p);
  }
  return p;
}
