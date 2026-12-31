// GĐ-D (migration 024 + 025): điểm xếp hạng CỘNG DỒN kiểu Duolingo (mọi câu đúng đều cộng – đổi luật 18/10), trần điểm
// ngày, gộp màn 3D, bảng ngày / tuần / tháng + tỉnh, báo cáo, ghi nhận bất thường. Nghiệm thu: người chưa có khu vực
// không có ở bảng tỉnh. (Nghiệm thu gốc "chơi lại không tăng điểm" đã được người dùng thay bằng luật cộng dồn + trần ngày.)
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const U: Record<string, string> = {};
const Q: string[] = [];
let LEVEL = "";
let P1 = 0;
let P2 = 0;

async function call(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who | "anon", sql: string, params: unknown[] = []) => (await db.as(who as Who, sql, params)).error ?? "";

/** Tài khoản đủ điều kiện lưu điểm (người lớn, có tỉnh, có ảnh). */
async function adult(k: string, nick: string, province: number | null, school?: string) {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email) values ($1) returning id", [`${k}@vidu.vn`]);
  U[k] = u.id;
  await db.su(
    "insert into public.profiles (id, display_name, birth_year, province_id, avatar_id, school_id, login_code) values ($1, $2, 1990, $3, 'o-to', $4, $5)",
    [u.id, nick, province, school ?? null, school ? `HN-ND-7A1-${String(Object.keys(U).length).padStart(2, "0")}` : null],
  );
}
/** Một câu trả lời đã ghi (như quick_record_score), `daysAgo` ngày trước. */
const event = (k: string, q: string, points: number, correct = true, daysAgo = 0) =>
  db.su(
    "insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points, answered_at) values ($1, 'solo', $2, $3, 'sign', $4, $5, now() - make_interval(days => $6))",
    [U[k], randomUUID(), q, correct, points, daysAgo],
  );
const refresh = () => db.su("select public.rank_refresh()");
const board = (period = "week", province: number | null = null, who: Who | "anon" = "anon") =>
  call(who, "select public.rank_board($1, $2::smallint, 50)", [period, province]);

beforeAll(async () => {
  db = await TestDb.create();
  const pv = await db.su<{ id: number }>("select id from public.provinces order by id limit 2");
  [P1, P2] = [pv[0].id, pv[1].id];
  for (let i = 0; i < 40; i++) Q.push(randomUUID());
  LEVEL = (await db.su<{ id: string }>("select id from public.levels order by sort_order limit 1"))[0].id;
  await adult("an", "An Vàng", P1);
  await adult("binh", "Bình Xanh", P2);
  // Tài khoản mã HS của trường CHƯA có xã/phường → không suy ra tỉnh → không có ở bảng tỉnh
  const [sc] = await db.su<{ id: string }>("insert into public.schools (name, join_code) values ('Trường chưa có địa chỉ', 'JOIN-RK') returning id");
  await adult("chi", "Chi Không Tỉnh", null, sc.id);
}, 120_000);

describe("điểm xếp hạng cộng dồn (luật 025)", () => {
  it("chơi lại cùng một câu 10 lần trong ngày → MỌI lần đúng đều cộng; câu sai không tính", async () => {
    await event("an", Q[0], 10, false); // sai → 0
    await event("an", Q[0], 80);
    for (let k = 0; k < 9; k++) await event("an", Q[0], 100);
    await refresh();
    const b = await board("day");
    expect(b.rows.find((r: Json) => r.nickname === "An Vàng").points).toBe(80 + 900);
  });

  it("điểm cộng dồn qua các ngày theo tuần / tháng", async () => {
    await event("binh", Q[1], 50, true, 1);
    await event("binh", Q[1], 60, true, 0);
    await refresh();
    const day = (await board("day")).rows.find((r: Json) => r.nickname === "Bình Xanh").points;
    const month = (await board("month")).rows.find((r: Json) => r.nickname === "Bình Xanh").points;
    expect(day).toBe(60);
    // hôm qua có thể thuộc tháng trước (ngày 1) – kiểm theo đúng lịch
    const [same] = await db.su<{ s: boolean }>("select date_trunc('month', public.vn_date(now())) = date_trunc('month', public.vn_date(now()) - 1) s");
    expect(month).toBe(same.s ? 110 : 60);
  });

  it("màn 3D: mỗi màn tính điểm cao nhất trong ngày, cộng chung với Chơi nhanh", async () => {
    for (const score of [30, 70, 50]) {
      const [s] = await db.su<{ id: string }>("insert into public.game_sessions (user_id, level_id, status) values ($1, $2, 'submitted') returning id", [U.chi, LEVEL]);
      await db.su("insert into public.attempts (user_id, level_id, session_id, score, duration_sec) values ($1, $2, $3, $4, 60)", [U.chi, LEVEL, s.id, score]);
    }
    await event("chi", Q[2], 20);
    await refresh();
    expect((await board("day")).rows.find((r: Json) => r.nickname === "Chi Không Tỉnh").points).toBe(70 * 10 + 20); // migration 048: điểm màn 3D × 10
  });

  it("trần điểm ngày 3.000 (cấu hình) + ghi nhận bất thường cho quản trị", async () => {
    for (let k = 3; k < 40; k++) await event("binh", Q[k], 100); // 37 câu × 100 = 3.700 + 60
    await refresh();
    expect((await board("day")).rows.find((r: Json) => r.nickname === "Bình Xanh").points).toBe(3000);
    const [a] = await db.su<Json>("select kind, detail from public.rank_anomalies where user_id = $1", [U.binh]);
    expect(a).toMatchObject({ kind: "cap_reached", detail: { raw_points: 3760, cap: 3000 } });
  });
});

