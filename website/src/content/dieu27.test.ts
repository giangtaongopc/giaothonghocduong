// Điều 27 "Xe ưu tiên" dùng cho Phần 3 chế độ thi đấu phải khớp NGUYÊN VĂN tệp Luật 36/2024/QH15
// (Doc/36_2024_QH15_444251.docx). Thiếu tệp (chỉ có thư mục website) thì bỏ phần so khớp.

import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAW36_DOCX, articleParagraphs, cleanLawText, lawParagraphs } from "../../scripts/law_docx.ts";
import { dieu27Basis, dieu27Lines } from "@/contest/lawBasis";
import { contestBasisProblems } from "@/lib/contestBasis";
import { DIEU27_CLAUSES, DIEU27_TITLE, PRIORITY_LEVELS, PRIORITY_SIGNALS } from "./dieu27";

describe.skipIf(!existsSync(LAW36_DOCX))("Điều 27 khớp nguyên văn tệp luật", () => {
  const paras = existsSync(LAW36_DOCX) ? articleParagraphs(lawParagraphs(), 27) : [];

  it("đúng Điều 27 – Xe ưu tiên, đủ mọi đoạn theo đúng thứ tự", () => {
    expect(paras[0]).toBe(`Điều 27. ${DIEU27_TITLE}`);
    const rebuilt = DIEU27_CLAUSES.flatMap((k) => [`${k.no}. ${k.text}`, ...k.points.map((p) => `${p.letter}) ${p.text}`)]);
    expect(rebuilt.map(cleanLawText)).toEqual(paras.slice(1));
  });

  it("mỗi nhóm xe / màu đèn là một đoạn cắt nguyên văn của đúng điểm luật", () => {
    const k2 = DIEU27_CLAUSES.find((k) => k.no === 2)!;
    const k3 = DIEU27_CLAUSES.find((k) => k.no === 3)!;
    expect(PRIORITY_LEVELS.map((l) => l.point)).toEqual(["a", "b", "c", "d", "đ"]);
    for (const l of PRIORITY_LEVELS) {
      const text = k2.points.find((p) => p.letter === l.point)!.text;
      for (const g of l.groups) expect(text.includes(g), g).toBe(true);
    }
    for (const s of PRIORITY_SIGNALS) expect(k3.points.find((p) => p.letter === s.point)!.text).toContain(`có đèn nhấp nháy ${s.color}`);
  });

  it("trích đoạn căn cứ dựng sẵn gồm các đoạn có trong tệp luật", () => {
    for (const line of dieu27Lines(2, ["a", "b", "c", "d", "đ"])) expect(paras).toContain(cleanLawText(line));
    for (const line of dieu27Lines(3, ["b"])) expect(paras).toContain(cleanLawText(line));
  });
});

describe("căn cứ Điều 27 dựng sẵn", () => {
  it("đủ văn bản, điều, khoản, trích đoạn – chỉ còn thiếu ngày + người đối chiếu (thầy cô điền)", () => {
    const b = dieu27Basis(2, ["a", "c"]);
    expect(b).toMatchObject({ type: "law", article: "Điều 27", clause: "khoản 2, điểm a, c" });
    expect(b.excerpt?.split("\n")).toHaveLength(3);
    expect(contestBasisProblems(b, ["Xếp các xe theo thứ tự được đi trước"])).toEqual(["checked_date_missing", "reviewer_missing"]);
    expect(contestBasisProblems({ ...b, checked_date: "2026-10-12", reviewer: "Cô thử" }, [])).toEqual([]);
  });

  it("báo lỗi khi gọi khoản / điểm không có", () => {
    expect(() => dieu27Lines(9)).toThrow();
    expect(() => dieu27Lines(2, ["e"])).toThrow();
  });
});
