// Trích đoạn Luật Đường bộ / Luật Đường sắt (otherLaws.ts) phải khớp NGUYÊN VĂN tệp gốc do nhóm dự án cung cấp và nằm
// đúng điều, khoản, điểm ghi kèm. Thiếu tệp (ví dụ khi chỉ có thư mục website) thì bỏ qua.

import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cleanLawText as clean, lawParagraphs } from "../../scripts/law_docx.ts";
import { OTHER_LAWS, type OtherLawDoc } from "./otherLaws";

const FILE: Record<OtherLawDoc, string> = {
  LUAT35: fileURLToPath(new URL("../../../Doc/35_2024_QH15_588811.docx", import.meta.url)),
  LUAT118: fileURLToPath(new URL("../../../Doc/118_2025_QH15_682798.docx", import.meta.url)),
  LUAT95: fileURLToPath(new URL("../../../Doc/95_2025_QH15_622480.docx", import.meta.url)),
  LUAT_THUY: fileURLToPath(new URL("../../../Doc/56_VBHN-VPQH_698684.docx", import.meta.url)),
};

/** Bỏ ngoặc kép mở của đoạn văn bản được thay thế (“Điều 8. …) và số chú thích [n] của văn bản hợp nhất để so khớp. */
const unquote = (p: string) => p.replace(/^[“"]/, "").replace(/\[\d+\]/g, "");

describe.skipIf(!Object.values(FILE).every(existsSync))("trích đoạn Luật Đường bộ, Luật Đường sắt", () => {
  const paras = Object.fromEntries(Object.entries(FILE).map(([k, f]) => [k, existsSync(f) ? lawParagraphs(f).map(unquote) : []])) as Record<
    OtherLawDoc,
    string[]
  >;

  for (const [key, law] of Object.entries(OTHER_LAWS)) {
    it(`${key}: nguyên văn, đúng điều / khoản / điểm`, () => {
      const p = paras[law.doc];
      const n = Number(law.article.replace("Điều ", ""));
      const at = p.findIndex((x) => x.includes(clean(law.lines[0])));
      expect(at, `${key}: không thấy đoạn trích`).toBeGreaterThan(0);
      // Điều chứa đoạn trích: tiêu đề "Điều N." gần nhất phía trước
      let head = at;
      while (head > 0 && !/^Điều \d+\. /.test(p[head])) head--;
      expect(p[head].startsWith(`Điều ${n}. `), `${key}: thuộc ${p[head].slice(0, 40)}`).toBe(true);
      const d = law.clause.match(/điểm ([a-zđ])/)?.[1];
      const k = law.clause.match(/khoản (\d+)/)?.[1];
      if (d) {
        expect(p[at].startsWith(`${d}) `), `${key}: điểm ${d}`).toBe(true);
        let kh = at;
        while (kh > head && !/^\d+\. /.test(p[kh])) kh--;
        expect(p[kh].startsWith(`${k}. `), `${key}: khoản ${k}`).toBe(true);
      } else {
        expect(p[at].startsWith(`${k}. `), `${key}: khoản ${k}`).toBe(true);
      }
    });
  }
});
