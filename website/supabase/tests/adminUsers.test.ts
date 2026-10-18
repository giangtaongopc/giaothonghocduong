// GĐ-E (migration 026): quản trị người dùng + thống kê. Quyền "users" / "stats" + đăng nhập 2 lớp; khoá / mở, đổi biệt
// danh, gỡ khỏi bảng xếp hạng, báo cáo, duyệt năm sinh, ngưỡng cấu hình, nhật ký quản trị chỉ thêm; thống kê tổng hợp +
// tiến bộ theo tuần (nghiệm thu: xuất được ra Excel – phần Excel test ở src/lib/adminStatsQuick.test.ts).
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const U: Record<string, string> = {};
const Q: string[] = [];
const A = (k: string, aal: "aal1" | "aal2" = "aal2"): Who => ({ id: U[k], aal });

async function call(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who | "anon", sql: string, params: unknown[] = []) => (await db.as(who as Who, sql, params)).error ?? "";

async function person(k: string, nick: string, role = "student") {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ($1) returning id", [`${k}@vidu.vn`]);
  U[k] = u.id;
  await db.su("insert into public.profiles (id, display_name, role, birth_year, province_id, avatar_id) values ($1, $2, $3, 1990, 1, 'o-to')", [u.id, nick, role]);
}
const logRow = (k: string | null, q: string, ok: boolean, daysAgo: number, mode = "sign") =>
  db.su(
    "insert into public.quick_answer_log (answered_at, source, ref_id, mode, question_id, part, is_correct, user_id, province_id) values (now() - make_interval(days => $1), 'solo', $2, $3, $4, 1, $5, $6, 1)",
    [daysAgo, randomUUID(), mode, q, ok, k ? U[k] : null],
  );

beforeAll(async () => {
  db = await TestDb.create();
  await person("sa", "Quản trị cao nhất", "super_admin");
  await person("ad", "Quản trị người dùng", "admin");
  await person("st", "Quản trị thống kê", "admin");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{users}'), ($2, '{stats}')", [U.ad, U.st]);
  await db.su("update public.app_settings set value = '1' where key = 'quick_mode_min_questions'"); // kho thử chỉ có 3 câu
  await person("an", "An Vàng");
  await person("binh", "Bình Xanh");
  await db.su("set session_replication_role = replica");
  try {
    for (let k = 1; k <= 3; k++) {
      const [q] = await db.su<{ id: string }>(
        `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, basis, status, read_sec, answer_sec, tags, ref)
         values (1, 'sign_full', $1, '[{"id":"a","text":"A"},{"id":"b","text":"B"}]', '{"choice":"b"}', 'GT',
                 '{"type":"law","document":"VB","article":"Điều 1","excerpt":"x","checked_date":"2026-10-18","reviewer":"Cô"}', 'approved', 2, 10, $2, $3) returning id`,
        [`Câu thống kê ${k}`, k === 1 ? "{diem-mu}" : "{}", `TK-${k}`],
      );
      Q.push(q.id);
    }
  } finally {
    await db.su("set session_replication_role = origin");
  }
}, 120_000);

describe("quyền + đăng nhập 2 lớp", () => {
  it("người thường / thiếu quyền / chưa 2 lớp đều bị chặn", async () => {
    expect(await err(A("an"), "select public.admin_users_search('')")).toMatch(/not admin/);
    expect(await err(A("ad", "aal1"), "select public.admin_users_search('')")).toMatch(/mfa_required/);
    expect(await err(A("st"), "select public.admin_users_search('')")).toMatch(/not admin/); // chỉ có quyền thống kê
    expect(await err(A("ad"), "select public.admin_stats_progress(8)")).toMatch(/not admin/); // chỉ có quyền người dùng
    expect(await err("anon", "select public.admin_my_access()")).toMatch(/permission denied/);
    expect(await call(A("ad"), "select public.admin_my_access()")).toEqual({ aal2: true, users: true, stats: false });
  });
});

