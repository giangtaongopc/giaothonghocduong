// GĐ-A (Chơi nhanh – tài khoản, migration 022): hồ sơ bắt buộc, năm sinh khai một lần, giới hạn đổi khu vực, phụ huynh
// xác nhận (học sinh nhỏ tuổi chưa được lưu điểm tới khi phụ huynh bấm Đồng ý), tài khoản mã HS, xoá tài khoản sạch dữ liệu.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const U: Record<string, string> = {};
const S: Record<string, string | number> = {};
const as = (k: string): Who => ({ id: U[k] });

async function one(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
async function err(who: Who | "anon", sql: string, params: unknown[] = []): Promise<string | undefined> {
  return (await db.as(who as Who, sql, params)).error;
}
const status = (k: string) => one(as(k), "select public.my_account_status()");
/** Tài khoản đăng ký thường (chưa có hồ sơ). */
async function signup(k: string, opts: { confirmed?: boolean } = {}) {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email, email_confirmed_at) values ($1, $2) returning id", [
    `${k}@vidu.vn`,
    opts.confirmed === false ? null : new Date().toISOString(),
  ]);
  U[k] = u.id;
}
const save = (k: string, name: string, avatar: string | null, province: number | null) =>
  one(as(k), "select public.profile_save($1, $2, $3::smallint)", [name, avatar, province]);
const year = async () => (await db.su<{ y: number }>("select public.vn_year() y"))[0].y;
/** Edge Function (service_role) tạo mã gửi phụ huynh. */
const createConsent = async (k: string, email: string) =>
  (await db.su<{ r: Json }>("select public.consent_create($1, $2) r", [U[k], email]))[0].r;

beforeAll(async () => {
  db = await TestDb.create();
  const [w] = await db.su<{ id: number; province_id: number }>("select id, province_id from public.wards order by id limit 1");
  S.ward = w.id;
  S.schoolProvince = w.province_id;
  S.other = (await db.su<{ id: number }>("select id from public.provinces where id <> $1 order by id limit 1", [w.province_id]))[0].id;
  const [sc] = await db.su<{ id: string }>("insert into public.schools (name, join_code, ward_id) values ('THCS Tài khoản', 'JOIN-ACC', $1) returning id", [w.id]);
  S.school = sc.id;
}, 120_000);

describe("hồ sơ bắt buộc", () => {
  it("chưa có hồ sơ → thiếu đủ 4 mục, chưa được lưu điểm; điền đủ (người lớn) → được lưu điểm", async () => {
    await signup("adult");
    expect(await status("adult")).toMatchObject({ signed_in: true, has_profile: false, can_save: false, missing: ["display_name", "birth_year", "province", "avatar"] });
    await save("adult", "Cô Lan", "cu-meo", S.other as number);
    expect((await status("adult")).missing).toEqual(["birth_year"]);
    await one(as("adult"), "select public.set_birth_year($1)", [(await year()) - 30]);
    expect(await status("adult")).toMatchObject({ missing: [], needs_parent: false, can_save: true });
  });

  it("ảnh đại diện chỉ từ bộ có sẵn; khu vực phải có trong danh mục; không tự đặt vai trò", async () => {
    await signup("x1");
    expect(await err(as("x1"), "select public.profile_save('Bạn X', 'anh-tu-tai-len', null)")).toMatch(/avatar_invalid/);
    expect(await err(as("x1"), "select public.profile_save('Bạn X', 'xe-dap', 999::smallint)")).toMatch(/province_invalid/);
    // Không ghi thẳng được cột mới (chỉ qua hàm)
    await save("x1", "Bạn X", "xe-dap", S.other as number);
    expect(await err(as("x1"), "update public.profiles set birth_year = 2000 where id = auth.uid()")).toMatch(/permission denied/);
    expect(await err(as("x1"), "update public.profiles set province_id = 1, avatar_id = 'o-to' where id = auth.uid()")).toMatch(/permission denied/);
    const [p] = await db.su<Json>("select role from public.profiles where id = $1", [U.x1]);
    expect(p.role).toBe("student");
  });

  it("email chưa xác minh → chưa được lưu điểm dù hồ sơ đủ", async () => {
    await signup("unverified", { confirmed: false });
    await save("unverified", "Bạn Chưa", "o-to", S.other as number);
    await one(as("unverified"), "select public.set_birth_year($1)", [(await year()) - 30]);
    expect(await status("unverified")).toMatchObject({ email_verified: false, missing: [], can_save: false });
  });
});

