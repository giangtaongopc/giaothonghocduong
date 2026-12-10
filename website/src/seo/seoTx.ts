// Dịch lúc BUILD cho HTML xuất sẵn theo thứ tiếng (GĐ4 – SEO): gộp mọi từ điển theo câu của một thứ tiếng (src/i18n/dict/<tiếng>/*.ts,
// khu vực `seo` ưu tiên trước) + gói giao diện (chính sách dữ liệu). Chỉ dùng trong src/seo/pages.ts (SSR lúc build) – nạp sẵn
// mọi từ điển nên KHÔNG nhập tệp này từ mã chạy trên trình duyệt.
import { fill, type Lang, type Pack } from "@/i18n";
import { VI } from "@/i18n/vi";
import type { Dict, Tx } from "@/i18n/tx";

const DICTS = import.meta.glob<{ default: Dict }>("../i18n/dict/*/*.ts", { eager: true });
const PACKS = import.meta.glob<{ default: Pack }>("../i18n/locales/*.ts", { eager: true });

/** Từ điển gộp của một thứ tiếng: câu tiếng Việt → bản dịch (khu vực seo đè lên các khu vực khác). */
function merged(lang: Exclude<Lang, "vi">): Dict {
  const out: Record<string, string> = {};
  let seo: Dict = {};
  for (const [file, m] of Object.entries(DICTS)) {
    const [, l, area] = /dict\/(\w+)\/(\w+)\.ts$/.exec(file) ?? [];
    if (l !== lang) continue;
    if (area === "seo") seo = m.default;
    else Object.assign(out, m.default);
  }
  return Object.assign(out, seo);
}

/** Hàm dịch cho một thứ tiếng (tiếng Việt: giữ nguyên). Câu chưa có bản dịch giữ tiếng Việt. */
export function seoTx(lang: Lang): Tx {
  if (lang === "vi") return (s, vars) => fill(s, vars);
  const d = merged(lang);
  return (s, vars) => fill(d[s] ?? s, vars);
}

/** Gói giao diện (chính sách dữ liệu, điều khoản) của một thứ tiếng. */
export function seoPack(lang: Lang): Pack {
  if (lang === "vi") return VI;
  return Object.entries(PACKS).find(([f]) => f.endsWith(`/${lang}.ts`))?.[1].default ?? VI;
}
