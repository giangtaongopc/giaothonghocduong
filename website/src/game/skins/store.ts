// Kho GIAO DIỆN XE đang dùng: mặc định (specs.ts) đè bởi chỉnh sửa của quản trị (GĐ2: nạp từ database; GĐ3: bộ giao
// diện sự kiện đang bật). Mô hình React đọc bằng useSkin (đổi là vẽ lại); mô hình dựng sẵn (instancing, Sa hình) đọc
// getSkin lúc dựng.
import { useSyncExternalStore } from "react";
import { mergeSkin, SKIN_SPECS, type SkinId, type SkinValue } from "./specs";

let overrides: Partial<Record<SkinId, Partial<SkinValue>>> = {};
let cache = new Map<SkinId, SkinValue>();
let version = 0;
const listeners = new Set<() => void>();

/** Ngoại hình đang dùng của một xe. */
export function getSkin(id: SkinId): SkinValue {
  let v = cache.get(id);
  if (!v) {
    v = mergeSkin(id, overrides[id]);
    cache.set(id, v);
  }
  return v;
}

/** Thay toàn bộ chỉnh sửa (vd. vừa tải từ máy chủ, hoặc trang quản trị xem trước). */
export function setSkinOverrides(o: Partial<Record<SkinId, Partial<SkinValue>>>): void {
  overrides = o;
  cache = new Map();
  version++;
  listeners.forEach((f) => f());
}

export function skinVersion(): number {
  return version;
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

/** Ngoại hình đang dùng (vẽ lại khi quản trị đổi). Trả về cùng một đối tượng tới khi có thay đổi. */
export function useSkin(id: SkinId): SkinValue {
  useSyncExternalStore(subscribe, skinVersion, skinVersion);
  return getSkin(id);
}

/** Số phiên bản giao diện (đổi mỗi lần quản trị cập nhật) – cho mô hình dựng sẵn biết lúc cần dựng lại. */
export function useSkinVersion(): number {
  return useSyncExternalStore(subscribe, skinVersion, skinVersion);
}

/** Mọi mã xe có trong danh mục (để kiểm tra dữ liệu từ máy chủ). */
export const SKIN_IDS = new Set<SkinId>(SKIN_SPECS.map((s) => s.id));
