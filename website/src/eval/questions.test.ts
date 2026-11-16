import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { EVAL_EXPLAIN } from "./questions";
import { summarize, type EvalResults } from "./stats";

// Câu hỏi + đáp án ở migration 065; lời giải ở questions.ts → hai nơi phải cùng mã câu, cùng thứ tự.
const sql = readFileSync(new URL("../../supabase/migrations/065_eval_prepost.sql", import.meta.url), "utf8");
const rows = [...sql.matchAll(/\('([a-z0-9-]+)', (\d+), '((?:[^']|'')*)',\s*'(\[[^\]]*\])', (\d)\)/g)].map((m) => ({
  id: m[1],
  ord: Number(m[2]),
  prompt: m[3],
  choices: JSON.parse(m[4]) as string[],
  correct: Number(m[5]),
}));

describe("bộ câu đo hiệu quả", () => {
  it("10 câu, mã và thứ tự khớp lời giải", () => {
    expect(rows).toHaveLength(10);
    expect(rows.map((r) => r.ord)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(rows.map((r) => r.id)).toEqual(EVAL_EXPLAIN.map((e) => e.id));
  });

  it("mỗi câu 4 lựa chọn, đáp án hợp lệ, không dồn đáp án vào một vị trí", () => {
    for (const r of rows) {
      expect(r.choices).toHaveLength(4);
      expect(new Set(r.choices).size).toBe(4);
      expect(r.correct).toBeLessThan(r.choices.length);
    }
    const count = [0, 1, 2, 3].map((k) => rows.filter((r) => r.correct === k).length);
    expect(Math.max(...count)).toBeLessThanOrEqual(4);
  });

  it("mỗi câu có căn cứ (điều luật đã trích hoặc khuyến cáo trích nguyên văn) và trang học lại", () => {
    for (const e of EVAL_EXPLAIN) {
      expect(e.basis.length + (e.quote ? 1 : 0)).toBeGreaterThan(0);
      for (const b of e.basis) if ("law36" in b) expect(LAW36[b.law36], `${e.id} – ${b.law36}`).toBeDefined();
      expect(e.learn.to.startsWith("/")).toBe(true);
    }
  });
});

describe("tổng hợp trước – sau", () => {
  const base: EvalResults = {
    campaign: { id: "x", title: "8A", code: "123456", seats: 40, phase: "post", created_at: "2026-11-17T00:00:00Z" },
    questions: [],
    responses: [],
  };
  const resp = (phase: "pre" | "post", seat: number, score: number) => ({ phase, seat, score, total: 10, answers: [], at: "" });

  it("chỉ ghép bài cùng số thứ tự; em thiếu một bài không tính vào trung bình", () => {
    const s = summarize({
      ...base,
      responses: [resp("pre", 1, 4), resp("post", 1, 9), resp("pre", 2, 6), resp("post", 2, 6), resp("pre", 3, 8), resp("post", 4, 10)],
    });
    expect(s).toMatchObject({ preCount: 3, postCount: 3, paired: 2, preAvg: 50, postAvg: 75, improved: 1, same: 1, worse: 0 });
    expect(s.seats.map((x) => x.seat)).toEqual([1, 2, 3, 4]);
  });

  it("chưa có cặp nào → trung bình rỗng", () => {
    expect(summarize({ ...base, responses: [resp("pre", 1, 5)] })).toMatchObject({ paired: 0, preAvg: null, postAvg: null });
  });
});
