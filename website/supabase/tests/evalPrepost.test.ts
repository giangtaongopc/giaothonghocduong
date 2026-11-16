// 065 – Đo hiệu quả trước – sau: thầy cô tạo đợt, học sinh (không tài khoản) nộp theo số thứ tự, máy chủ chấm, bài trước
// không lộ đáp án, mỗi số thứ tự nộp một lần mỗi giai đoạn, chỉ chủ đợt / quản trị xem kết quả.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const W: Record<string, Who> = {};
let KEY: number[] = [];

async function one(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
async function err(who: Who, sql: string, params: unknown[] = []): Promise<string | undefined> {
  return (await db.as(who, sql, params)).error;
}
const submit = (code: string, seat: number, ans: number[]) => one("anon", "select public.eval_submit($1, $2, $3::int[])", [code, seat, ans]);

beforeAll(async () => {
  db = await TestDb.create();
  const [{ id: school }] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('THCS Đo Hiệu Quả', 'EVAL-1') returning id");
  const t = await db.user("gv-eval@vidu.vn", "teacher", "Cô Khảo Sát");
  const t2 = await db.user("gv2-eval@vidu.vn", "teacher", "Thầy Khác");
  const st = await db.user("hs-eval@vidu.vn", "student", "Học Sinh");
  const ad = await db.user("qt-eval@vidu.vn", "admin", "Quản Trị");
  await db.su("update public.profiles set school_id = $1 where id = $2", [school, t]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{scores}')", [ad]);
  Object.assign(W, { t: { id: t }, t2: { id: t2 }, st: { id: st }, ad: { id: ad, aal: "aal2" } });
  KEY = (await db.su<{ correct: number }>("select correct from public.eval_questions order by ord")).map((r) => r.correct);
}, 120_000);

describe("đo hiệu quả trước – sau", () => {
  let id = "";
  let code = "";

  it("chỉ thầy cô / quản trị tạo được đợt; học sinh, khách thì không", async () => {
    expect(await err(W.st, "select public.eval_create('Lớp 8A', 40)")).toMatch(/not staff/);
    expect(await err("anon", "select public.eval_create('Lớp 8A', 40)")).toBeTruthy();
    expect(await err(W.t, "select public.eval_create('Lớp 8A', 0)")).toMatch(/eval_invalid/);
    const r = await one(W.t, "select public.eval_create('Lớp 8A', 40)");
    id = r.id;
    code = r.code;
    expect(code).toMatch(/^\d{6}$/);
    const [c] = await db.su<{ school_id: string | null }>("select school_id from public.eval_campaigns where id = $1", [id]);
    expect(c.school_id).not.toBeNull();
  });

  it("học sinh vào bằng mã: thấy 10 câu, KHÔNG có đáp án", async () => {
    const j = await one("anon", "select public.eval_join($1)", [code]);
    expect(j).toMatchObject({ title: "Lớp 8A", phase: "pre", seats: 40 });
    expect(j.questions).toHaveLength(10);
    expect(JSON.stringify(j)).not.toMatch(/correct/);
    expect(await err("anon", "select public.eval_join('000000')")).toMatch(/eval_not_found/);
  });

  it("không đọc thẳng được bảng (đáp án, bài làm)", async () => {
    expect(await err("anon", "select * from public.eval_questions")).toMatch(/permission denied/);
    expect(await err(W.st, "select * from public.eval_responses")).toMatch(/permission denied/);
    expect(await err(W.t, "select * from public.eval_campaigns")).toMatch(/permission denied/);
  });

  it("bài trước: chấm ở máy chủ, chỉ trả số câu đúng; mỗi số thứ tự nộp một lần", async () => {
    const wrong = KEY.map((k) => (k === 0 ? 1 : 0));
    const half = KEY.map((k, i) => (i < 5 ? k : wrong[i]));
    const r = await submit(code, 1, half);
    expect(r).toEqual({ phase: "pre", score: 5, total: 10 });
    expect(await submit(code, 2, wrong)).toMatchObject({ score: 0 });
    expect(await err("anon", "select public.eval_submit($1, 1, $2::int[])", [code, KEY])).toMatch(/eval_seat_taken/);
    expect(await err("anon", "select public.eval_submit($1, 41, $2::int[])", [code, KEY])).toMatch(/eval_seat_invalid/);
    expect(await err("anon", "select public.eval_submit($1, 3, $2::int[])", [code, KEY.slice(1)])).toMatch(/eval_answers_invalid/);
    expect(await err("anon", "select public.eval_submit($1, 3, $2::int[])", [code, KEY.map(() => 7)])).toMatch(/eval_answers_invalid/);
  });

  it("bài sau: trả đúng / sai từng câu và điểm bài trước của chính số thứ tự đó", async () => {
    expect(await err(W.t2, "select public.eval_set_phase($1, 'post')", [id])).toMatch(/not allowed/);
    await one(W.t, "select public.eval_set_phase($1, 'post')", [id]);
    const r = await submit(code, 1, KEY);
    expect(r).toMatchObject({ phase: "post", score: 10, total: 10, pre_score: 5 });
    expect(r.items).toHaveLength(10);
    expect(r.items[0]).toEqual({ id: "tuoi-xe-gan-may", chosen: KEY[0], correct: KEY[0] });
    // em số 2 làm lại bài sau vẫn chưa nộp → được
    expect((await submit(code, 2, KEY)).pre_score).toBe(0);
    // em số 3 chỉ làm bài sau
    expect((await submit(code, 3, KEY)).pre_score).toBeNull();
  });

  it("kết quả: chỉ chủ đợt / quản trị; tỉ lệ đúng từng câu trước – sau", async () => {
    expect(await err(W.t2, "select public.eval_results($1)", [id])).toMatch(/not allowed/);
    expect(await err(W.st, "select public.eval_results($1)", [id])).toMatch(/not allowed/);
    const r = await one(W.t, "select public.eval_results($1)", [id]);
    expect(r.questions[0]).toMatchObject({ id: "tuoi-xe-gan-may", pre: { n: 2, right: 1 }, post: { n: 3, right: 3 } });
    expect(r.questions[9]).toMatchObject({ pre: { n: 2, right: 0 }, post: { n: 3, right: 3 } });
    expect(r.responses).toHaveLength(5);
    expect((await one(W.ad, "select public.eval_results($1)", [id])).campaign.title).toBe("Lớp 8A");
    expect(await one(W.t, "select public.eval_my_campaigns()")).toEqual([expect.objectContaining({ id, pre: 2, post: 3 })]);
  });

  it("xoá bài nộp nhầm để em làm lại; đóng đợt thì mã hết hiệu lực", async () => {
    await one(W.t, "select public.eval_delete_response($1, 'post', 3)", [id]);
    expect((await submit(code, 3, KEY)).score).toBe(10);
    await one(W.t, "select public.eval_set_phase($1, 'closed')", [id]);
    expect(await err("anon", "select public.eval_join($1)", [code])).toMatch(/eval_not_found/);
    expect(await err("anon", "select public.eval_submit($1, 4, $2::int[])", [code, KEY])).toMatch(/eval_not_found/);
  });

  it("tổng hợp cho quản trị: chỉ tính em có đủ hai bài", async () => {
    expect(await err(W.t, "select public.eval_admin_summary()")).toMatch(/not admin/);
    const s = await one(W.ad, "select public.eval_admin_summary()");
    expect(s).toMatchObject({ campaigns: 1, pre: 2, post: 3, paired: 2, improved: 2, same: 0, worse: 0 });
    expect(Number(s.pre_avg)).toBe(25);
    expect(Number(s.post_avg)).toBe(100);
  });
});
