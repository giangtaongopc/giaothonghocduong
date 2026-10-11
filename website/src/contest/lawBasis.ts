// Căn cứ dựng sẵn từ nguyên văn Điều 27 (Luật 36/2024/QH15) – nút "Chèn căn cứ Điều 27" ở dashboard.
// Trích đoạn ghép từ các đoạn NGUYÊN VĂN của src/content/dieu27.ts (test dieu27.test.ts so khớp với tệp gốc).
// Ngày đối chiếu + người đối chiếu để trống: thầy cô điền sau khi tự đối chiếu văn bản gốc (thiếu thì không duyệt được).

import { DIEU27_ARTICLE, DIEU27_CLAUSES, DIEU27_DOCUMENT } from "@/content/dieu27";
import type { ContestBasis } from "@/lib/contestBasis";

/** Các đoạn nguyên văn của khoản (và điểm) – đúng như trong tệp luật, kể cả số thứ tự "2. ", "b) ". */
export function dieu27Lines(clause: number, points: readonly string[] = []): string[] {
  const k = DIEU27_CLAUSES.find((c) => c.no === clause);
  if (!k) throw new Error(`Điều 27 không có khoản ${clause}`);
  const lines = [`${k.no}. ${k.text}`];
  for (const letter of points) {
    const p = k.points.find((x) => x.letter === letter);
    if (!p) throw new Error(`Khoản ${clause} Điều 27 không có điểm ${letter}`);
    lines.push(`${p.letter}) ${p.text}`);
  }
  return lines;
}

export function dieu27Basis(clause: number, points: readonly string[] = []): ContestBasis {
  const where = points.length > 0 ? `khoản ${clause}, điểm ${points.join(", ")}` : `khoản ${clause}`;
  return {
    type: "law",
    document: DIEU27_DOCUMENT,
    article: DIEU27_ARTICLE,
    clause: where,
    excerpt: dieu27Lines(clause, points).join("\n"),
  };
}