describe("năm sinh + khu vực", () => {
  it("năm sinh khai MỘT lần; muốn sửa phải gửi yêu cầu, quản trị duyệt", async () => {
    await signup("by");
    await save("by", "Bạn Năm", "xe-may", S.other as number);
    const y = await year();
    expect(await err(as("by"), "select public.set_birth_year($1)", [y - 2])).toMatch(/birth_year_invalid/);
    await one(as("by"), "select public.set_birth_year($1)", [y - 20]);
    expect(await err(as("by"), "select public.set_birth_year($1)", [y - 21])).toMatch(/birth_year_locked/);
    await one(as("by"), "select public.request_birth_year_change($1, 'Em khai nhầm năm')", [y - 21]);
    expect(await err(as("by"), "select public.request_birth_year_change($1, 'Lần nữa')", [y - 22])).toMatch(/birth_year_request_pending/);
    // Học sinh không tự duyệt được
    const [req] = await db.su<{ id: string }>("select id from public.birth_year_requests where user_id = $1", [U.by]);
    expect(await err(as("by"), "select public.admin_decide_birth_year($1, true)", [req.id])).toMatch(/not admin/);
    U.admin = await db.user("qt@x.vn", "super_admin", "Quản trị");
    // GĐ-E (026): duyệt cần đăng nhập 2 lớp
    expect(await err(as("admin"), "select public.admin_decide_birth_year($1, true, 'Đã gọi xác minh')", [req.id])).toMatch(/mfa_required/);
    await one({ id: U.admin, aal: "aal2" }, "select public.admin_decide_birth_year($1, true, 'Đã gọi xác minh')", [req.id]);
    expect((await status("by")).birth_year).toBe(y - 21);
  });

  it("đổi khu vực: lần chọn đầu không tính, trong 30 ngày tối đa 2 lần", async () => {
    await signup("pv");
    await save("pv", "Bạn Tỉnh", "o-to", 1);
    await save("pv", "Bạn Tỉnh", "o-to", 2);
    await save("pv", "Bạn Tỉnh", "o-to", 3);
    expect(await err(as("pv"), "select public.profile_save('Bạn Tỉnh', 'o-to', 4::smallint)")).toMatch(/province_change_limit/);
    // Đổi biệt danh / ảnh vẫn được (không đổi tỉnh)
    await save("pv", "Bạn Tỉnh Mới", "xe-buyt", 3);
    // Quá 30 ngày → đổi tiếp được
    await db.su("update public.profile_province_changes set changed_at = changed_at - interval '31 days' where user_id = $1", [U.pv]);
    await save("pv", "Bạn Tỉnh Mới", "xe-buyt", 4);
  });
});

