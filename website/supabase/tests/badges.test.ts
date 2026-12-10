// HUY HIỆU – migration 048: điểm Sa hình theo mức điểm thi, màn 3D × 10, bài học chấm lại ở máy chủ, hạng theo tổng tích lũy
// (đủ điểm + đủ điều kiện kiến thức mới lên, bậc III → I), quản trị sửa hạng (quyền "scores" + 2 lớp), kiểm dữ liệu gửi lên.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { lessonKeys, lessonKeysSql } from "../../src/badges/lessonKeys";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const U: Record<string, string> = {};
let LEVEL = "";
let admin = "";
let teacher = "";

async function call(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who, sql: string, params: unknown[] = []) => (await db.as(who, sql, params)).error ?? "";

async function adult(k: string, nick: string) {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ($1) returning id", [`${k}@vidu.vn`]);
  U[k] = u.id;
  const [pv] = await db.su<{ id: number }>("select id from public.provinces order by id limit 1");
  await db.su("insert into public.profiles (id, display_name, birth_year, province_id, avatar_id) values ($1, $2, 1990, $3, 'o-to')", [u.id, nick, pv.id]);
}
/** Điểm Chơi nhanh `points` vào ngày cách đây `daysAgo` ngày. */
const quick = (k: string, points: number, daysAgo = 0) =>
  db.su(
    "insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points, answered_at) values ($1, 'solo', $2, $3, 'sign', true, $4, now() - make_interval(days => $5))",
    [U[k], randomUUID(), randomUUID(), points, daysAgo],
  );
const sa = (k: string, score: number, opts: { drill?: string; assist?: string; completed?: boolean } = {}) =>
  db.su(
    "insert into public.sa_results (id, user_id, engine, device, drill, assist_level, score, passed, completed, duration_sec) values ($1, $2, 1, 'keyboard', $3, $4, $5, $6, $7, 300)",
    [randomUUID(), U[k], opts.drill ?? "ca-bai", opts.assist ?? "thi", score, score >= 80 && (opts.completed ?? true), opts.completed ?? true],
  );
const refresh = () => db.su("select public.rank_refresh()");
const today = async (k: string) =>
  (await db.su<{ p: number }>("select coalesce(sum(points), 0)::int p from public.rank_daily where user_id = $1 and day = public.vn_date(now())", [U[k]]))[0].p;
const me = (k: string) => call({ id: U[k] }, "select public.badge_me()");

beforeAll(async () => {
  db = await TestDb.create();
  LEVEL = (await db.su<{ id: string }>("select id from public.levels order by sort_order limit 1"))[0].id;
  for (const [k, n] of [
    ["sa80", "Sa Tám Mươi"],
    ["sa95", "Sa Chín Lăm"],
    ["sa100", "Sa Trăm"],
    ["rot", "Sa Rớt"],
    ["lv", "Màn Ba Chiều"],
    ["hs", "Học Sinh Chăm"],
  ])
    await adult(k, n);
  admin = await db.user("qt-hh@vidu.vn", "admin", "Quản trị huy hiệu");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{scores}')", [admin]);
  teacher = await db.user("gv-hh@vidu.vn", "teacher", "Giáo viên");
}, 120_000);

describe("048 – điểm Sa hình + màn 3D", () => {
  it("thi Sa hình: rớt = 0 · 80–89 = 1.000 · 95–99 = 2.000 · 100 = 3.000; lấy lần đạt cao nhất trong ngày; luyện tập không tính", async () => {
    await sa("sa80", 85);
    await sa("sa80", 82);
    await sa("sa95", 96);
    await sa("sa95", 100, { assist: "luyen" }); // chế độ luyện → không tính
    await sa("sa100", 100);
    await sa("rot", 70);
    await sa("rot", 90, { completed: false }); // chưa chạy hết bài → không đạt
    await refresh();
    expect(await today("sa80")).toBe(1000);
    expect(await today("sa95")).toBe(2000);
    expect(await today("sa100")).toBe(3000);
    expect(await today("rot")).toBe(0);
  });

  it("màn 3D: điểm cao nhất trong ngày × 10; vẫn chặn trần ngày 3.000", async () => {
    for (const score of [40, 90]) {
      const [s] = await db.su<{ id: string }>("insert into public.game_sessions (user_id, level_id, status) values ($1, $2, 'submitted') returning id", [
        U.lv,
        LEVEL,
      ]);
      await db.su("insert into public.attempts (user_id, level_id, session_id, score, duration_sec) values ($1, $2, $3, $4, 60)", [U.lv, LEVEL, s.id, score]);
    }
    await quick("lv", 800);
    await refresh();
    expect(await today("lv")).toBe(900 + 800);
    await quick("lv", 1000);
    await quick("lv", 1000);
    await refresh();
    expect(await today("lv")).toBe(3000);
    expect((await db.su<{ v: number }>("select public.rank_today_raw($1) v", [U.lv]))[0].v).toBe(3700);
  });
});

