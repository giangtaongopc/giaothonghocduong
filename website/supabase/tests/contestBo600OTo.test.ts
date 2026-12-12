// Migration 080: nạp đủ bộ 600 câu – 135 câu ô tô mang nhãn 'o-to'.
// Học sinh mặc định KHÔNG gặp câu ô tô (Chơi nhanh, gợi ý bộ đề, lấy ngẫu nhiên không chọn nhãn);
// giáo viên chọn nhãn 'o-to' thì mới lấy được; nhãn không thành huy hiệu chủ đề. Dữ liệu ở đây là dữ liệu THỬ.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const IP = { "cf-connecting-ip": "203.0.113.9" };
const OTO = new Set<string>();
let teacher: Who;

async function call(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params, { headers: IP });
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}

beforeAll(async () => {
  db = await TestDb.create();
  teacher = { id: await db.user("t1@x.vn", "teacher", "Cô Một"), aal: "aal1" };
  const opts = JSON.stringify([
    { id: "a", text: "Sai" },
    { id: "b", text: "Đúng" },
  ]);
  const basis = '{"type":"recommendation","document":"Bộ 600 câu thử","article":"Câu 1","excerpt":"Trích","checked_date":"2026-12-12","reviewer":"Cô"}';
  await db.su("set session_replication_role = replica");
  try {
    // mỗi phần 1, 2, 4: 12 câu thường + 12 câu ô tô
    for (const [part, kind] of [
      [1, "sign_full"],
      [2, "situation"],
      [4, "safety_image"],
    ] as const) {
      for (let k = 1; k <= 24; k++) {
        const oto = k > 12;
        const [r] = await db.su<{ id: string }>(
          `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, read_sec, answer_sec, tags)
           values ($1, $2, $3, $4, '{"choice":"b"}', 'Giải thích', $5, 'approved', 2, 10, $6) returning id`,
          [part, kind, `P${part} câu ${k}`, opts, basis, oto ? ["bo-600", "o-to"] : ["bo-600"]],
        );
        if (oto) OTO.add(r.id);
      }
    }
  } finally {
    await db.su("set session_replication_role = origin");
  }
}, 120_000);

describe("nhãn Ô tô", () => {
  it("nhãn 'o-to' đã có, không phải khu vực, không thành huy hiệu chủ đề", async () => {
    const [t] = await db.su<{ is_area: boolean }>("select is_area from public.contest_tags where slug = 'o-to'");
    expect(t).toEqual({ is_area: false });
    const [s] = await db.su<{ skip: string[] }>("select public.badge_skip_tags() as skip");
    expect(s.skip).toContain("o-to");
  });
});

describe("học sinh không gặp câu ô tô", () => {
  it("danh mục Chơi nhanh không đếm câu ô tô", async () => {
    const c = await call("anon", "select public.quick_catalog()");
    const n = Object.fromEntries(c.modes.map((x: Json) => [x.mode, x.count]));
    expect(n.sign).toBe(12);
    expect(n.situation).toBeGreaterThanOrEqual(12);
    expect(n.knowledge).toBe(12);
  });

  it("chơi một mình nhiều lượt không ra câu ô tô", async () => {
    for (const mode of ["sign", "knowledge", "situation", "mixed"]) {
      for (let k = 0; k < 4; k++) {
        const s = await call("anon", "select public.quick_solo_start($1, 10, $2)", [mode, randomUUID()]);
        const ids = await db.su<{ question_id: string | null }>("select question_id from public.quick_items where session_id = $1", [s.session_id]);
        expect(ids.length).toBeGreaterThan(0);
        for (const r of ids) expect(OTO.has(r.question_id ?? "")).toBe(false);
      }
    }
  });

  it("chọn đúng nhãn 'o-to' thì chỉ ra câu ô tô", async () => {
    const s = await call("anon", "select public.quick_solo_start('sign', 10, $1, null, 'o-to')", [randomUUID()]);
    const ids = await db.su<{ question_id: string }>("select question_id from public.quick_items where session_id = $1", [s.session_id]);
    expect(ids).toHaveLength(10);
    for (const r of ids) expect(OTO.has(r.question_id)).toBe(true);
  });
});

describe("giáo viên soạn bộ đề", () => {
  it("lấy ngẫu nhiên không chọn nhãn → không có câu ô tô; chọn nhãn 'o-to' → chỉ câu ô tô", async () => {
    for (const part of [0, 1, 2, 4]) {
      const r: Json[] = await call(teacher, "select public.contest_set_random($1::smallint, 30)", [part]);
      expect(r.length).toBeGreaterThan(0);
      expect(r.some((q) => OTO.has(q.id))).toBe(false);
    }
    const o: Json[] = await call(teacher, "select public.contest_set_random(2::smallint, 30, '{o-to}')");
    expect(o).toHaveLength(12);
    expect(o.every((q) => OTO.has(q.id))).toBe(true);
    const mixTag: Json[] = await call(teacher, "select public.contest_set_random(4::smallint, 30, '{bo-600}')");
    expect(mixTag).toHaveLength(12);
    expect(mixTag.some((q) => OTO.has(q.id))).toBe(false);
  });

  it("gợi ý theo khu vực không gợi ý câu ô tô", async () => {
    const s: Json[] = await call(teacher, "select public.contest_set_suggest('{truong-hoc}', array[30, 30, 0, 30])");
    expect(s).toHaveLength(36);
    expect(s.some((q) => OTO.has(q.id))).toBe(false);
  });
});

describe("đáp án dài (nguyên văn bộ 600)", () => {
  it("đáp án tới 600 ký tự hợp lệ, quá 600 thì báo lỗi", async () => {
    const shape = async (len: number) => {
      const opts = JSON.stringify([
        { id: "a", text: "Ô tô phải giảm tốc độ. ".repeat(40).slice(0, len) },
        { id: "b", text: "Không cần." },
      ]);
      const [r] = await db.su<{ p: string[] }>("select public.contest_question_shape_problems('safety_image', $1::jsonb, '{\"choice\":\"a\"}') as p", [opts]);
      return r.p;
    };
    expect(await shape(509)).toEqual([]);
    expect(await shape(600)).toEqual([]);
    expect(await shape(601)).toEqual(["option_invalid"]);
  });
});
