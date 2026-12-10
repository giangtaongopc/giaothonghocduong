// Đa ngôn ngữ (MT-015 · GĐ1): khung dịch tự viết, không thư viện – tiếng Việt nạp sẵn (mặc định), 4 thứ tiếng còn lại
// chỉ tải khi người dùng chọn (mỗi thứ tiếng một tệp riêng, không làm nặng trang tiếng Việt). Lựa chọn nhớ trên máy.
// Chưa dịch / đang tải → hiện tiếng Việt. Nội dung từ database (bài viết, câu hỏi…) chưa dịch ở GĐ1.
import { useSyncExternalStore } from "react";
import { VI, type Pack, type UiKey } from "./vi";

export type Lang = "vi" | "en" | "zh" | "ja" | "ko";

/** Thứ tự trong nút chọn ngôn ngữ; `label` viết bằng chính thứ tiếng đó để người đọc nhận ra; `country` = mã quốc gia 2 chữ
 *  + lá cờ hiện trên nút (tiếng Anh dùng cờ Vương quốc Anh – GB). */
export const LANGS: readonly { code: Lang; label: string; country: "VN" | "GB" | "CN" | "JP" | "KR"; html: string }[] = [
  { code: "vi", label: "Tiếng Việt", country: "VN", html: "vi" },
  { code: "en", label: "English", country: "GB", html: "en" },
  { code: "zh", label: "中文（简体）", country: "CN", html: "zh-Hans" },
  { code: "ja", label: "日本語", country: "JP", html: "ja" },
  { code: "ko", label: "한국어", country: "KR", html: "ko" },
];

const LOADERS: Record<Exclude<Lang, "vi">, () => Promise<{ default: Pack }>> = {
  en: () => import("./locales/en"),
  zh: () => import("./locales/zh"),
  ja: () => import("./locales/ja"),
  ko: () => import("./locales/ko"),
};

const STORE_KEY = "tdm-lang";
const isLang = (v: unknown): v is Lang => typeof v === "string" && LANGS.some((l) => l.code === v);

let lang: Lang = "vi";
let pack: Pack = VI;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

function applyHtmlLang(l: Lang) {
  if (typeof document !== "undefined") document.documentElement.lang = LANGS.find((x) => x.code === l)!.html;
}

/** Đổi ngôn ngữ: tải gói (nếu chưa có) rồi mới đổi – trong lúc tải vẫn hiện thứ tiếng cũ. */
export async function setLang(next: Lang): Promise<void> {
  try {
    localStorage.setItem(STORE_KEY, next);
  } catch {
    /* chế độ riêng tư: không nhớ được, vẫn đổi */
  }
  const p = next === "vi" ? VI : (await LOADERS[next]()).default;
  lang = next;
  pack = p;
  applyHtmlLang(next);
  emit();
}

/** Thứ tiếng đang chọn (ngoài React – định dạng ngày trong hàm tiện ích; component vẫn dùng useLang để vẽ lại). */
export const currentLang = (): Lang => lang;

/** Gọi một lần lúc khởi động (main.tsx): lấy lại thứ tiếng đã chọn lần trước. */
export function initLang(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORE_KEY);
  } catch {
    /* bỏ qua */
  }
  if (isLang(saved) && saved !== "vi") void setLang(saved).catch(() => undefined);
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

/** Thay {ten} trong câu bằng giá trị. */
export function fill(s: string, vars?: Record<string, string | number>): string {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;
}

/** Dịch ngoài React (hàm thường) – theo thứ tiếng đang chọn. */
export function tNow(key: UiKey, vars?: Record<string, string | number>): string {
  return fill(pack.ui[key] ?? VI.ui[key], vars);
}

/** Định dạng số theo thứ tiếng đang chọn: tiếng Việt dùng dấu phẩy thập phân (1,5), các thứ tiếng khác dấu chấm (1.5).
 *  Gọi trong component đã nghe đổi ngôn ngữ (useT/useTx/useLang) để tự vẽ lại khi đổi. */
export function num(n: number, min = 1, max = min): string {
  return n.toLocaleString(lang === "vi" ? "vi-VN" : "en-US", { minimumFractionDigits: min, maximumFractionDigits: max });
}

/** Mã vùng để định dạng ngày (toLocaleDateString) theo thứ tiếng. */
export const DATE_LOCALE: Record<Lang, string> = { vi: "vi-VN", en: "en-GB", zh: "zh-CN", ja: "ja-JP", ko: "ko-KR" };

export function useLang(): Lang {
  return useSyncExternalStore(
    subscribe,
    () => lang,
    () => "vi" as Lang,
  );
}

/** Hook dịch: `t("nav.home")`, `t("x", { n: 3 })`; `pack` cho nội dung dài (chính sách, điều khoản). */
export function useT() {
  const current = useSyncExternalStore(
    subscribe,
    () => pack,
    () => VI,
  );
  const t = (key: UiKey, vars?: Record<string, string | number>) => fill(current.ui[key] ?? VI.ui[key], vars);
  return { t, pack: current, lang: current.lang };
}

export type { Pack, UiKey };
