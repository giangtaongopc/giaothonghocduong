// Kho GIAO DIỆN XE đang dùng: mặc định (specs.ts) ← bản ĐANG DÙNG do quản trị xuất bản (tải từ máy chủ, migration 033)
// ← bản XEM TRƯỚC (chỉ trên máy quản trị đang sửa, trang /admin/giao-dien-xe). Mô hình React đọc bằng useSkin (đổi là vẽ
// lại); mô hình dựng sẵn (instancing, Sa hình) đọc getSkin lúc dựng và dựng lại theo useSkinVersion.
import { useEffect, useSyncExternalStore } from "react";
import { mergeSkin, SKIN_SPECS, type SkinId, type SkinValue } from "./specs";

export type SkinOverrides = Partial<Record<SkinId, Partial<SkinValue>>>;

let published: SkinOverrides = {};
/** Ảnh dán đã duyệt: mã ảnh → đường dẫn công khai (máy chủ chỉ trả ảnh đã duyệt đang được dùng; trang quản trị nạp thêm cả kho). */
let assetUrls: Record<string, string> = {};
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

/** Thay toàn bộ bản đang dùng (vừa tải từ máy chủ) + đường dẫn ảnh dán đã duyệt. */
export function setSkinOverrides(o: SkinOverrides, assets?: Record<string, string>): void {
  published = o;
  if (assets) assetUrls = { ...assetUrls, ...assets };
  changed();
}

/** Thêm đường dẫn ảnh dán đã duyệt (trang quản trị – để xem trước bản nháp dùng ảnh chưa xuất bản). */
export function setSkinAssets(assets: Record<string, string>): void {
  assetUrls = { ...assetUrls, ...assets };
  changed();
}

/** Đường dẫn ảnh dán của một ô trên xe (null: không dán / ảnh chưa duyệt hoặc đã bị gỡ). */
export function decalUrl(id: SkinId, slot: string): string | null {
  const asset = getSkin(id).decals[slot];
  return asset ? (assetUrls[asset] ?? null) : null;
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
export interface PublishedSkins {
  skins: SkinOverrides;
  assets: Record<string, string>;
}
let loader: (() => Promise<PublishedSkins | null>) | null = null;
let loading: Promise<void> | null = null;

/** Gắn hàm tải (main.tsx) – test không gắn nên không gọi mạng. */
export function registerSkinLoader(f: () => Promise<PublishedSkins | null>): void {
  loader = f;
}

/** Tải lại bản đang dùng (sau khi quản trị xuất bản). */
export function reloadSkins(): Promise<void> {
  if (!loader) return Promise.resolve();
  const f = loader;
  loading = f()
    .then((o) => {
      if (o) setSkinOverrides(o.skins, o.assets);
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

/** Đường dẫn ảnh dán của một ô (vẽ lại khi đổi). */
export function useDecalUrl(id: SkinId, slot: string): string | null {
  useSkin(id);
  return decalUrl(id, slot);
}

/** Số phiên bản giao diện (đổi mỗi lần quản trị cập nhật) – cho mô hình dựng sẵn biết lúc cần dựng lại. */
export function useSkinVersion(): number {
  useEnsureLoaded();
  return useSyncExternalStore(subscribe, skinVersion, skinVersion);
}

/** Mọi mã xe có trong danh mục (để kiểm tra dữ liệu từ máy chủ). */
export const SKIN_IDS = new Set<SkinId>(SKIN_SPECS.map((s) => s.id));