describe("bảng xếp hạng toàn quốc / tỉnh", () => {
  it("toàn quốc có cả 3; bảng tỉnh chỉ có người thuộc tỉnh đó; người chưa có khu vực KHÔNG có ở bảng tỉnh (nghiệm thu)", async () => {
    const all = await board("day");
    expect(all.rows.map((r: Json) => [r.rank, r.nickname])).toEqual([[1, "Bình Xanh"], [2, "An Vàng"], [3, "Chi Không Tỉnh"]]);
    const p1 = await board("day", P1);
    expect(p1.rows.map((r: Json) => r.nickname)).toEqual(["An Vàng"]);
    const p2 = await board("day", P2);
    expect(p2.rows.map((r: Json) => r.nickname)).toEqual(["Bình Xanh"]);
    for (const b of [p1, p2]) expect(b.rows.map((r: Json) => r.nickname)).not.toContain("Chi Không Tỉnh");
  });

  it("chỉ hiện hạng, ảnh, biệt danh, tỉnh, điểm – không email / năm sinh / mã người dùng; có hạng của chính mình", async () => {
    const b = await board("week", null, { id: U.an });
    expect(Object.keys(b.rows[0]).sort()).toEqual(["avatar_id", "avatar_path", "me", "nickname", "points", "province", "rank", "report_key"]);
    const text = JSON.stringify(b);
    for (const leak of [U.an, U.binh, U.chi, "@vidu.vn", "1990"]) expect(text).not.toContain(leak);
    expect(b.me).toMatchObject({ rank: 2 });
    expect(b.rows.find((r: Json) => r.me).nickname).toBe("An Vàng");
  });

  it("ảnh tự tải lên: thư mục băm, chỉ ghi được thư mục của mình, bảng xếp hạng không lộ mã người dùng", async () => {
    const mine = `${await call({ id: U.an }, "select public.my_avatar_folder()")}/avatar`;
    const other = `${await call({ id: U.binh }, "select public.my_avatar_folder()")}/avatar`;
    expect(mine).toMatch(/^[0-9a-f]{32}\/avatar$/);
    expect(mine).not.toBe(other);
    const ins = (name: string) => `insert into storage.objects (bucket_id, name) values ('profile-avatars', '${name}')`;
    for (const bad of [other, `${U.an}/avatar`, mine.replace("/avatar", "/khac")]) expect(await err({ id: U.an }, ins(bad))).toMatch(/row-level security/);
    expect(await err({ id: U.an }, ins(mine))).toBe("");
    // ghi đè (upsert) cần cả quyền xem + sửa đúng tệp của mình; người khác không thấy tệp đó
    const upd = "update storage.objects set name = name where bucket_id = 'profile-avatars' returning name";
    expect((await db.as({ id: U.an }, upd)).rows).toHaveLength(1);
    expect((await db.as({ id: U.binh }, upd)).rows).toHaveLength(0);
    const save = "select public.profile_save('An Vàng', null, $1::smallint, null, null, $2)";
    expect(await err({ id: U.an }, save, [P1, `${U.an}/avatar`])).toMatch(/avatar_invalid/);
    expect(await err({ id: U.binh }, save, [P2, mine])).toMatch(/avatar_invalid/);
    expect(await err({ id: U.an }, save, [P1, mine])).toBe("");
    const b = await board("week");
    expect(b.rows.find((r: Json) => r.nickname === "An Vàng").avatar_path).toBe(mine);
    expect(JSON.stringify(b)).not.toContain(U.an);
    expect(await err("anon", "select public.my_avatar_folder()")).toMatch(/permission denied/);
    expect(await err({ id: U.an }, "select public.avatar_folder($1)", [U.binh])).toMatch(/permission denied/);
  });

  it("tài khoản không còn được lưu điểm (VD bị khoá) biến mất khỏi bảng", async () => {
    await db.su("update public.profiles set archived_at = now() where id = $1", [U.chi]);
    expect((await board("day")).rows.map((r: Json) => r.nickname)).not.toContain("Chi Không Tỉnh");
    await db.su("update public.profiles set archived_at = null where id = $1", [U.chi]);
  });

  it("client không đọc thẳng materialized view / bảng báo cáo", async () => {
    expect(await err("anon", "select * from public.rank_daily")).toMatch(/permission denied/);
    expect(await err({ id: U.an }, "select * from public.rank_daily")).toMatch(/permission denied/);
    expect(await err({ id: U.an }, "select * from public.rank_reports")).toMatch(/permission denied/);
    expect(await err("anon", "select public.rank_refresh()")).toMatch(/permission denied/);
  });
});