describe("phụ huynh xác nhận (nghiệm thu: dưới ngưỡng tuổi không lưu điểm tới khi phụ huynh bấm Đồng ý)", () => {
  let token = "";
  it("ngưỡng theo năm, phía an toàn: năm nay − năm sinh = 16 vẫn cần phụ huynh; = 17 thì không", async () => {
    const y = await year();
    const need = async (by: number) => (await db.su<{ v: boolean }>("select public.needs_parent_consent($1, null) v", [by]))[0].v;
    expect(await need(y - 16)).toBe(true);
    expect(await need(y - 12)).toBe(true);
    expect(await need(y - 17)).toBe(false);
    expect((await db.su<{ v: boolean }>("select public.needs_parent_consent($1, 'HN-ND-7A2-05') v", [y - 12]))[0].v).toBe(false);
  });

  it("hồ sơ đủ nhưng chưa có phụ huynh đồng ý → chưa lưu điểm; trạng thái không chứa mã, chỉ email che bớt", async () => {
    await signup("kid");
    await save("kid", "Bé Na", "xe-dap", S.other as number);
    await one(as("kid"), "select public.set_birth_year($1)", [(await year()) - 12]);
    expect(await status("kid")).toMatchObject({ missing: [], needs_parent: true, parent: null, can_save: false });
    // Học sinh KHÔNG tự tạo mã được (chỉ Edge Function / service_role)
    expect(await err(as("kid"), "select public.consent_create($1, 'me@vidu.vn')", [U.kid])).toMatch(/permission denied/);
    expect(await err(as("kid"), "select * from public.parent_consents")).toMatch(/permission denied/);
    await expect(createConsent("kid", "kid@vidu.vn")).rejects.toThrow(/email_is_self/);
    const r = await createConsent("kid", "Bo.Me@Gmail.com");
    token = r.token;
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    const st = await status("kid");
    expect(st).toMatchObject({ can_save: false, parent: { status: "pending", email: "b***@gmail.com" } });
    expect(JSON.stringify(st)).not.toContain(token);
    const [row] = await db.su<Json>("select token_hash, policy_version from public.parent_consents where user_id = $1 and status = 'pending'", [U.kid]);
    expect(row.token_hash).not.toBe(token);
    expect(row.policy_version).toBe("2026-12-07");
  });

  it("phụ huynh mở link (không đăng nhập) → thấy biệt danh + chính sách → Đồng ý → được lưu điểm; mã sai → không lộ gì", async () => {
    expect(await one("anon", "select public.consent_view('sai')")).toEqual({ ok: false });
    const v = await one("anon", "select public.consent_view($1)", [token]);
    expect(v).toMatchObject({ ok: true, status: "pending", nickname: "Bé Na", parent_email: "b***@gmail.com", policy_version: "2026-12-07" });
    expect(JSON.stringify(v)).not.toMatch(/kid@vidu|birth|year/);
    const d = await one("anon", "select public.consent_decide($1, true)", [token]);
    expect(d.status).toBe("granted");
    expect(await one("anon", "select public.consent_decide($1, false)", [token])).toEqual({ ok: false }); // đã quyết định
    expect(await status("kid")).toMatchObject({ can_save: true, parent: { status: "granted" } });
    // Bằng chứng: email, thời điểm, phiên bản chính sách
    const [ev] = await db.su<Json>("select parent_email, decided_at, policy_version from public.parent_consents where user_id = $1 and status = 'granted'", [U.kid]);
    expect(ev.parent_email).toBe("bo.me@gmail.com");
    expect(ev.decided_at).toBeTruthy();
  });

  it("phụ huynh rút lại đồng ý → hết được lưu điểm; xin lại được", async () => {
    expect((await one("anon", "select public.consent_revoke($1)", [token])).status).toBe("revoked");
    expect(await status("kid")).toMatchObject({ can_save: false, parent: { status: "revoked" } });
    const r = await createConsent("kid", "bo.me@gmail.com");
    expect((await one("anon", "select public.consent_view($1)", [token])).ok).toBe(false); // mã cũ bị thay
    expect((await one("anon", "select public.consent_view($1)", [r.token])).status).toBe("pending");
  });

  it("link hết hạn → không bấm được; giới hạn số thư mỗi ngày", async () => {
    await signup("kid2");
    await save("kid2", "Bé Bin", "o-to", S.other as number);
    await one(as("kid2"), "select public.set_birth_year($1)", [(await year()) - 10]);
    const r = await createConsent("kid2", "me.bin@vidu.vn");
    await db.su("update public.parent_consents set expires_at = now() - interval '1 minute' where user_id = $1", [U.kid2]);
    expect((await one("anon", "select public.consent_view($1)", [r.token])).status).toBe("expired");
    expect(await one("anon", "select public.consent_decide($1, true)", [r.token])).toEqual({ ok: false });
    await createConsent("kid2", "me.bin@vidu.vn");
    await createConsent("kid2", "me.bin@vidu.vn");
    await expect(createConsent("kid2", "me.bin@vidu.vn")).rejects.toThrow(/consent_rate_limited/);
  });

  it("người lớn không cần (consent_not_needed); bảng xếp hạng tuần không có học sinh chưa được phụ huynh đồng ý", async () => {
    await expect(createConsent("adult", "ai@vidu.vn")).rejects.toThrow(/consent_not_needed/);
    const [lv] = await db.su<{ id: string }>("select id from public.levels limit 1");
    for (const k of ["adult", "kid2"]) {
      const [s] = await db.su<{ id: string }>("insert into public.game_sessions (user_id, level_id, status) values ($1, $2, 'submitted') returning id", [U[k], lv.id]);
      await db.su("insert into public.attempts (user_id, level_id, session_id, score, duration_sec) values ($1, $2, $3, 50, 60)", [U[k], lv.id, s.id]);
    }
    const lb: Json[] = (await db.as(as("adult"), "select * from public.get_weekly_leaderboard(null, 50)")).rows as Json[];
    expect(lb.map((x) => x.display_name)).toEqual(["Cô Lan"]);
    expect((await db.su<{ v: boolean }>("select public.can_save_scores($1) v", [U.kid2]))[0].v).toBe(false);
  });
});

