// Đọc các đoạn văn bản của tệp luật .docx (word/document.xml) – dùng chung cho script trích nguyên văn và test so khớp.
// Chỉ dùng trong Node (script, test) – không đóng gói ra website.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { strFromU8, unzipSync } from "three/examples/jsm/libs/fflate.module.js";

/** Tệp Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 do nhóm dự án cung cấp (nằm cùng repo). */
export const LAW36_DOCX = fileURLToPath(new URL("../../Doc/36_2024_QH15_444251.docx", import.meta.url));

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Chuẩn hoá để so khớp: NFC, gộp khoảng trắng. */
export const cleanLawText = (t: string) => t.normalize("NFC").replace(/\s+/g, " ").trim();

/** Các đoạn (paragraph) khác rỗng của tệp docx, theo đúng thứ tự. */
export function lawParagraphs(path: string = LAW36_DOCX): string[] {
  const zip = unzipSync(new Uint8Array(readFileSync(path)));
  const xml = strFromU8(zip["word/document.xml"]);
  return xml
    .split(/<w:p[ >]/)
    .slice(1)
    .map((p) => {
      let text = "";
      for (const m of p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>/g)) text += m[1] ?? " ";
      return cleanLawText(text.replace(/&(\w+);/g, (_, e: string) => ENTITIES[e] ?? `&${e};`));
    })
    .filter(Boolean);
}

/** Luật 36/2024/QH15 bản ĐANG ÁP DỤNG (đã ghép Điều 7 Luật 118/2025/QH15) – sinh bởi scripts/gen_van_ban_luat.ts. */
const LUAT36_JSON = new URL("../src/vanBanLuat/data/luat-36-2024.json", import.meta.url);

/** Các đoạn của Luật 36 bản đang áp dụng, cùng dạng với lawParagraphs ("Điều 27. Xe ưu tiên", "1. …", "a) …"). */
export function law36Paragraphs(): string[] {
  const vb = JSON.parse(readFileSync(LUAT36_JSON, "utf8")) as { chuong: { dieu: { so: string; ten: string; doan: { t: string }[] }[] }[] };
  return vb.chuong.flatMap((c) => c.dieu).flatMap((d) => [`Điều ${d.so}. ${d.ten}`, ...d.doan.map((x) => x.t)].map(cleanLawText));
}

/** Các đoạn của một Điều: từ tiêu đề "Điều N. …" tới trước Điều / Chương / Mục kế tiếp. */
export function articleParagraphs(paras: readonly string[], n: number): string[] {
  const start = paras.findIndex((p) => p.startsWith(`Điều ${n}. `));
  if (start < 0) return [];
  const out = [paras[start]];
  for (const p of paras.slice(start + 1)) {
    if (/^(Điều \d+\.|Chương [IVXLC]+\b|Mục \d+\b)/.test(p)) break;
    out.push(p);
  }
  return out;
}