describe("nút Báo cáo", () => {
  it("phải đăng nhập; không tự báo cáo; trùng thì bỏ qua; giới hạn / ngày", async () => {
    const rows = (await board("day")).rows;
    const keyBinh = rows.find((r: Json) => r.nickname === "Bình Xanh").report_key;
    const keyAn = rows.find((r: Json) => r.nickname === "An Vàng").report_key;
    expect(await err("anon", "select public.rank_report($1, 'name')", [keyBinh])).toMatch(/permission denied/);
    expect(await err({ id: U.an }, "select public.rank_report($1, 'name')", [keyAn])).toMatch(/rank_self/);
    expect(await err({ id: U.an }, "select public.rank_report('khong-co', 'name')")).toMatch(/rank_not_found/);
    await call({ id: U.an }, "select public.rank_report($1, 'cheat', 'Điểm tăng nhanh bất thường')", [keyBinh]);
    await call({ id: U.an }, "select public.rank_report($1, 'cheat')", [keyBinh]); // trùng → bỏ qua
    const [n] = await db.su<Json>("select count(*)::int n, min(reason) r from public.rank_reports where reported_id = $1", [U.binh]);
    expect(n).toEqual({ n: 1, r: "cheat" });
    await db.su("update public.app_settings set value = '1' where key = 'rank_reports_per_day'");
    expect(await err({ id: U.an }, "select public.rank_report($1, 'name')", [keyBinh])).toMatch(/rank_rate_limited/);
    await db.su("update public.app_settings set value = '10' where key = 'rank_reports_per_day'");
  });
});

describe("'Đã lưu X điểm' của lượt Chơi nhanh", () => {
  it("tổng mọi câu đúng của lượt (kể cả câu đã đúng trước đó trong ngày); báo chạm trần", async () => {
    const ref = randomUUID();
    await db.su(
      "insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points) values ($1, 'solo', $2, $3, 'sign', true, 90), ($1, 'solo', $2, $4, 'sign', true, 40)",
      [U.an, ref, Q[0], Q[5]], // Q[0]: An đã đúng hôm nay rồi → vẫn cộng (luật cộng dồn)
    );
    expect(await call("service", "select public.quick_saved_points($1, $2)", [U.an, ref])).toEqual({ logged_in: true, can_save: true, points: 130, cap_reached: false });
    expect((await call("service", "select public.quick_saved_points($1, $2)", [U.binh, randomUUID()])).cap_reached).toBe(true);
  });

  it("làm mới định kỳ bằng pg_cron 5 phút / lần", async () => {
    const [job] = await db.su<Json>("select schedule, command from cron.job where jobname = 'rank-refresh'");
    expect(job).toEqual({ schedule: "*/5 * * * *", command: "select public.rank_refresh()" });
  });
});
