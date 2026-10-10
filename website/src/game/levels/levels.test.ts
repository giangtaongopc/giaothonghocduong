// Kiểm tra cấu hình màn chơi ở client KHỚP bảng public.levels trong migration (server dùng để chặn điểm/thời gian).
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { LEVELS } from "./index";

const dir = fileURLToPath(new URL("../../../supabase/migrations/", import.meta.url));
const sql = readFileSync(`${dir}001_init.sql`, "utf8");
const migration2 = readFileSync(`${dir}002_teacher_safety.sql`, "utf8");

/** Các màn đang bật sau khi chạy lần lượt mọi migration: 002 bật đúng một màn, các migration sau mở thêm từng màn. */
function activeAfterMigrations(): string[] {
  const active = new Set<string>();
  const files = readdirSync(dir)
    .filter((f) => /^\d{3}_.*\.sql$/.test(f))
    .sort();
  for (const f of files) {
    const text = readFileSync(`${dir}${f}`, "utf8");
    const only = text.match(/update public\.levels set is_active = \(id = '([a-z-]+)'\);/);
    if (only) {
      active.clear();
      active.add(only[1]);
    }
    for (const m of text.matchAll(/update public\.levels set is_active = (true|false) where id = '([a-z-]+)';/g)) {
      if (m[1] === "true") active.add(m[2]);
      else active.delete(m[2]);
    }
  }
  return [...active].sort();
}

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

  it("chỉ các màn status = open được bật is_active (002 bật màn đầu tiên, các migration sau mở thêm)", () => {
    const open = LEVELS.filter((l) => l.status === "open")
      .map((l) => l.id)
      .sort();
    expect(migration2).toMatch(/update public\.levels set is_active = \(id = '([a-z-]+)'\);/);
    expect(activeAfterMigrations()).toEqual(open);
  });

  it("màn đang mở phải có câu hỏi củng cố và giải thích lỗi", () => {
    for (const l of LEVELS.filter((x) => x.status === "open")) {
      expect(l.quiz.length).toBeGreaterThan(0);
      expect(Object.keys(l.mistakeInfo).length).toBeGreaterThan(0);
    }
  });
});