describe("quản trị người dùng", () => {
  it("tìm theo biệt danh / email; thấy trạng thái (xác minh, phụ huynh, được lưu điểm)", async () => {
    const r = await call(A("ad"), "select public.admin_users_search('vàng')");
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ display_name: "An Vàng", email: "an@vidu.vn", email_verified: "true", needs_parent: false, can_save: true, locked: false });
    expect((await call(A("ad"), "select public.admin_users_search('binh@vidu')"))[0].display_name).toBe("Bình Xanh");
  });

  it("khoá → không lưu điểm, biến khỏi bảng xếp hạng, Chơi nhanh như khách; mở lại → như cũ; có nhật ký + lý do bắt buộc", async () => {
    await db.su("insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points) values ($1, 'solo', $2, $3, 'sign', true, 90)", [U.an, randomUUID(), Q[0]]);
    await db.su("select public.rank_refresh()");
    const names = async () => ((await call("anon", "select public.rank_board('day', null, 50)")).rows as Json[]).map((x) => x.nickname);
    expect(await names()).toContain("An Vàng");
    expect(await err(A("ad"), "select public.admin_user_lock($1, true, 'x')", [U.an])).toMatch(/reason_invalid/);
    const row = await call(A("ad"), "select public.admin_user_lock($1, true, 'Gian lận điểm')", [U.an]);
    expect(row).toMatchObject({ locked: true, locked_reason: "Gian lận điểm", can_save: false });
    expect(await names()).not.toContain("An Vàng");
    const s = await call(A("an"), "select public.quick_solo_start('sign', 5, $1)", [randomUUID()]);
    const [sess] = await db.su<Json>("select user_id from public.quick_sessions where id = $1", [s.session_id]);
    expect(sess.user_id).toBeNull(); // chơi như khách – không lưu điểm
    await call(A("ad"), "select public.admin_user_lock($1, false, 'Đã xác minh lại')", [U.an]);
    expect(await names()).toContain("An Vàng");
    const log = await db.su<Json>("select action, reason, actor_id from public.admin_actions where target_id = $1 order by id", [U.an]);
    expect(log.map((x) => [x.action, x.reason])).toEqual([["user.lock", "Gian lận điểm"], ["user.unlock", "Đã xác minh lại"]]);
    expect(log[0].actor_id).toBe(U.ad);
  });

  it("không khoá / đổi tên được quản trị cao nhất, không tự khoá mình", async () => {
    expect(await err(A("ad"), "select public.admin_user_lock($1, true, 'Thử khoá')", [U.sa])).toMatch(/user_protected/);
    expect(await err(A("ad"), "select public.admin_user_lock($1, true, 'Thử khoá')", [U.ad])).toMatch(/user_protected/);
  });

  it("đổi biệt danh vi phạm (lọc từ ngữ) + gỡ khỏi bảng xếp hạng (vẫn được lưu điểm)", async () => {
    expect(await err(A("ad"), "select public.admin_user_rename($1, '<b>', 'Tên chứa ký tự lạ')", [U.binh])).toMatch(/nickname_invalid/);
    await call(A("ad"), "select public.admin_user_rename($1, 'Học sinh 123', 'Tên không phù hợp')", [U.binh]);
    const [l] = await db.su<Json>("select detail from public.admin_actions where action = 'user.rename'");
    expect(l.detail).toEqual({ from: "Bình Xanh", to: "Học sinh 123" });
    await call(A("ad"), "select public.admin_user_rank_hide($1, true, 'Nghi gian lận, đang xem xét')", [U.an]);
    expect(((await call("anon", "select public.rank_board('day', null, 50)")).rows as Json[]).map((x) => x.nickname)).not.toContain("An Vàng");
    expect((await call(A("ad"), "select public.admin_user_detail($1)", [U.an])).user).toMatchObject({ rank_hidden: true, can_save: true });
    await call(A("ad"), "select public.admin_user_rank_hide($1, false, 'Đã xem xét xong')", [U.an]);
  });

  it("xử lý báo cáo: danh sách → đã xử lý (ghi nhật ký); không xử lý lại được", async () => {
    await db.su("select public.rank_refresh()");
    const key = ((await call("anon", "select public.rank_board('day', null, 50)")).rows as Json[]).find((x) => x.nickname === "An Vàng").report_key;
    await call(A("binh"), "select public.rank_report($1, 'name', 'Tên lạ')", [key]);
    const list = await call(A("ad"), "select public.admin_reports('open')");
    expect(list[0]).toMatchObject({ reported: "An Vàng", reporter: "Học sinh 123", reason: "name", open_reports: 1 });
    await call(A("ad"), "select public.admin_report_decide($1, 'actioned', 'Đã nhắc nhở')", [list[0].id]);
    expect(await err(A("ad"), "select public.admin_report_decide($1, 'dismissed')", [list[0].id])).toMatch(/report_not_found/);
    expect(await call(A("ad"), "select public.admin_reports('open')")).toEqual([]);
  });

  it("duyệt sửa năm sinh bằng quyền 'users' (2 lớp) – có nhật ký", async () => {
    await call(A("an"), "select public.request_birth_year_change(1991, 'Em khai nhầm')");
    const req = ((await db.as(A("ad"), "select * from public.admin_birth_year_requests('pending')")).rows as Json[])[0];
    await call(A("ad"), "select public.admin_decide_birth_year($1, true, 'Đã gọi xác minh')", [req.id]);
    const [l] = await db.su<Json>("select detail, reason from public.admin_actions where action = 'birth_year.approve'");
    expect(l).toEqual({ detail: { from: 1990, to: 1991 }, reason: "Đã gọi xác minh" });
  });

  it("ngưỡng: chỉ khoá trong danh sách, trong khoảng cho phép; có nhật ký; không sửa được tuổi cần phụ huynh", async () => {
    const list = await call(A("ad"), "select public.admin_settings()");
    expect(list.find((x: Json) => x.key === "rank_daily_cap")).toMatchObject({ value: 3000, min: 100, max: 100000 });
    await call(A("ad"), "select public.admin_setting_set('rank_daily_cap', 5000, 'Mở rộng cho tuần thi')");
    expect((await db.su<Json>("select public.app_setting_int('rank_daily_cap', 0) v"))[0].v).toBe(5000);
    expect(await err(A("ad"), "select public.admin_setting_set('rank_daily_cap', 5, 'Quá thấp')")).toMatch(/setting_out_of_range/);
    expect(await err(A("ad"), "select public.admin_setting_set('parent_consent_age', 13, 'Thử đổi')")).toMatch(/setting_not_allowed/);
    const [l] = await db.su<Json>("select detail from public.admin_actions where action = 'setting.set'");
    expect(l.detail).toEqual({ key: "rank_daily_cap", from: 3000, to: 5000 });
  });

  it("nhật ký quản trị: chỉ thêm – không sửa / xoá được (kể cả máy chủ)", async () => {
    await expect(db.su("update public.admin_actions set reason = 'sửa'")).rejects.toThrow(/admin_actions_append_only/);
    await expect(db.su("delete from public.admin_actions")).rejects.toThrow(/admin_actions_append_only/);
    expect((await call(A("ad"), "select public.admin_actions_list(10)")).length).toBeGreaterThan(5);
  });
});

