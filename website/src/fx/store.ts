// Kho ÂM THANH & HIỆU ỨNG đang dùng: mặc định (catalog.ts) ← bản quản trị đã lưu (tải từ máy chủ, migration 066)
// ← bản XEM TRƯỚC (chỉ trên máy quản trị đang sửa). Cùng kiểu với kho giao diện xe (game/skins/store.ts).
//
// BẬT / TẮT TIẾNG (người dùng đổi 04/12/2026, thay quy ước "mới vào im lặng" ngày 19/11): mới vào web tiếng BẬT SẴN – kể cả
// phần mở đầu và trò chơi; chỉ khi học sinh bấm tắt thì mới tắt (nhớ trên máy, khoá "tdm-sound"). Trình duyệt chỉ cho phát
// tiếng sau thao tác đầu tiên của người dùng → sound.ts phát ngay ở lần chạm / bấm / gõ phím đầu tiên. Nút 🔊 / 🔇 luôn có.
import { useEffect, useSyncExternalStore } from "react";
import {
  mergeMusic,
  mergeSettings,
  mergeSound,
  MUSIC_IDS,
  SOUND_IDS,
  type FxSettings,
  type MusicSetting,
  type MusicSlotId,
  type SoundEventId,
  type SoundSetting,
} from "./catalog";

export interface FxOverrides {
  sounds: Partial<Record<SoundEventId, unknown>>;
  music: Partial<Record<MusicSlotId, unknown>>;
  settings: unknown;
}
export interface PublishedFx extends FxOverrides {
  /** Tệp tải lên đang được dùng: mã → đường dẫn công khai. */
  assets: Record<string, string>;
}