describe("tài khoản mã học sinh do trường cấp", () => {
  it("khu vực = tỉnh của trường (không tự đổi), chỉ cần năm sinh + ảnh, không cần phụ huynh", async () => {
    U.hs = await db.user("hnnd7a205@hocsinh.invalid", "student", "Bạn Trường");
    await db.su("update public.profiles set school_id = $2, login_code = 'HN-ND-7A2-05', class_name = '7A2' where id = $1", [U.hs, S.school]);
    expect(await status("hs")).toMatchObject({ school_account: true, province_id: S.schoolProvince, province_locked: true, missing: ["birth_year", "avatar"] });
    await save("hs", "Bạn Trường", "mu-bao-hiem", S.other as number); // khu vực gửi lên bị bỏ qua
    await one(as("hs"), "select public.set_birth_year($1)", [(await year()) - 12]);
    const st = await status("hs");
    expect(st).toMatchObject({ province_id: S.schoolProvince, needs_parent: false, missing: [], can_save: true });
    const [p] = await db.su<Json>("select province_id, class_name from public.profiles where id = $1", [U.hs]);
    expect(p).toEqual({ province_id: null, class_name: "7A2" });
  });
});

describe("xoá tài khoản (nghiệm thu: xoá sạch dữ liệu)", () => {
  it("xoá auth user → không còn dòng nào ở MỌI bảng có khoá ngoại tới hồ sơ / tài khoản", async () => {
    // Bé Na có: hồ sơ, đổi tỉnh, 2 yêu cầu phụ huynh; thêm yêu cầu sửa năm sinh + một lượt chơi
    await one(as("kid"), "select public.request_birth_year_change($1, 'Khai nhầm')", [(await year()) - 13]);
    const [lv] = await db.su<{ id: string }>("select id from public.levels limit 1");
    const [s] = await db.su<{ id: string }>("insert into public.game_sessions (user_id, level_id) values ($1, $2) returning id", [U.kid, lv.id]);
    await db.su("insert into public.attempts (user_id, level_id, session_id, score, duration_sec) values ($1, $2, $3, 10, 60)", [U.kid, lv.id, s.id]);
    // Mọi cột khoá ngoại trỏ tới auth.users hoặc public.profiles
    const fks = await db.su<{ tbl: string; col: string; del: string }>(`
      select n.nspname || '.' || r.relname tbl, a.attname col, c.confdeltype del
        from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
        join pg_class r on r.oid = c.conrelid join pg_namespace n on n.oid = r.relnamespace
       where c.contype = 'f' and c.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)`);
    expect(fks.length).toBeGreaterThan(10);
    const before: Record<string, number> = {};
    for (const f of fks) before[`${f.tbl}.${f.col}`] = Number((await db.su<{ n: number }>(`select count(*)::int n from ${f.tbl} where ${f.col} = $1`, [U.kid]))[0].n);
    expect(before["public.parent_consents.user_id"]).toBeGreaterThan(0);
    expect(before["public.attempts.user_id"]).toBe(1);
    await db.su("delete from auth.users where id = $1", [U.kid]);
    for (const f of fks) {
      const [r] = await db.su<{ n: number }>(`select count(*)::int n from ${f.tbl} where ${f.col} = $1`, [U.kid]);
      expect(`${f.tbl}.${f.col}=${r.n}`).toBe(`${f.tbl}.${f.col}=0`);
    }
    // Các khoá ngoại "set null" chỉ áp cho cột người duyệt / người tạo / chủ phòng Chơi nhanh tạm thời (không phải dữ liệu của chính học sinh)
    // (uploaded_by / reviewed_by: người tải / người duyệt ảnh dán giao diện xe – migration 035)
    // (author_id / edited_by / moderated_by: tác giả, người sửa bài, người duyệt bình luận Hoạt động – quản trị / giáo viên, migration 055)
    const setNull = fks.filter((f) => f.del === "n").map((f) => `${f.tbl}.${f.col}`).sort();
    expect(setNull.filter((c) => !/(updated_by|decided_by|issued_by|owner_id|user_id|host_user|handled_by|uploaded_by|reviewed_by|created_by|approved_by|validated_by|author_id|edited_by|moderated_by)$/.test(c))).toEqual([]);
  });
});

