// Sinh src/content/dieu27.ts: trích NGUYÊN VĂN Điều 27 "Xe ưu tiên" của Luật 36/2024/QH15 bản đang áp dụng (đã sửa theo Luật
// 118/2025/QH15, hiệu lực 01/7/2026) từ src/vanBanLuat/data/luat-36-2024.json.
// Chạy: node --experimental-strip-types scripts/gen_dieu27.ts
// Không viết tay nội dung luật: mọi chuỗi trong tệp sinh ra là đoạn (hoặc phần cắt theo dấu ";") của văn bản gốc.
// Test src/content/dieu27.test.ts so khớp lại từng chữ với kho văn bản luật.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { articleParagraphs, law36Paragraphs } from "./law_docx.ts";

const OUT = fileURLToPath(new URL("../src/content/dieu27.ts", import.meta.url));

interface Clause {
  no: number;
  text: string;
  points: { letter: string; text: string }[];
}

function parse(paras: string[]): { title: string; clauses: Clause[] } {
  const [head, ...rest] = paras;
  const title = head.replace(/^Điều 27\.\s*/, "");
  const clauses: Clause[] = [];
  for (const p of rest) {
    const k = p.match(/^(\d+)\.\s+(.*)$/);
    const d = p.match(/^([a-zđ])\)\s+(.*)$/);
    if (k) clauses.push({ no: Number(k[1]), text: k[2], points: [] });
    else if (d && clauses.length > 0) clauses[clauses.length - 1].points.push({ letter: d[1], text: d[2] });
    else throw new Error(`Đoạn không nhận dạng được: ${p.slice(0, 60)}`);
  }
  return { title, clauses };
}

/** Bỏ dấu ";" hoặc "." ở cuối điểm, tách các nhóm xe theo dấu ";" của nguyên văn. */
function groups(text: string): string[] {
  return text
    .replace(/[;.]\s*$/, "")
    .split(/;\s+/)
    .map((g) => g.trim())
    .filter(Boolean);
}

function main(): void {
  const paras = articleParagraphs(law36Paragraphs(), 27);
  if (paras.length === 0) throw new Error("Không tìm thấy Điều 27 trong tệp luật.");
  const { title, clauses } = parse(paras);
  const k2 = clauses.find((c) => c.no === 2);
  const k3 = clauses.find((c) => c.no === 3);
  if (!k2 || k2.points.length !== 5 || !k3) throw new Error("Cấu trúc Điều 27 khác dự kiến (khoản 2 phải có 5 điểm a–đ).");

  const levels = k2.points.map((p, i) => ({ level: i + 1, point: p.letter, groups: groups(p.text) }));
  const signals = k3.points.map((p) => {
    const color = p.text.match(/có đèn nhấp nháy (màu [^;.]+)[;.]?$/)?.[1];
    if (!color) throw new Error(`Không tách được màu đèn ở khoản 3 điểm ${p.letter}`);
    return { point: p.letter, color };
  });

  const json = (x: unknown) => JSON.stringify(x, null, 2);
  const out = `// TỰ SINH bởi scripts/gen_dieu27.ts từ src/vanBanLuat/data/luat-36-2024.json (đã sửa theo Luật 118/2025/QH15) – KHÔNG sửa tay.
// Điều 27 "Xe ưu tiên", Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 – trích nguyên văn từng đoạn.
// Test dieu27.test.ts so khớp từng chữ với kho văn bản luật. Dùng cho Phần 3 chế độ thi đấu (thứ tự & chức năng xe ưu tiên).

export const DIEU27_DOCUMENT = "Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15";
export const DIEU27_ARTICLE = "Điều 27";
export const DIEU27_TITLE = ${JSON.stringify(title)};

export interface Dieu27Clause {
  /** Số khoản. */
  no: number;
  /** Nguyên văn khoản (đã bỏ số thứ tự "2. "). */
  text: string;
  /** Các điểm a), b)… – nguyên văn, đã bỏ chữ cái đầu. */
  points: readonly { letter: string; text: string }[];
}

export const DIEU27_CLAUSES: readonly Dieu27Clause[] = ${json(clauses)};

/**
 * Thứ tự ưu tiên khi qua đường giao nhau (khoản 2): mức 1 = được đi trước nhất.
 * Mỗi điểm có thể gồm nhiều nhóm xe CÙNG mức – tách theo dấu ";" của nguyên văn.
 */
export const PRIORITY_LEVELS: readonly { level: number; point: string; groups: readonly string[] }[] = ${json(levels)};

/** Màu tín hiệu đèn ưu tiên (khoản 3) – cụm "màu …" lấy nguyên văn từ cuối mỗi điểm. */
export const PRIORITY_SIGNALS: readonly { point: string; color: string }[] = ${json(signals)};
`;
  writeFileSync(OUT, out, "utf8");
  console.log(`Đã ghi ${OUT}: ${clauses.length} khoản, ${levels.length} mức ưu tiên, ${signals.length} màu đèn.`);
}

main();
