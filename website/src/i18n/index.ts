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

// ── Đường dẫn theo thứ tiếng (GĐ4 – SEO): tiếng Việt không có tiền tố (/kien-thuc), thứ tiếng khác thêm /en, /zh, /ja, /ko
// trước đường dẫn tiếng Việt (/en/kien-thuc). Đường dẫn là căn cứ chính: mở /en/… → tiếng Anh; mở đường dẫn không tiền tố
// mà máy đã chọn thứ tiếng khác → đổi địa chỉ sang /<tiếng>/… (không tải lại trang). Router dùng tiền tố làm basename nên
// mọi <Link to="/…"> trong ứng dụng tự giữ thứ tiếng. Bot tìm kiếm không có localStorage → luôn thấy đúng đường dẫn đã mở.

const PREFIX = /^\/(en|zh|ja|ko)(?=\/|$)/;

/** Tách tiền tố thứ tiếng: "/en/kien-thuc" → { lang: "en", rest: "/kien-thuc" }; không tiền tố → tiếng Việt. */
export function splitLangPath(pathname: string): { lang: Lang; rest: string } {
  const m = PREFIX.exec(pathname);
  if (!m) return { lang: "vi", rest: pathname || "/" };
  return { lang: m[1] as Lang, rest: pathname.slice(m[0].length) || "/" };
}

/** Đường dẫn (không tiền tố) của một trang theo thứ tiếng: ("/kien-thuc", "en") → "/en/kien-thuc"; ("/", "en") → "/en". */
export const langPath = (path: string, l: Lang): string => (l === "vi" ? path : `/${l}${path === "/" ? "" : path}`);

let booted: Lang | null = null;

/** Thứ tiếng lúc mở trang (đọc đường dẫn, nhớ lựa chọn; chạy một lần – router gọi khi tạo để lấy basename). */
export function bootLang(): Lang {
  if (booted) return booted;
  booted = "vi";
  if (typeof window === "undefined") return booted;
  const { lang: fromUrl, rest } = splitLangPath(window.location.pathname);
  if (fromUrl !== "vi") {
    booted = fromUrl;
    try {
      localStorage.setItem(STORE_KEY, fromUrl);
    } catch {
      /* bỏ qua */
    }
    return booted;
  }
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORE_KEY);
  } catch {
    /* bỏ qua */
  }
  if (isLang(saved) && saved !== "vi") {
    booted = saved;
    const { search, hash } = window.location;
    window.history.replaceState(window.history.state, "", langPath(rest, saved) + search + hash);
  }
  return booted;
}

/** basename cho router: "/en" … hoặc undefined (tiếng Việt). */
export const routerBase = (): string | undefined => {
  const l = bootLang();
  return l === "vi" ? undefined : `/${l}`;
};

/** Đường dẫn trang hiện tại KHÔNG có tiền tố thứ tiếng (dùng thay window.location.pathname khi đưa vào <Link to>). */
export const appPathname = (): string => splitLangPath(window.location.pathname).rest;

/** Nút chọn ngôn ngữ: nhớ lựa chọn rồi mở cùng trang ở địa chỉ của thứ tiếng mới (tải lại trang để router đổi basename). */
export function switchLang(next: Lang): void {
  try {
    localStorage.setItem(STORE_KEY, next);
  } catch {
    /* bỏ qua */
  }
  const { rest } = splitLangPath(window.location.pathname);
  const { search, hash } = window.location;
  window.location.assign(langPath(rest, next) + search + hash);
}

/** Gọi một lần lúc khởi động (main.tsx): nạp gói của thứ tiếng theo đường dẫn / lựa chọn lần trước. */
export function initLang(): void {
  const l = bootLang();
  if (l !== "vi") void setLang(l).catch(() => undefined);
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
