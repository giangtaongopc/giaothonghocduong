// GĐ5 – Căn cứ pháp lý của lời giải thích lỗi: mọi mã lỗi của chế độ lái có mục trong feedback.json, và script
// check_content_basis (chạy trong bước build) bắt đúng các trường hợp phải chặn.

import { describe, expect, it } from "vitest";
import { checkFeedback, checkFeedbackFile } from "../../scripts/check_content_basis.ts";
import { DRIVE_CODES } from "@/game/logic/scoring";
import { basisLine, FEEDBACK, type Basis } from "./feedback";

const SAFETY: Basis = {
  type: "safety_skill",
  document: null,
  issuer: null,
  article: null,
  clause: null,
  excerpt: null,
  url: null,
  checked_date: "2026-10-04",
  reviewer: "Thầy cô",
};

const item = (over: Record<string, unknown>) => ({ code: "SOME_CODE", title: "Tiêu đề", text: "Giải thích thân thiện.", basis: SAFETY, ...over });
const errorsOf = (items: unknown[]) => checkFeedback({ items }).filter((i) => i.level === "error");

describe("feedback.json", () => {
  it("mỗi mã lỗi của chế độ lái có đúng một mục giải thích", () => {
    for (const c of DRIVE_CODES) expect(FEEDBACK[c], c).toBeDefined();
    expect(Object.keys(FEEDBACK).sort()).toEqual([...DRIVE_CODES].sort());
  });

  it("tệp thật: đạt kiểm tra căn cứ (không còn lỗi chặn build)", () => {
    expect(checkFeedbackFile().filter((i) => i.level === "error")).toEqual([]);
  });

  it("các lỗi về chuyển làn, đèn tín hiệu, chuyển hướng có căn cứ Luật 36/2024/QH15 kèm trích đoạn", () => {
    const expected: Record<string, [string, string]> = {
      LANE_CHANGE_NO_SIGNAL: ["Điều 13", "khoản 2"],
      LANE_CHANGE_UNSAFE: ["Điều 13", "khoản 2"],
      RED_LIGHT: ["Điều 11", "khoản 4, điểm c"],
      YELLOW_LIGHT: ["Điều 11", "khoản 4, điểm b"],
      TURN_WITH_BIKE_RIGHT: ["Điều 15", "khoản 3"],
      HARSH_STEERING: ["Điều 15", "khoản 2"],
    };
    for (const [code, [article, clause]] of Object.entries(expected)) {
      const b = FEEDBACK[code as keyof typeof FEEDBACK]?.basis;
      expect(b?.type, code).toBe("law");
      expect(b?.document, code).toContain("36/2024/QH15");
      expect([b?.article, b?.clause], code).toEqual([article, clause]);
      expect((b?.excerpt ?? "").length, code).toBeGreaterThan(20);
    }
    expect(FEEDBACK.RED_LIGHT?.basis?.excerpt).toBe("Tín hiệu đèn màu đỏ là cấm đi.");
    expect(FEEDBACK.LANE_CHANGE_NO_SIGNAL?.basis?.excerpt).toContain("khi chuyển làn đường phải có tín hiệu báo trước");
  });

  it("dòng 'Căn cứ' chỉ hiện với luật / khuyến cáo chính thức", () => {
    expect(basisLine(SAFETY)).toBeNull();
    expect(basisLine(null)).toBeNull();
    expect(basisLine({ ...SAFETY, type: "law", document: "Văn bản A", article: "Điều 1", clause: "khoản 2" })).toBe("Căn cứ: Văn bản A, Điều 1, khoản 2");
    expect(basisLine({ ...SAFETY, type: "official_advice", document: "Khuyến cáo B", issuer: "Cơ quan C", url: "https://example.org" })).toBe(
      "Căn cứ: Khuyến cáo B – Cơ quan C",
    );
  });
});

describe("check_content_basis", () => {
  it("mục hợp lệ: không có lỗi", () => {
    expect(errorsOf([item({})])).toEqual([]);
    expect(
      errorsOf([item({ code: "A_LAW", basis: { ...SAFETY, type: "law", document: "Văn bản A", article: "Điều 1", excerpt: "Trích đoạn." } })]),
    ).toEqual([]);
  });

  it("thiếu basis → lỗi", () => {
    expect(errorsOf([item({ basis: null })]).map((e) => e.message)).toContain("Thiếu căn cứ (basis).");
    expect(errorsOf([item({ basis: undefined })]).length).toBeGreaterThan(0);
  });

  it("mục 'law' thiếu văn bản hoặc điều → lỗi", () => {
    expect(errorsOf([item({ basis: { ...SAFETY, type: "law", document: "Văn bản A" } })]).length).toBe(1);
    expect(errorsOf([item({ basis: { ...SAFETY, type: "law", article: "Điều 13" } })]).length).toBe(1);
  });

  it("mục 'official_advice' thiếu cơ quan hoặc đường dẫn https → lỗi", () => {
    expect(errorsOf([item({ basis: { ...SAFETY, type: "official_advice", issuer: "Cơ quan C" } })]).length).toBe(1);
    expect(errorsOf([item({ basis: { ...SAFETY, type: "official_advice", issuer: "Cơ quan C", url: "www.example.org" } })]).length).toBe(1);
  });

  it("mục 'safety_skill' dùng chữ luật / quy định / phạt → lỗi", () => {
    for (const text of ["Theo luật thì phải dừng.", "Quy định yêu cầu bật xi nhan.", "Bạn sẽ bị phạt."]) {
      expect(errorsOf([item({ text })]).length, text).toBeGreaterThan(0);
    }
    // Chữ gần giống nhưng khác nghĩa thì không sao
    expect(errorsOf([item({ text: "Hãy phanh sớm và nhìn gương." })])).toEqual([]);
  });

  it('còn chữ "TODO" hoặc có mức phạt tiền → lỗi', () => {
    expect(errorsOf([item({ text: "TODO: CẦN CĂN CỨ" })]).length).toBeGreaterThan(0);
    expect(errorsOf([item({ basis: { ...SAFETY, type: "law", document: "A", article: "Điều 1", excerpt: "Phạt tiền từ 400.000 đồng" } })]).length).toBe(1);
    expect(errorsOf([item({ basis: { ...SAFETY, type: "law", document: "A", article: "Điều 1", excerpt: "mức 600.000đ" } })]).length).toBe(1);
  });

  it("mã trùng / sai dạng, ngày đối chiếu sai dạng → lỗi", () => {
    expect(errorsOf([item({}), item({})]).map((e) => e.message)).toContain("Mã bị trùng.");
    expect(errorsOf([item({ code: "sai-ma" })]).length).toBe(1);
    expect(errorsOf([item({ basis: { ...SAFETY, checked_date: "04/10/2026" } })]).length).toBe(1);
  });
});
