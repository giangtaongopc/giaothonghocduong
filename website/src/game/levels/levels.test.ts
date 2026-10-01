// Kiểm tra cấu hình màn chơi ở client KHỚP bảng public.levels trong migration (server dùng để chặn điểm/thời gian).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LEVELS } from "./index";

const sql = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/001_init.sql", import.meta.url)), "utf8");
const migration2 = readFileSync(fileURLToPath(new URL("../../../supabase/migrations/002_teacher_safety.sql", import.meta.url)), "utf8");

const rows = new Map<string, { max: number; min: number; maxDur: number }>();
for (const m of sql.matchAll(/\('([a-z-]+)',\s*'[^']*',\s*(\d+),\s*(\d+),\s*(\d+),\s*\d+\)/g)) {
  rows.set(m[1], { max: Number(m[2]), min: Number(m[3]), maxDur: Number(m[4]) });
}

describe("cấu hình màn khớp database", () => {
  for (const l of LEVELS) {
    it(`${l.id}: max_score / min / max duration khớp`, () => {
      const r = rows.get(l.id);
      expect(r, `thiếu dòng ${l.id} trong 001_init.sql`).toBeDefined();
      expect(r).toEqual({ max: l.maxScore, min: l.minDurationSec, maxDur: l.maxDurationSec });
    });
  }

  it("chỉ các màn status = open được bật is_active ở migration 002", () => {
    const open = LEVELS.filter((l) => l.status === "open").map((l) => l.id);
    const m = migration2.match(/update public\.levels set is_active = \(id = '([a-z-]+)'\);/);
    expect(m).not.toBeNull();
    expect(open).toEqual([m![1]]);
  });

  it("màn đang mở phải có câu hỏi củng cố và giải thích lỗi", () => {
    for (const l of LEVELS.filter((x) => x.status === "open")) {
      expect(l.quiz.length).toBeGreaterThan(0);
      expect(Object.keys(l.mistakeInfo).length).toBeGreaterThan(0);
    }
  });
});
