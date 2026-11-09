// HUY HIỆU CHỦ ĐỀ – migration 049: mỗi chủ đề trong database (thẻ kho đề, màn 3D, chặng tình huống, loại câu tự sinh, bài
// Sa hình) tự thành huy hiệu 3 bậc; đếm câu KHÁC NHAU; chặng tính theo %; Sa hình bậc 3 theo điểm thi thật; quản trị sửa
// ngưỡng / mẫu câu / đổi tên / ẩn / màu; tên lấy từ code khớp migration.
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { codeTopicNamesSql } from "../../src/badges/topicNames";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
let U = "";
let admin = "";
let teacher = "";
let QS: string[] = [];

async function call(who: Who, sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who, sql: string, params: unknown[] = []) => (await db.as(who, sql, params)).error ?? "";
const mine = async () => (await call({ id: U }, "select public.badge_topics_me()")).topics as Json[];
const topic = async (source: string, ref: string) => (await mine()).find((t) => t.source === source && t.ref === ref);
const correct = (q: string, ref = randomUUID()) =>
  db.su(
    "insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points) values ($1, 'solo', $2, $3, 'sign', true, 800)",
    [U, ref, q],
  );

beforeAll(async () => {
  db = await TestDb.create();
  const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ('hs-cd@vidu.vn') returning id");
  U = u.id;
  const [pv] = await db.su<{ id: number }>("select id from public.provinces order by id limit 1");
  await db.su("insert into public.profiles (id, display_name, birth_year, province_id, avatar_id) values ($1, 'Học Sinh Chủ Đề', 1990, $2, 'o-to')", [
    U,
    pv.id,
  ]);
  admin = await db.user("qt-cd@vidu.vn", "admin", "Quản trị chủ đề");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{scores}')", [admin]);
  teacher = await db.user("gv-cd@vidu.vn", "teacher", "Giáo viên");
  // 35 câu kho đề gắn thẻ "Biển báo" (tắt trigger kiểm duyệt khi gieo dữ liệu thử – như adminUsers.test)
  await db.su("set session_replication_role = replica");
  try {
    for (let k = 1; k <= 35; k++) {
      const [q] = await db.su<{ id: string }>(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, read_sec, answer_sec, tags, ref)
         values (1, 'sign_full', $1, '[{"id":"a","text":"A"},{"id":"b","text":"B"}]', '{"choice":"b"}', 'GT',
                 '{"type":"law","document":"VB","article":"Điều 1","excerpt":"x","checked_date":"2026-10-18","reviewer":"Cô"}', 'approved', 2, 10, '{bien-bao}', $2) returning id`,
        [`Câu biển ${k}`, `BB-${k}`],
      );
      QS.push(q.id);
    }
  } finally {
    await db.su("set session_replication_role = origin");
  }
}, 120_000);

describe("049 – danh mục chủ đề tự ghép", () => {
  it("tên chủ đề lấy từ code khớp migration (npm run badge:topics)", () => {
    const sql = readFileSync(new URL("../migrations/049_badge_topics.sql", import.meta.url), "utf8");
    expect(sql).toContain(codeTopicNamesSql());
  });

  it("có đủ 6 nhóm (062 thêm Phóng viên nhí); thẻ phân loại / khu vực không thành huy hiệu; khách xem được danh mục (chưa đạt)", async () => {
    const cat = await call("anon", "select public.badge_topic_catalog()");
    expect(cat.colors).toHaveLength(3);
    const src = new Set(cat.topics.map((t: Json) => t.source));
    expect([...src].sort()).toEqual(["drill", "kind", "level", "reporter", "stage", "tag"]);
    const tags = cat.topics.filter((t: Json) => t.source === "tag").map((t: Json) => t.ref);
    expect(tags).toContain("bien-bao");
    for (const skip of ["bo-600", "tang-1", "thuong-gap", "cao-toc"]) expect(tags).not.toContain(skip);
    expect(cat.topics.every((t: Json) => t.level === 0)).toBe(true);
    expect(cat.topics.find((t: Json) => t.source === "drill" && t.ref === "so8").name).toBe("Hình số 8 chậm");
    expect(JSON.stringify(cat)).not.toContain(U);
  });
});

describe("049 – bậc theo số đo", () => {
  it("thẻ chủ đề: đếm câu KHÁC NHAU – trả lời đúng 1 câu 20 lần vẫn là 1; 10 câu → bậc 1; 30 câu → bậc 2", async () => {
    for (let i = 0; i < 20; i++) await correct(QS[0]);
    expect(await topic("tag", "bien-bao")).toMatchObject({ level: 0, have: [1, 1, 1], need: [10, 30, 60] });
    for (const q of QS.slice(1, 10)) await correct(q);
    const t = await topic("tag", "bien-bao");
    expect(t.level).toBe(1);
    expect(t.certs[0]).toBe("Trả lời đúng 10 câu về Biển báo");
    for (const q of QS.slice(10, 30)) await correct(q);
    expect((await topic("tag", "bien-bao")).level).toBe(2);
  });

  it("màn 3D: điểm cao nhất 50 / 75 / 90", async () => {
    const [lv] = await db.su<{ id: string }>("select id from public.levels order by sort_order limit 1");
    const [s] = await db.su<{ id: string }>("insert into public.game_sessions (user_id, level_id, status) values ($1, $2, 'submitted') returning id", [
      U,
      lv.id,
    ]);
    await db.su("insert into public.attempts (user_id, level_id, session_id, score, duration_sec) values ($1, $2, $3, 80, 60)", [U, lv.id, s.id]);
    expect(await topic("level", lv.id)).toMatchObject({ level: 2, have: [80, 80, 80] });
  });

  it("chặng tình huống: ngưỡng theo % số tình huống của chặng; chỉ tính lựa chọn an toàn", async () => {
    const sits = await db.su<{ situation_id: string; choice_id: string; outcome: string }>(
      "select situation_id, choice_id, outcome from public.sit_choices where stage = 'vong-xoay' order by situation_id, choice_id",
    );
    const ids = [...new Set(sits.map((s) => s.situation_id))];
    const t0 = await topic("stage", "vong-xoay");
    expect(t0).toMatchObject({ total: ids.length, need: [1, Math.ceil(ids.length / 2), ids.length], level: 0 });
    const pick = (sid: string, outcome: string) => sits.find((s) => s.situation_id === sid && s.outcome === outcome);
    const bad = sits.find((s) => s.outcome === "crash")!;
    await db.su("insert into public.sit_results (id, user_id, situation_id, choice_id, outcome, attempt) values ($1, $2, $3, $4, 'crash', 1)", [
      randomUUID(),
      U,
      bad.situation_id,
      bad.choice_id,
    ]);
    expect((await topic("stage", "vong-xoay")).level).toBe(0);
    for (const sid of ids) {
      const c = pick(sid, "safe")!;
      await db.su("insert into public.sit_results (id, user_id, situation_id, choice_id, outcome, attempt) values ($1, $2, $3, $4, 'safe', 1)", [
        randomUUID(),
        U,
        sid,
        c.choice_id,
      ]);
    }
    expect((await topic("stage", "vong-xoay")).level).toBe(3);
  });

  it("Sa hình: đạt 1 lần → bậc 1; đạt 3 lần → bậc 2; bậc 3 cần ≥ 95 ở chế độ thi thật (luyện tập 100 điểm không tính)", async () => {
    const run = (score: number, assist: string) =>
      db.su(
        "insert into public.sa_results (id, user_id, engine, device, drill, assist_level, score, passed, completed, duration_sec) values ($1, $2, 1, 'keyboard', 'thang', $3, $4, $5, true, 60)",
        [randomUUID(), U, assist, score, score >= 80],
      );
    await run(85, "quen"); // làm quen không tính
    expect((await topic("drill", "thang")).level).toBe(0);
    await run(85, "luyen");
    expect((await topic("drill", "thang")).level).toBe(1);
    await run(100, "luyen");
    await run(90, "thi");
    expect(await topic("drill", "thang")).toMatchObject({ level: 2, have: [3, 3, 90] });
    await run(96, "thi");
    expect((await topic("drill", "thang")).level).toBe(3);
  });

  it("loại câu tự sinh: đếm từ nhật ký Chơi nhanh theo kind", async () => {
    for (let i = 0; i < 10; i++)
      await db.su(
        "insert into public.quick_answer_log (source, ref_id, mode, question_id, is_correct, user_id, kind, topic) values ('solo', $1, 'priority', $2, true, $3, 'priority_order', 'xep-thu-tu')",
        [randomUUID(), randomUUID(), U],
      );
    expect(await topic("kind", "sap-xep-xe")).toMatchObject({ level: 1, have: [10, 10, 10] });
  });
});

describe("050 – gắn vào hạng tổng", () => {
  it("Kim cương cần 5, Huyền thoại cần 10 huy hiệu chủ đề bậc 3; badge_me đếm đúng số chủ đề đạt bậc 3", async () => {
    const cat = (await call({ id: U }, "select public.badge_catalog()")) as Json[];
    expect(cat.find((t) => t.code === "kim-cuong").req.topics3).toBe(5);
    expect(cat.find((t) => t.code === "huyen-thoai").req.topics3).toBe(10);
    const gold = (await mine()).filter((t) => t.level === 3).length;
    expect((await call({ id: U }, "select public.badge_me()")).have.topics3).toBe(gold);
    // thêm 1 thẻ chủ đề lên bậc 3 → tăng 1
    for (const q of QS.slice(30, 35)) await correct(q);
    await db.su("update public.badge_families set thresholds = '{5,20,35}' where source = 'tag'");
    expect((await topic("tag", "bien-bao")).level).toBe(3);
    expect((await call({ id: U }, "select public.badge_me()")).have.topics3).toBe(gold + 1);
    await db.su("update public.badge_families set thresholds = '{10,30,60}' where source = 'tag'");
  });

  it("quản trị đặt / kiểm topics3 như các điều kiện khác", async () => {
    const A = { id: admin, aal: "aal2" as const };
    const tier = (req: Json) =>
      JSON.stringify({
        code: "kim-cuong",
        name: "Kim cương",
        min_points: 300000,
        steps: 3,
        icon: "diamond",
        cert_text: "x",
        req,
        colors: { base: "#3F6FF2", light: "#B9D3FF", dark: "#1A2A85", rim: "#E5F0FF", text: "#FFFFFF", glow: "#8FB8FF" },
      });
    expect((await db.as(A, "select public.admin_badge_save($1::jsonb)", [tier({ topics3: 2000 })])).error).toMatch(/badge_invalid:req_topics3/);
    expect((await db.as(A, "select public.admin_badge_save($1::jsonb)", [tier({ lessons: 6, topics3: 8 })])).error).toBeUndefined();
    const cat = (await call({ id: U }, "select public.badge_catalog()")) as Json[];
    expect(cat.find((t) => t.code === "kim-cuong").req).toEqual({ lessons: 6, topics3: 8 });
  });
});

describe("049 – quản trị", () => {
  let A: Who;
  beforeAll(() => {
    A = { id: admin, aal: "aal2" };
  });
  const fam = (over: Json = {}) => ({
    source: "tag",
    name: "Kiến thức",
    icon: "book",
    thresholds: [5, 20, 40],
    certs: ["Đúng {n} câu {topic}", "Đúng {n} câu {topic}", "Giỏi {topic}"],
    enabled: true,
    ...over,
  });
  const saveFam = (who: Who, p: Json) => db.as(who, "select public.admin_badge_family_save($1::jsonb)", [JSON.stringify(p)]);

  it("chỉ quyền Điểm số + 2 lớp; sửa ngưỡng → bậc tính lại ngay", async () => {
    expect((await saveFam({ id: teacher, aal: "aal2" }, fam())).error).toBeDefined();
    expect((await saveFam({ id: admin, aal: "aal1" }, fam())).error).toMatch(/mfa_required/);
    expect((await saveFam(A, fam())).error).toBeUndefined();
    const t = await topic("tag", "bien-bao");
    expect(t).toMatchObject({ level: 2, need: [5, 20, 40] });
    expect(t.certs[2]).toBe("Giỏi Biển báo");
  });

  it("kiểm dữ liệu: ngưỡng giảm dần, % > 100, mẫu câu rỗng, biểu tượng lạ", async () => {
    expect((await saveFam(A, fam({ thresholds: [30, 10, 60] }))).error).toMatch(/badge_invalid:thresholds/);
    expect((await saveFam(A, fam({ source: "stage", thresholds: [1, 50, 120] }))).error).toMatch(/badge_invalid:thresholds/);
    expect((await saveFam(A, fam({ certs: ["", "a", "b"] }))).error).toMatch(/badge_invalid:certs/);
    expect((await saveFam(A, fam({ icon: "<svg>" }))).error).toMatch(/badge_invalid:icon/);
    expect((await saveFam(A, fam({ source: "hack" }))).error).toMatch(/badge_invalid:source/);
  });

  it("đổi tên / ẩn một chủ đề; tắt cả nhóm", async () => {
    expect(
      await err(A, "select public.admin_badge_topic_save($1::jsonb)", [JSON.stringify({ source: "tag", ref: "bien-bao", name: "Biển báo đường bộ" })]),
    ).toBe("");
    expect((await topic("tag", "bien-bao")).name).toBe("Biển báo đường bộ");
    expect(await err(A, "select public.admin_badge_topic_save($1::jsonb)", [JSON.stringify({ source: "tag", ref: "bien-bao", hidden: true })])).toBe("");
    expect(await topic("tag", "bien-bao")).toBeUndefined();
    expect(await err(A, "select public.admin_badge_topic_save($1::jsonb)", [JSON.stringify({ source: "tag", ref: "khong-co" })])).toMatch(
      /badge_invalid:topic/,
    );
    await saveFam(A, fam({ source: "kind", icon: "signpost", enabled: false }));
    expect((await mine()).some((t) => t.source === "kind")).toBe(false);
    const adm = await call(A, "select public.admin_badge_topics()");
    expect(adm.topics.some((t: Json) => t.source === "kind")).toBe(true); // quản trị vẫn thấy để bật lại
  });

  it("màu 3 bậc: kiểm từng màu", async () => {
    const c = { base: "#111111", light: "#222222", dark: "#333333", rim: "#444444", text: "#555555", glow: "#666666" };
    expect(await err(A, "select public.admin_badge_level_colors($1::jsonb)", [JSON.stringify([c, c, { ...c, glow: "red" }])])).toMatch(
      /badge_invalid:color_glow/,
    );
    expect(await err(A, "select public.admin_badge_level_colors($1::jsonb)", [JSON.stringify([c, c])])).toMatch(/badge_invalid:colors/);
    expect(await err(A, "select public.admin_badge_level_colors($1::jsonb)", [JSON.stringify([c, c, c])])).toBe("");
    expect((await call({ id: U }, "select public.badge_topics_me()")).colors[2].base).toBe("#111111");
  });

  it("biểu tượng mới dùng được cho hạng tổng (048)", async () => {
    const r = await db.as(A, "select public.admin_badge_save($1::jsonb)", [
      JSON.stringify({
        code: "dong",
        name: "Đồng",
        min_points: 5000,
        steps: 3,
        icon: "bike",
        cert_text: "x",
        req: {},
        colors: { base: "#B87333", light: "#F0B98A", dark: "#6E3B12", rim: "#F7D3B0", text: "#FFFFFF", glow: "#FFB37A" },
      }),
    ]);
    expect(r.error).toBeUndefined();
  });
});

describe("051 – tài khoản demo", () => {
  it("chỉ quản trị có trong badge_demo mới thấy đủ huy hiệu; không ghi điểm thật", async () => {
    await db.su("insert into public.badge_demo (user_id, total) values ($1, 652847), ($2, 652847)", [admin, teacher]);
    const me = await call({ id: admin, aal: "aal2" }, "select public.badge_me()");
    expect(me.total).toBe(652847);
    expect(me.tier.code).toBe("huyen-thoai");
    expect(me.next).toBeNull();
    const topics = (await call({ id: admin, aal: "aal2" }, "select public.badge_topics_me()")).topics as Json[];
    expect(topics.length).toBeGreaterThan(0);
    expect(topics.every((t) => t.level === 3)).toBe(true);
    // giáo viên (không phải quản trị) có dòng demo cũng không được
    const gv = await call({ id: teacher }, "select public.badge_me()");
    expect(gv.total).toBe(0);
    expect(gv.tier).toBeNull();
    // không có điểm thật nào được ghi cho tài khoản demo
    const [r] = await db.su<{ n: number }>("select count(*)::int n from public.rank_daily where user_id = $1", [admin]);
    expect(r.n).toBe(0);
    // 052: quản trị cao nhất cũng được
    await db.su("update public.profiles set role = 'super_admin' where id = $1", [admin]);
    expect((await call({ id: admin, aal: "aal2" }, "select public.badge_me()")).tier.code).toBe("huyen-thoai");
    await db.su("update public.profiles set role = 'admin' where id = $1", [admin]);
  });
});

describe("053 – biểu tượng riêng từng chủ đề", () => {
  it("danh sách biểu tượng máy chủ khớp BADGE_ICONS; mọi biểu tượng mặc định hợp lệ", async () => {
    const { BADGE_ICONS } = await import("../../src/lib/badgeApi");
    const [r] = await db.su<{ a: string[]; m: Record<string, string> }>("select public.badge_icons() a, public.badge_topic_icons() m");
    expect(r.a).toEqual(BADGE_ICONS.map((i) => i.id));
    for (const v of Object.values(r.m)) expect(r.a).toContain(v);
  });

  it("chủ đề có biểu tượng riêng theo mặc định; quản trị đổi / về mặc định; biểu tượng lạ bị chặn", async () => {
    const A = { id: admin, aal: "aal2" as const };
    await db.su("delete from public.badge_topic_overrides");
    const icon = async () => (await mine()).find((t) => t.source === "tag" && t.ref === "bien-bao")?.icon;
    expect(await icon()).toBe("warning");
    const drills = (await mine()).filter((t) => t.source === "drill").map((t) => t.icon);
    expect(new Set(drills).size).toBe(drills.length);
    const save = (p: Json) => db.as(A, "select public.admin_badge_topic_save($1::jsonb)", [JSON.stringify({ source: "tag", ref: "bien-bao", ...p })]);
    expect((await save({ icon: "light" })).error).toBeUndefined();
    expect(await icon()).toBe("light");
    const adm = await call(A, "select public.admin_badge_topics()");
    expect(adm.topics.find((t: Json) => t.ref === "bien-bao")).toMatchObject({ icon: "light", default_icon: "warning" });
    expect((await save({ icon: "<svg>" })).error).toMatch(/badge_invalid:icon/);
    expect((await save({ icon: null })).error).toBeUndefined();
    expect(await icon()).toBe("warning");
  });
});
