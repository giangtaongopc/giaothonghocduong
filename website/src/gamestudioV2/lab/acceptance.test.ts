import { describe, expect, it } from "vitest";
import { LAB_SLOTS, allItems, exportReviews, parseStoredReviews, summarize } from "./acceptance";
import { CLAUDE_REVIEW } from "./claudeReview";
import { CODEX_PROTOTYPES } from "./codex";

describe("bảng nghiệm thu /game-3d-lab", () => {
  it("mã mục không trùng và mỗi mục thuộc một ô bản mẫu có thật", () => {
    const items = allItems();
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    const slots = new Set(LAB_SLOTS.map((s) => s.id));
    for (const it of items) expect(slots.has(it.slot)).toBe(true);
  });

  it("đủ 15 hành động của đặc tả", () => {
    expect(allItems().filter((i) => /^a\d+$/.test(i.id))).toHaveLength(15);
  });

  it("đọc dữ liệu lưu: bỏ mã lạ, kết luận lạ, chuỗi hỏng", () => {
    expect(parseStoredReviews("không phải json")).toEqual({});
    const r = parseStoredReviews(JSON.stringify({ a1: { verdict: "dat", note: "ok" }, zz: { verdict: "dat" }, a2: { verdict: "tot" } }));
    expect(r).toEqual({ a1: { verdict: "dat", note: "ok" } });
  });

  it("tổng hợp + xuất văn bản", () => {
    const s = summarize({ a1: { verdict: "dat" }, a2: { verdict: "chua-dat" } });
    expect(s.dat).toBe(1);
    expect(s.chuaDat).toBe(1);
    expect(s.chua).toBe(s.total - 2);
    expect(exportReviews({ a1: { verdict: "dat", note: "mượt" } }, {})).toContain("Chủ dự án: Đạt – mượt");
  });

  it("phiếu Claude và bản mẫu Codex chỉ dùng mã có thật", () => {
    const ids = new Set(allItems().map((i) => i.id));
    for (const k of Object.keys(CLAUDE_REVIEW.items)) expect(ids.has(k)).toBe(true);
    const slots = new Set(LAB_SLOTS.map((s) => s.id));
    for (const p of CODEX_PROTOTYPES) expect(slots.has(p.slot)).toBe(true);
    // Codex không tự đánh "DAT" – chỉ chủ dự án duyệt
    for (const p of CODEX_PROTOTYPES) expect(p.status).not.toBe("DAT");
  });
});
