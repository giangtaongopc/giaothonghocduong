// Sinh danh mục điều / khoản / điểm Luật 36/2024/QH15 cho AI "Tình huống của bạn" (Edge situation-ai + trang web).
// Nguồn: Doc/36_2024_QH15_444251.docx, áp các chỗ sửa của Luật 118/2025/QH15 (Doc/118_2025_QH15_682798.docx, Điều 7,
// hiệu lực 01/07/2026). Chép NGUYÊN VĂN từng đoạn – AI chỉ chọn mã, web hiện chữ từ tệp này.
// Phạm vi: Điều 9 (hành vi bị nghiêm cấm), Chương II Quy tắc giao thông (Điều 10–33), Điều 59 (tuổi người lái xe).
// Chạy: npx tsx scripts/law36_rules.ts  →  supabase/functions/_shared/law36Rules.json (test law36Rules.test.ts kiểm lại).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { promptText, type RuleUnit } from "../supabase/functions/_shared/law36Prompt.ts";
import { lawParagraphs } from "./law_docx.ts";

export const LAW118_DOCX = fileURLToPath(new URL("../../Doc/118_2025_QH15_682798.docx", import.meta.url));
export const OUT = fileURLToPath(new URL("../supabase/functions/_shared/law36Rules.json", import.meta.url));
export const ARTICLES = [9, ...Array.from({ length: 24 }, (_, i) => 10 + i), 59];
const AMENDED = "Luật 118/2025/QH15 sửa đổi, hiệu lực từ 01/07/2026";

/** Chỗ sửa của Luật 118/2025 trong phạm vi: câu dẫn trong Luật 118 → điều + khoản bị thay. */
const PATCHES = [
  { lead: "Sửa đổi, bổ sung khoản 18 và bổ sung khoản 18a vào sau khoản 18 Điều 9 như sau:", article: 9, khoan: null },
  { lead: "Sửa đổi, bổ sung khoản 3 Điều 10 như sau:", article: 10, khoan: null },
  { lead: "Sửa đổi, bổ sung điểm a và điểm b khoản 3 Điều 27 như sau:", article: 27, khoan: "3" },
] as const;

const KHOAN = /^(\d+[a-z]?)\. /;
const DIEM = /^([a-zđ])\) /;
const letter = (d: string) => (d === "đ" ? "DD" : d.toUpperCase());
const unquote = (p: string) => p.replace(/^“\s*/, "").replace(/”\s*[.;]?$/, "");

/** Đoạn thay thế (đã bỏ ngoặc kép) của một câu dẫn trong Luật 118. */
function replacement(p118: readonly string[], lead: string): string[] {
  const s7 = p118.findIndex((p) => p.startsWith("Điều 7. Sửa đổi, bổ sung một số điều của Luật Trật tự, an toàn giao thông đường bộ"));
  const e7 = p118.findIndex((p, i) => i > s7 && /^Điều 8\./.test(p));
  const at = s7 < 0 ? -1 : p118.findIndex((p, i) => i > s7 && i < e7 && p.endsWith(lead));
  if (at < 0) throw new Error(`Không thấy câu dẫn trong Luật 118: ${lead}`);
  const out: string[] = [];
  for (const p of p118.slice(at + 1)) {
    out.push(unquote(p));
    if (/”\s*[.;]?$/.test(p)) break;
  }
  return out;
}

function articleParas(paras: readonly string[], n: number): string[] {
  const start = paras.findIndex((p) => p.startsWith(`Điều ${n}. `));
  if (start < 0) throw new Error(`Không thấy Điều ${n}`);
  const out = [paras[start]];
  for (const p of paras.slice(start + 1)) {
    if (/^(Điều \d+\.|Chương [IVXLC]+\b|Mục \d+\b)/.test(p)) break;
    out.push(p);
  }
  return out;
}

