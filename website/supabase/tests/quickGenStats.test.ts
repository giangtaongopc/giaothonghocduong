// THỐNG KÊ CÂU TỰ SINH – migration 047: nhật ký trả lời ghi loại câu + chủ đề + chỗ sai (mã hiểu sai / phương án đã chọn);
// mã hiểu sai không lộ xuống máy học sinh; chỉ quyền "stats" xem được.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { generateYieldItems } from "../functions/_shared/algo/yield/quickItem";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const IP = { "cf-connecting-ip": "203.0.113.13" };
let seed = 99;
const rnd = () => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0);
let admin: string;
let plain: string;

async function call(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params, { headers: IP });
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}

/** Chơi hết lượt, trả lời SAI mọi câu chọn một (chọn phương án đầu tiên không phải đáp án). */
async function playWrong(s: Json) {
  for (;;) {
    const st = await call("anon", "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
    if (st.session.finished) return;
    const [it] = await db.su<{ id: string; answer: Json; content: Json }>("select id, answer, content from public.quick_items where id = $1", [
      st.round.item_id,
    ]);
    await db.su(
      "update public.quick_items set read_at = read_at - make_interval(secs => read_sec + 1), revealed_at = revealed_at - make_interval(secs => read_sec + 1) where id = $1",
      [it.id],
    );
    const open = (await call("anon", "select public.quick_solo_state($1, $2)", [s.session_id, s.ticket])).round;
    expect(open.basis).toBeUndefined();
    const wrong = it.content.options.find((o: Json) => o.id !== it.answer.choice && !o.side);
    const resp = it.answer.choice ? { choice: wrong.id } : it.answer.levels ? { order: Object.keys(it.answer.levels) } : { pairs: it.answer.pairs };
    const r = await call("anon", "select public.quick_solo_answer($1, $2, $3, $4, $5::jsonb)", [
      s.session_id,
      s.ticket,
      it.id,
      randomUUID(),
      JSON.stringify(resp),
    ]);
    // đóng câu: căn cứ có, mã hiểu sai KHÔNG có
    expect(r.state.round.basis?.miss).toBeUndefined();
  }
}

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.user("qt-tk@vidu.vn", "admin", "Quản trị thống kê");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{stats}')", [admin]);
  plain = await db.user("gv-tk@vidu.vn", "teacher", "Giáo viên");
}, 120_000);

describe("047 – thống kê câu tự sinh", () => {
  it("ghi loại câu, chủ đề, mã hiểu sai (Xe nào đi trước) / phương án đã chọn (3D, ghép biển)", async () => {
    const gen = generateYieldItems(5, null, rnd);
    await playWrong(
      await call("service", "select public.quick_solo_start_gen($1::jsonb)", [JSON.stringify({ mode: "yield", count: 5, device_id: randomUUID(), gen })]),
    );
    await playWrong(await call("anon", "select public.quick_solo_start('scene3d', 5, $1)", [randomUUID()]));
    await playWrong(await call("anon", "select public.quick_solo_start('match', 5, $1)", [randomUUID()]));
    const rows = await db.su<{ kind: string; topic: string; topic_label: string; miss: string | null; is_correct: boolean }>(
      "select kind, topic, topic_label, miss, is_correct from public.quick_answer_log where topic is not null",
    );
    expect(rows.length).toBe(15);
    const y = rows.filter((r) => r.kind === "yield_scene");
    expect(y).toHaveLength(5);
    // phương án nhiễu thường có mã hiểu sai (nhiễu ngẫu nhiên thì không)
    const codes = new Set(gen.flatMap((g) => g.basis.miss.filter(Boolean)));
    y.filter((r) => r.miss).forEach((r) => expect(codes.has(r.miss!)).toBe(true));
    expect(y.some((r) => r.miss)).toBe(true);
    const s3 = rows.filter((r) => r.kind === "situation_3d");
    expect(s3.every((r) => !r.is_correct && r.miss && r.topic_label)).toBe(true);
  });

  it("chỉ quyền thống kê xem được; số liệu theo loại / chủ đề / chỗ sai", async () => {
    const today = new Date().toISOString().slice(0, 10);
    const r = await db.as({ id: plain, aal: "aal2" }, "select public.admin_stats_generated($1::date - 1, $1::date + 1)", [today]);
    expect(r.error).toBeDefined();
    const s = await call({ id: admin, aal: "aal2" }, "select public.admin_stats_generated($1::date - 1, $1::date + 1, 1)", [today]);
    expect(s.kinds.reduce((a: number, k: Json) => a + k.answers, 0)).toBe(15);
    expect(s.topics.length).toBeGreaterThan(3);
    expect(s.misses.length).toBeGreaterThan(0);
  });
});
