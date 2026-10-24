// Kho GIAO DIỆN XE đang dùng: mặc định (specs.ts) ← bản ĐANG DÙNG do quản trị xuất bản (tải từ máy chủ, migration 033)
// ← bản XEM TRƯỚC (chỉ trên máy quản trị đang sửa, trang /admin/giao-dien-xe). Mô hình React đọc bằng useSkin (đổi là vẽ
// lại); mô hình dựng sẵn (instancing, Sa hình) đọc getSkin lúc dựng và dựng lại theo useSkinVersion.
import { useEffect, useSyncExternalStore } from "react";
import { mergeSkin, SKIN_SPECS, type SkinId, type SkinValue } from "./specs";

export type SkinOverrides = Partial<Record<SkinId, Partial<SkinValue>>>;

let published: SkinOverrides = {};
let preview: SkinOverrides = {};
let cache = new Map<SkinId, SkinValue>();
let version = 0;
const listeners = new Set<() => void>();

function changed() {
  cache = new Map();
  version++;
  listeners.forEach((f) => f());
}

/** Ngoại hình đang dùng của một xe (xem trước > đang dùng > mặc định). */
export function getSkin(id: SkinId): SkinValue {
  let v = cache.get(id);
  if (!v) {
    v = mergeSkin(id, preview[id] ?? published[id]);
    cache.set(id, v);
  }
  return v;
}

/** Thay toàn bộ bản đang dùng (vừa tải từ máy chủ). */
export function setSkinOverrides(o: SkinOverrides): void {
  published = o;
  changed();
}

/** Xem trước một giao diện trên máy này (undefined = bỏ xem trước, quay về bản đang dùng). */
export function setSkinPreview(id: SkinId, v: Partial<SkinValue> | null | undefined): void {
  if (v === undefined) delete preview[id];
  else preview = { ...preview, [id]: v ?? {} };
  changed();
}

export function clearSkinPreview(): void {
  preview = {};
  changed();
}

export function skinVersion(): number {
  return version;
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

// ---- Tải bản đang dùng từ máy chủ (một lần, khi lần đầu có cảnh 3D cần xe) ----
let loader: (() => Promise<SkinOverrides | null>) | null = null;
let loading: Promise<void> | null = null;

/** Gắn hàm tải (main.tsx) – test không gắn nên không gọi mạng. */
export function registerSkinLoader(f: () => Promise<SkinOverrides | null>): void {
  loader = f;
}

/** Tải lại bản đang dùng (sau khi quản trị xuất bản). */
export function reloadSkins(): Promise<void> {
  if (!loader) return Promise.resolve();
  const f = loader;
  loading = f()
    .then((o) => {
      if (o) setSkinOverrides(o);
    })
    .catch(() => undefined);
  return loading;
}

function useEnsureLoaded() {
  useEffect(() => {
    if (!loading) void reloadSkins();
  }, []);
}

/** Ngoại hình đang dùng (vẽ lại khi quản trị đổi). Trả về cùng một đối tượng tới khi có thay đổi. */
export function useSkin(id: SkinId): SkinValue {
  useEnsureLoaded();
  useSyncExternalStore(subscribe, skinVersion, skinVersion);
  return getSkin(id);
}

/** Số phiên bản giao diện (đổi mỗi lần quản trị cập nhật) – cho mô hình dựng sẵn biết lúc cần dựng lại. */
export function useSkinVersion(): number {
  useEnsureLoaded();
  return useSyncExternalStore(subscribe, skinVersion, skinVersion);
}

/** Mọi mã xe có trong danh mục (để kiểm tra dữ liệu từ máy chủ). */
export const SKIN_IDS = new Set<SkinId>(SKIN_SPECS.map((s) => s.id));