// Bản lần trước lưu trên máy: mở web dùng ngay (không phải tải Supabase sớm – giữ trang nhẹ), tải lại khi cần tiếng.
const CACHE_KEY = "tdm-fx-cache";
function readCache(): PublishedFx | null {
  try {
    const v = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as PublishedFx | null;
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

let published: FxOverrides = { sounds: {}, music: {}, settings: null };
let preview: Partial<FxOverrides> | null = null;
let assetUrls: Record<string, string> = {};
let settingsCache: FxSettings | null = null;
let version = 0;
const listeners = new Set<() => void>();

function changed() {
  settingsCache = null;
  version++;
  listeners.forEach((f) => f());
}

function subscribe(f: () => void) {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function fxVersion(): number {
  return version;
}

export function getFxSettings(): FxSettings {
  if (!settingsCache) settingsCache = mergeSettings(preview?.settings !== undefined ? preview.settings : published.settings);
  return settingsCache;
}

export function getSound(id: SoundEventId): SoundSetting {
  const p = preview?.sounds;
  return mergeSound(id, p && id in p ? p[id] : published.sounds[id]);
}

export function getMusic(id: MusicSlotId): MusicSetting {
  const p = preview?.music;
  return mergeMusic(p && id in p ? p[id] : published.music[id], id);
}

/** Đường dẫn công khai của tệp tải lên (null: chưa có / đã bị gỡ). */
export function assetUrl(id: string): string | null {
  return assetUrls[id] ?? null;
}

function applyPublished(o: PublishedFx) {
  const sounds: FxOverrides["sounds"] = {};
  const music: FxOverrides["music"] = {};
  for (const [k, v] of Object.entries(o.sounds ?? {})) if (SOUND_IDS.has(k)) sounds[k as SoundEventId] = v;
  for (const [k, v] of Object.entries(o.music ?? {})) if (MUSIC_IDS.has(k)) music[k as MusicSlotId] = v;
  published = { sounds, music, settings: o.settings ?? null };
  const assets: Record<string, string> = {};
  for (const [k, v] of Object.entries(o.assets ?? {})) if (typeof v === "string" && /^https:\/\//.test(v)) assets[k] = v;
  assetUrls = { ...assetUrls, ...assets };
}

if (typeof localStorage !== "undefined") {
  const c = readCache();
  if (c) applyPublished(c);
}

/** Thay bản đang dùng (vừa tải từ máy chủ) và nhớ trên máy. Mã lạ bị bỏ qua. */
export function setFxPublished(o: PublishedFx): void {
  applyPublished(o);
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(o));
  } catch {
    /* hết chỗ / chặn lưu trữ */
  }
  changed();
}

/** Trang quản trị: thêm đường dẫn mọi tệp trong kho (để nghe thử tệp chưa được dùng). */
export function setFxAssets(a: Record<string, string>): void {
  assetUrls = { ...assetUrls, ...a };
  changed();
}

/** Xem trước trên máy này (null = bỏ xem trước). */
export function setFxPreview(p: Partial<FxOverrides> | null): void {
  preview = p;
  changed();
}

// ---- Tải bản đang dùng từ máy chủ (một lần) ----
let loader: (() => Promise<PublishedFx | null>) | null = null;
let loading: Promise<void> | null = null;

/** Gắn hàm tải (main.tsx) – test không gắn nên không gọi mạng. */
export function registerFxLoader(f: () => Promise<PublishedFx | null>): void {
  loader = f;
}

export function reloadFx(): Promise<void> {
  if (!loader) return Promise.resolve();
  loading = loader()
    .then((o) => {
      if (o) setFxPublished(o);
    })
    .catch(() => undefined);
  return loading;
}

export function ensureFxLoaded(): void {
  if (!loading) void reloadFx();
}

/** Vẽ lại khi bản quản trị đổi, KHÔNG tự tải từ máy chủ (trang chủ – giữ trang nhẹ, chưa cần Supabase). */
export function useFxVersion(): number {
  return useSyncExternalStore(subscribe, fxVersion, fxVersion);
}

export function useFxSettings(): FxSettings {
  useEffect(ensureFxLoaded, []);
  useSyncExternalStore(subscribe, fxVersion, fxVersion);
  return getFxSettings();
}

// ---- Bật / tắt tiếng ----
const PREF_KEY = "tdm-sound";
type Pref = "on" | "off" | null;

function readPref(): Pref {
  try {
    const v = localStorage.getItem(PREF_KEY);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}
function writePref(v: "on" | "off") {
  try {
    localStorage.setItem(PREF_KEY, v);
  } catch {
    /* chế độ ẩn danh / chặn lưu trữ: chỉ nhớ trong phiên */
  }
}

/** Mặc định bật; chỉ tắt khi học sinh đã tự bấm tắt trên máy này. */
let soundOn = readPref() !== "off";
const soundListeners = new Set<() => void>();
const enableHooks = new Set<() => void>();

function setOn(v: boolean) {
  if (soundOn === v) return;
  soundOn = v;
  if (v) enableHooks.forEach((f) => f());
  soundListeners.forEach((f) => f());
}

export function isSoundOn(): boolean {
  return soundOn;
}

/** Bộ âm thanh đăng ký để mở AudioContext ngay trong thao tác chạm (trình duyệt chỉ cho phát tiếng lúc đó). */
export function onSoundEnabled(f: () => void): () => void {
  enableHooks.add(f);
  return () => enableHooks.delete(f);
}

/** Nút 🔊 / 🔇: đổi và NHỚ lựa chọn của học sinh trên máy này. */
export function setSoundOn(v: boolean): void {
  writePref(v ? "on" : "off");
  setOn(v);
}

/**
 * Học sinh bấm bắt đầu chơi / học (gọi TRONG hàm xử lý bấm). Tự bật tiếng nếu quản trị để "tự bật" và học sinh chưa
 * từng tự tắt. Trả về true nếu tiếng đang bật.
 */
export function fxActivityStart(): boolean {
  ensureFxLoaded();
  if (!soundOn && getFxSettings().autoSoundOnActivity && readPref() !== "off") setOn(true);
  return soundOn;
}

export function useSoundOn(): boolean {
  return useSyncExternalStore(
    (f) => {
      soundListeners.add(f);
      return () => soundListeners.delete(f);
    },
    isSoundOn,
    () => false,
  );
}

/** Chỉ để test: về trạng thái mới vào web (theo lựa chọn đã nhớ trên máy). */
export function resetFxForTest(): void {
  soundOn = readPref() !== "off";
  published = { sounds: {}, music: {}, settings: null };
  preview = null;
  assetUrls = {};
  changed();
}