describe("048 – bài học chấm ở máy chủ", () => {
  it("đáp án trong migration khớp câu hỏi trong code (npm run badge:lessons)", () => {
    const sql = readFileSync(new URL("../migrations/079_lesson_keys_di_bo.sql", import.meta.url), "utf8");
    expect(sql).toContain(lessonKeysSql());
  });

  it("đúng ≥ một nửa mới ghi; sai số câu → lỗi; khách không ghi", async () => {
    const keys = lessonKeys();
    const slug = "mu-bao-hiem";
    const right = keys[slug];
    const wrong = right.map((a) => (a + 1) % 4);
    expect(await call({ id: U.hs }, "select public.lesson_submit($1, $2::int[])", [slug, wrong])).toMatchObject({ saved: false, reason: "not_passed" });
    expect(await err({ id: U.hs }, "select public.lesson_submit($1, $2::int[])", [slug, [1]])).toMatch(/lesson_invalid/);
    expect(await err({ id: U.hs }, "select public.lesson_submit($1, $2::int[])", ["khong-co", right])).toMatch(/lesson_invalid/);
    expect(await call("anon", "select public.lesson_submit($1, $2::int[])", [slug, right])).toMatchObject({ saved: false, reason: "guest" });
    expect(await call({ id: U.hs }, "select public.lesson_submit($1, $2::int[])", [slug, right])).toMatchObject({ saved: true, correct: right.length });
    expect(await call({ id: U.hs }, "select public.lesson_my_done()")).toEqual([slug]);
  });
});