describe("thống kê (chỉ số liệu tổng hợp)", () => {
  it("câu trả lời Chơi nhanh tự ghi vào nhật ký thống kê (một mình)", async () => {
    const s = await call(A("binh"), "select public.quick_solo_start('sign', 5, $1)", [randomUUID()]);
    const st = await call(A("binh"), "select public.quick_solo_next($1, $2)", [s.session_id, s.ticket]);
    await db.su("update public.quick_items set revealed_at = now() - interval '1 second', read_at = now() - interval '3 seconds' where id = $1", [st.round.item_id]);
    await call(A("binh"), "select public.quick_solo_answer($1, $2, $3, $4, '{\"choice\":\"b\"}'::jsonb)", [s.session_id, s.ticket, st.round.item_id, randomUUID()]);
    const [r] = await db.su<Json>("select source, mode, is_correct, user_id, province_id from public.quick_answer_log where ref_id = $1", [s.session_id]);
    expect(r).toEqual({ source: "solo", mode: "sign", is_correct: true, user_id: U.binh, province_id: 1 });
  });

  it("TIẾN BỘ THEO TUẦN: cùng nhóm người dùng – tuần đầu so với tuần sau; không lộ người dùng", async () => {
    await db.su("delete from public.quick_answer_log");
    // An: tuần đầu 1/2 đúng, tuần sau 2/2 · Bình: tuần đầu 0/1, tuần sau 1/1
    await logRow("an", Q[0], true, 14); await logRow("an", Q[1], false, 14);
    await logRow("binh", Q[1], false, 14);
    await logRow("an", Q[0], true, 7); await logRow("an", Q[1], true, 7); await logRow("binh", Q[1], true, 7);
    await logRow(null, Q[2], false, 7); // khách (không có tài khoản) – chỉ vào số liệu chung
    const p = await call(A("st"), "select public.admin_stats_progress(8)");
    // 14 ngày trước và 7 ngày trước có thể rơi vào 2 hoặc 3 tuần lịch khác nhau tuỳ hôm nay là thứ mấy → so theo thứ tự
    expect(p.cohort[0]).toMatchObject({ week_index: 0, users: 2, answers: 3, correct: 1 });
    expect(p.cohort.at(-1)).toMatchObject({ users: 2, answers: 3, correct: 3 });
    expect(p.weekly.reduce((n: number, w: Json) => n + w.answers, 0)).toBe(7);
    expect(JSON.stringify(p)).not.toMatch(new RegExp(`${U.an}|${U.binh}|An Vàng`));
  });

  it("tổng quan theo ngày / tuần / tháng; tỉ lệ đúng theo chế độ / nhãn; câu sai nhiều nhất", async () => {
    const [d] = await db.su<Json>("select (public.vn_date(now()) - 60)::text f, public.vn_date(now())::text t");
    const [from, to] = [d.f, d.t];
    const o = await call(A("st"), "select public.admin_stats_overview($1::date, $2::date, 'month')", [from, to]);
    expect(o.totals).toMatchObject({ players: 3, accounts: 2, answers: 7, correct: 4, provinces: 1 });
    const byMode = await call(A("st"), "select public.admin_stats_correct($1::date, $2::date, 'mode')", [from, to]);
    expect(byMode).toEqual([{ key: "sign", label: "sign", answers: 7, correct: 4 }]);
    const byTag = await call(A("st"), "select public.admin_stats_correct($1::date, $2::date, 'tag')", [from, to]);
    expect(byTag.find((x: Json) => x.key === "diem-mu")).toMatchObject({ answers: 2, correct: 2 });
    const hard = await call(A("st"), "select public.admin_stats_hardest($1::date, $2::date, 10, 1)", [from, to]);
    expect(hard[0]).toMatchObject({ ref: "TK-3", answers: 1, wrong: 1, wrong_rate: 1 });
    expect(hard.find((x: Json) => x.ref === "TK-2")).toMatchObject({ answers: 4, wrong: 2 });
  });

  it("client không đọc thẳng nhật ký thống kê / nhật ký quản trị", async () => {
    for (const t of ["quick_answer_log", "admin_actions"]) {
      expect(await err(A("sa"), `select * from public.${t}`)).toMatch(/permission denied/);
    }
  });
});