/** Thay đoạn theo Luật 118: đoạn mới "18." / "3." thay khoản cùng số (kèm điểm của nó nếu có); "a)" thay điểm trong khoản. */
function applyPatch(body: string[], rep: string[], khoan: string | null): Set<string> {
  const touched = new Set<string>();
  for (const r of rep) {
    const k = r.match(KHOAN)?.[1];
    if (k && !khoan) {
      const i = body.findIndex((p) => p.startsWith(`${k}. `));
      if (i >= 0) {
        let j = i + 1;
        while (j < body.length && !KHOAN.test(body[j])) j++;
        body.splice(i, j - i, r);
      } else {
        // khoản mới (vd 18a) – chèn sau khoản đứng trước nó
        const prev = body.findIndex((p) => p.startsWith(`${k.replace(/[a-z]$/, "")}. `));
        let j = prev + 1;
        while (j < body.length && !KHOAN.test(body[j])) j++;
        body.splice(j, 0, r);
      }
      touched.add(`K${k.toUpperCase()}`);
      continue;
    }
    const d = r.match(DIEM)?.[1];
    if (d && khoan) {
      const s = body.findIndex((p) => p.startsWith(`${khoan}. `));
      const i = body.findIndex((p, x) => x > s && p.startsWith(`${d}) `));
      if (s < 0 || i < 0) throw new Error(`Không thấy điểm ${d} khoản ${khoan}`);
      body[i] = r;
      touched.add(`K${khoan}_${letter(d)}`);
      continue;
    }
    throw new Error(`Đoạn sửa không rõ vị trí: ${r.slice(0, 60)}`);
  }
  return touched;
}

export function buildRules(paras: readonly string[], p118: readonly string[]): Record<string, RuleUnit> {
  const units: Record<string, RuleUnit> = {};
  for (const n of ARTICLES) {
    const [head, ...body] = articleParas(paras, n);
    const title = head.replace(/^Điều \d+\.\s*/, "");
    const touched = new Set<string>();
    for (const p of PATCHES.filter((x) => x.article === n)) for (const t of applyPatch(body, replacement(p118, p.lead), p.khoan)) touched.add(t);
    const article = `Điều ${n}`;
    const intro: string[] = [];
    let i = 0;
    while (i < body.length && !KHOAN.test(body[i])) intro.push(body[i++]);
    if (intro.length) units[`D${n}_DAN`] = { article, clause: "đoạn mở đầu", title, lines: intro };
    while (i < body.length) {
      const k = body[i].match(KHOAN)![1];
      const kId = `D${n}_K${k.toUpperCase()}`;
      const lead = body[i].replace(KHOAN, "");
      const all = [lead];
      i++;
      let cur: { id: string; lines: string[]; d: string } | null = null;
      const points: { id: string; lines: string[]; d: string }[] = [];
      while (i < body.length && !KHOAN.test(body[i])) {
        const p = body[i++];
        all.push(p);
        const d = p.match(DIEM)?.[1];
        if (d) points.push((cur = { id: `${kId}_${letter(d)}`, lines: [p], d }));
        else if (cur) cur.lines.push(p);
      }
      const amendedK = touched.has(`K${k.toUpperCase()}`) || points.some((pt) => touched.has(`K${k}_${letter(pt.d)}`));
      units[kId] = { article, clause: `khoản ${k}`, title, lines: all, ...(amendedK ? { amended: AMENDED } : {}) };
      for (const pt of points) {
        units[pt.id] = {
          article,
          clause: `khoản ${k}, điểm ${pt.d}`,
          title,
          lines: [lead, ...pt.lines],
          ...(touched.has(`K${k}_${letter(pt.d)}`) || touched.has(`K${k.toUpperCase()}`) ? { amended: AMENDED } : {}),
        };
      }
    }
  }
  return units;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const units = buildRules(lawParagraphs(), lawParagraphs(LAW118_DOCX));
  writeFileSync(OUT, JSON.stringify({ source: "Luật 36/2024/QH15 (Điều 9, 10–33, 59), đã áp Luật 118/2025/QH15", units }, null, 1) + "\n");
  console.log(Object.keys(units).length, "mục;", promptText(units).length, "ký tự gửi AI");
}
