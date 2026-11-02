// Trích đoạn QCVN 2:2021/BKHCN (helmet.ts) phải khớp NGUYÊN VĂN tệp do nhóm dự án cung cấp (Doc/QCVN2_2021_BKHCN_919120.docx,
// chuyển từ .doc). TCVN 5756:2017 và hai thông tư là bản scan – không so tự động được, chỉ kiểm cấu trúc. Thiếu tệp thì bỏ qua.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cleanLawText as clean, lawParagraphs } from "../../scripts/law_docx.ts";
import { HEAD_SIZES, HELMET_PARTS, HELMET_STD, HELMET_TYPES, PARTS_OF, type StdExcerpt } from "./helmet";

const QCVN2 = fileURLToPath(new URL("../../../Doc/QCVN2_2021_BKHCN_919120.docx", import.meta.url));

describe.skipIf(!existsSync(QCVN2))("QCVN 2:2021/BKHCN – trích nguyên văn", () => {
  const paras = existsSync(QCVN2) ? lawParagraphs(QCVN2) : [];
  for (const [key, e] of Object.entries(HELMET_STD) as [string, StdExcerpt][]) {
    if (e.doc !== "QCVN2") continue;
    it(key, () => {
      for (const l of e.lines)
        expect(
          paras.some((p) => p.includes(clean(l))),
          `${key}: ${l.slice(0, 60)}`,
        ).toBe(true);
      // đoạn đầu nằm sau tiêu đề mục ghi kèm (mục x.y.z)
      const sec = e.ref.match(/mục ([\d.]+)/)?.[1];
      if (sec) {
        const head = paras.findIndex((p) => p.startsWith(`${sec}.`) || p.startsWith(`${sec} `));
        const at = paras.findIndex((p) => p.includes(clean(e.lines[0])));
        expect(head, `${key}: thấy mục ${sec}`).toBeGreaterThanOrEqual(0);
        expect(at - head, `${key}: đoạn trích ngay sau mục ${sec}`).toBeGreaterThanOrEqual(0);
        expect(at - head, `${key}: đoạn trích ngay sau mục ${sec}`).toBeLessThan(4);
      }
    });
  }
});

describe("dữ liệu chuyên đề mũ bảo hiểm", () => {
  it("bản scan có số trang; 9 cỡ đầu tăng dần 20 mm; mỗi loại mũ có đủ 4 bộ phận chính", () => {
    for (const e of Object.values(HELMET_STD) as StdExcerpt[]) if (e.doc !== "QCVN2") expect(e.page, e.ref).toBeGreaterThan(0);
    expect(HEAD_SIZES.map((s) => s.mm)).toEqual([460, 480, 500, 520, 540, 560, 580, 600, 620]);
    for (const t of HELMET_TYPES) for (const p of ["vo", "dem", "lot", "quai"] as const) expect(PARTS_OF[t.id]).toContain(p);
    for (const p of Object.values(HELMET_PARTS)) expect(HELMET_STD[p.basis]).toBeDefined();
  });
});