describe("048 – hạng huy hiệu", () => {
  it("chưa đủ 5.000 điểm → chưa có hạng; đủ → Đồng, bậc III → I theo điểm", async () => {
    let b = await me("hs");
    expect(b).toMatchObject({ name: "Học Sinh Chăm", tier: null, next: { code: "dong", points_left: 5000 } });
    for (let d = 1; d <= 2; d++) await quick("hs", 3000, d);
    await refresh();
    b = await me("hs");
    // Đồng 5.000 → Bạc 20.000, 3 bậc mỗi bậc 5.000: 6.000 ở bậc 1 (hiển thị "III")
    expect(b).toMatchObject({ total: 6000, tier: { code: "dong", step: 1, steps: 3 }, next: { code: "bac", points_left: 14000 } });
    for (let d = 3; d <= 4; d++) await quick("hs", 3000, d);
    await refresh();
    expect((await me("hs")).tier).toMatchObject({ code: "dong", step: 2 });
  });

  it("đủ điểm Vàng nhưng chưa học xong 6 bài → dừng ở Bạc, báo còn thiếu bài học; học xong → lên Vàng", async () => {
    for (let d = 5; d <= 24; d++) await quick("hs", 3000, d);
    await refresh();
    let b = await me("hs");
    expect(b.total).toBe(72000);
    expect(b).toMatchObject({ tier: { code: "bac", step: 3 }, next: { code: "vang", points_left: 0, missing: [{ key: "lessons", need: 6, have: 1 }] } });
    for (const [slug, ans] of Object.entries(lessonKeys())) await call({ id: U.hs }, "select public.lesson_submit($1, $2::int[])", [slug, ans]);
    b = await me("hs");
    expect(b).toMatchObject({ tier: { code: "vang", name: "Vàng" }, have: { lessons: 7 }, next: { code: "bach-kim" } });
    expect(b.tier.colors.base).toMatch(/^#[0-9A-F]{6}$/i);
  });

  it("danh mục hạng công khai không có dữ liệu người dùng; khách không có huy hiệu riêng", async () => {
    const cat = await call("anon", "select public.badge_catalog()");
    expect(cat.map((t: Json) => t.code)).toEqual(["dong", "bac", "vang", "bach-kim", "kim-cuong", "huyen-thoai"]);
    expect(JSON.stringify(cat)).not.toContain("updated_by");
    expect(await call("anon", "select public.badge_me()")).toBeNull();
    expect(await err("anon", "select public.badge_state($1)", [U.hs])).toMatch(/permission denied/);
  });
});

describe("048 – quản trị huy hiệu", () => {
  const sample = (over: Json = {}) => ({
    code: "vang",
    name: "Vàng ròng",
    min_points: 50000,
    steps: 3,
    icon: "trophy",
    cert_text: "Chứng nhận hoàn thành 6 bài học",
    req: { lessons: 6 },
    colors: { base: "#E9A800", light: "#FFE58A", dark: "#8A5A00", rim: "#FFF4C2", text: "#3B2A00", glow: "#FFD84D" },
    ...over,
  });
  const save = (who: Who, p: Json) => db.as(who, "select public.admin_badge_save($1::jsonb)", [JSON.stringify(p)]);

  it("chỉ quyền Điểm số + 2 lớp sửa được", async () => {
    expect((await save({ id: teacher, aal: "aal2" }, sample())).error).toBeDefined();
    expect((await save({ id: admin, aal: "aal1" }, sample())).error).toMatch(/mfa_required/);
    const r = await save({ id: admin, aal: "aal2" }, sample());
    expect(r.error).toBeUndefined();
    const list = await call({ id: admin, aal: "aal2" }, "select public.admin_badge_list()");
    expect(list.tiers.find((t: Json) => t.code === "vang")).toMatchObject({ name: "Vàng ròng", min_points: 50000, updated_by_name: "Quản trị huy hiệu" });
    expect(list.sa_points).toEqual({ "80": 1000, "90": 1500, "95": 2000, "100": 3000 });
  });

  it("kiểm từng trường: màu sai, điều kiện lạ, biểu tượng lạ, mã sai", async () => {
    const A: Who = { id: admin, aal: "aal2" };
    expect((await save(A, sample({ colors: { ...sample().colors, base: "red" } }))).error).toMatch(/badge_invalid:color_base/);
    expect((await save(A, sample({ req: { hack: 1 } }))).error).toMatch(/badge_invalid:req/);
    expect((await save(A, sample({ req: { sa_score: 120 } }))).error).toMatch(/badge_invalid:req_sa_score/);
    expect((await save(A, sample({ icon: "<script>" }))).error).toMatch(/badge_invalid:icon/);
    expect((await save(A, sample({ code: "Vàng!" }))).error).toMatch(/badge_invalid:code/);
    expect((await save(A, sample({ name: "" }))).error).toMatch(/badge_invalid:name/);
    expect((await save(A, sample({ min_points: -1 }))).error).toMatch(/badge_invalid:min_points/);
  });

  it("thêm hạng mới xoá được; hạng gốc không xoá được (chỉ tắt); tắt hạng → không còn trong danh mục", async () => {
    const A: Who = { id: admin, aal: "aal2" };
    expect((await save(A, sample({ code: "sieu-sao", name: "Siêu sao", min_points: 900000 }))).error).toBeUndefined();
    expect(await err(A, "select public.admin_badge_delete('dong')")).toMatch(/badge_builtin/);
    expect(await err(A, "select public.admin_badge_delete('sieu-sao')")).toBe("");
    expect((await save(A, sample({ code: "huyen-thoai", name: "Huyền thoại", min_points: 600000, enabled: false }))).error).toBeUndefined();
    const cat = await call("anon", "select public.badge_catalog()");
    expect(cat.map((t: Json) => t.code)).not.toContain("huyen-thoai");
  });

  it("sửa mức điểm Sa hình → điểm tính lại theo mức mới", async () => {
    const A: Who = { id: admin, aal: "aal2" };
    expect(
      await err(A, "select public.admin_badge_points($1::jsonb)", [JSON.stringify({ sa_points: { "80": -5, "90": 1500, "95": 2000, "100": 3000 } })]),
    ).toMatch(/badge_invalid:sa_points_80/);
    expect(
      await err(A, "select public.admin_badge_points($1::jsonb)", [JSON.stringify({ sa_points: { "80": 1200, "90": 1500, "95": 2000, "100": 3000 } })]),
    ).toBe("");
    await refresh();
    expect(await today("sa80")).toBe(1200);
  });
});