describe("quyền gọi hàm 022", () => {
  it("chỉ mở đúng hàm cần cho khách / học sinh; tạo mã phụ huynh + kiểm tra lưu điểm chỉ service_role", async () => {
    const fns = await db.su<{ f: string; anon: boolean; auth: boolean; svc: boolean }>(`
      select p.oid::regprocedure::text f,
             has_function_privilege('anon', p.oid, 'execute') anon,
             has_function_privilege('authenticated', p.oid, 'execute') auth,
             has_function_privilege('service_role', p.oid, 'execute') svc
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname = any ($1::text[]) order by 1`,
      [["app_setting_int", "vn_year", "mask_email", "school_province", "needs_parent_consent", "account_status", "can_save_scores", "my_account_status", "profile_save", "set_birth_year", "request_birth_year_change", "my_birth_year_request", "admin_birth_year_requests", "admin_decide_birth_year", "consent_hash", "consent_create", "consent_discard", "consent_view", "consent_decide", "consent_revoke"]]);
    const by = Object.fromEntries(fns.map((x) => [x.f.replace(/\(.*$/, ""), [x.anon, x.auth, x.svc]]));
    expect(Object.keys(by)).toHaveLength(20);
    const anon = Object.entries(by).filter(([, v]) => v[0]).map(([k]) => k).sort();
    const auth = Object.entries(by).filter(([, v]) => v[1]).map(([k]) => k).sort();
    expect(anon).toEqual(["consent_decide", "consent_revoke", "consent_view"]);
    expect(auth).toEqual(["admin_birth_year_requests", "admin_decide_birth_year", "consent_decide", "consent_revoke", "consent_view", "my_account_status", "my_birth_year_request", "profile_save", "request_birth_year_change", "set_birth_year"]);
    for (const f of ["consent_create", "consent_discard", "can_save_scores", "account_status"]) expect(by[f][2]).toBe(true);
    // Bảng mới: client không đọc / ghi thẳng
    for (const t of ["parent_consents", "birth_year_requests", "profile_province_changes", "app_settings"]) {
      const [r] = await db.su<{ s: boolean; i: boolean }>("select has_table_privilege('authenticated', $1, 'select') s, has_table_privilege('anon', $1, 'insert') i", [`public.${t}`]);
      expect([t, r.s, r.i]).toEqual([t, false, false]);
    }
  });
});
