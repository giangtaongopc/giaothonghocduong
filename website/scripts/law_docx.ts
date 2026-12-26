// Đọc các đoạn văn bản của tệp luật .docx (word/document.xml) – dùng chung cho script trích nguyên văn và test so khớp.
// Chỉ dùng trong Node (script, test) – không đóng gói ra website.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { strFromU8, unzipSync } from "three/examples/jsm/libs/fflate.module.js";

/** Tệp Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 do nhóm dự án cung cấp (nằm cùng repo). */
export const LAW36_DOCX = fileURLToPath(new URL("../../Doc/36_2024_QH15_444251.docx", import.meta.url));

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Chuẩn hoá để so khớp: NFC, gộp khoảng trắng. */
export const cleanLawText = (t: string) => t.normalize("NFC").replace(/\s+/g, " ").trim();

/** Các đoạn (paragraph) khác rỗng của tệp docx, theo đúng thứ tự. */
export function lawParagraphs(path: string = LAW36_DOCX): string[] {
  return mucWord(path, "word/document.xml")
    .split(/<w:p[ >]/)
    .slice(1)
    .map((p) => {
      let text = "";
      for (const m of p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>/g)) text += m[1] ?? " ";
      return cleanLawText(text.replace(/&(\w+);/g, (_, e: string) => ENTITIES[e] ?? `&${e};`));
    })
    .filter(Boolean);
}

/** Tệp Word của văn bản: trong Doc/, không có thì ở thư mục văn bản luật tải thêm. */
export function tepWord(ten: string): string {
  const o = ["Doc", "Văn bản luật update"].map((t) => fileURLToPath(new URL(`../../${t}/${ten}`, import.meta.url)));
  return o.find((p) => existsSync(p)) ?? o[0];
}

/** Một mục trong tệp Word (tệp của Công báo đặt tên mục bằng dấu "\\"). */
export function mucWord(path: string, muc: string): string {
  const zip = unzipSync(new Uint8Array(readFileSync(path)));
  const k = Object.keys(zip).find((x) => x.replaceAll("\\", "/") === muc);
  if (!k) throw new Error(`${path}: không có ${muc}`);
  return strFromU8(zip[k]);
}

export type OBang = string | { t: string; cot?: number; hang?: number };
/** Một khối của văn bản: đoạn chữ hoặc bảng. */
export type Khoi = string | OBang[][];

/** Như lawParagraphs nhưng giữ bảng thành hàng – ô và ghi số chú thích cuối trang dạng [n]; bỏ chữ trong khung vẽ (chữ ký số). */
export function khoiVanBan(path: string): Khoi[] {
  const xml = mucWord(path, "word/document.xml")
    .replace(/<mc:AlternateContent>[\s\S]*?<\/mc:AlternateContent>/g, "")
    .replace(/<w:pict[ >][\s\S]*?<\/w:pict>/g, "");
  let chuThich = 0;
  const chu = (x: string) => {
    let t = "";
    for (const m of x.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>|<w:footnoteReference\b[^>]*\/>/g))
      t += m[0].startsWith("<w:footnote") ? `[${++chuThich}]` : (m[1] ?? " ");
    return cleanLawText(t.replace(/&(\w+);/g, (_, e: string) => ENTITIES[e] ?? `&${e};`));
  };
  const doan = (x: string) =>
    x
      .split(/<w:p[ >]/)
      .slice(1)
      .map(chu)
      .filter(Boolean);
  const bang = (x: string): OBang[][] => {
    const mo = new Map<number, { t: string; cot?: number; hang?: number }>();
    return x
      .split(/<w:tr[ >]/)
      .slice(1)
      .map((tr) => {
        let c = 0;
        const hang: { t: string; cot?: number; hang?: number }[] = [];
        for (const tc of tr.split("<w:tc>").slice(1)) {
          const cot = Number(tc.match(/<w:gridSpan w:val="(\d+)"/)?.[1] ?? 1);
          const noi = tc.match(/<w:vMerge(?: w:val="(\w+)")?\/>/);
          const tren = mo.get(c);
          if (noi && noi[1] !== "restart" && tren) tren.hang = (tren.hang ?? 1) + 1;
          else {
            const o = { t: doan(tc).join(" "), ...(cot > 1 && { cot }) };
            hang.push(o);
            if (noi) mo.set(c, o);
          }
          if (!noi) mo.delete(c);
          c += cot;
        }
        return hang;
      })
      .map((h) => h.map((o) => (o.cot || o.hang ? o : o.t)));
  };
  const out: Khoi[] = [];
  let cuoi = 0;
  for (const m of xml.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>/g)) {
    out.push(...doan(xml.slice(cuoi, m.index)), bang(m[0]));
    cuoi = m.index + m[0].length;
  }
  out.push(...doan(xml.slice(cuoi)));
  return out;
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
