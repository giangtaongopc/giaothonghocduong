// Sổ lỗi "Hành trình đến trường" (migration 070): chỉ người đã đăng nhập + được lưu điểm mới lưu; máy chủ kiểm tra mã lỗi,
// khoảng giá trị, tính lại điểm an toàn từ danh sách lỗi; gửi lại cùng mã lượt không tạo dòng mới; học sinh chỉ xem lượt
// của mình; quản trị cần quyền "scores" + đăng nhập 2 lớp; không ai đọc thẳng bảng. Trọng số trong SQL khớp code.
import { beforeAll, describe, expect, it } from "vitest";
import { MISTAKE_WEIGHT } from "../../src/journey/mistakes";
import { TestDb, type Who } from "./harness";

let db: TestDb;
type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const U: Record<string, string> = {};
const as = (k: string): Who => ({ id: U[k] });

async function one(who: Who | "anon", sql: string, params: unknown[] = []): Promise<Json> {
  const r = await db.as(who as Who, sql, params);
  if (r.error) throw new Error(r.error);
  return Object.values((r.rows?.[0] ?? {}) as object)[0];
}
const err = async (who: Who | "anon", sql: string, params: unknown[] = []) => (await db.as(who as Who, sql, params)).error;
const save = (who: Who | "anon", id: string, data: object) => one(who, "select public.journey_run_save($1::uuid, $2::jsonb)", [id, JSON.stringify(data)]);
const saveErr = (who: Who | "anon", id: string, data: object) => err(who, "select public.journey_run_save($1::uuid, $2::jsonb)", [id, JSON.stringify(data)]);

const ID = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const RUN = {
  map: "tdn",
  kind: "parent",
  vehicle: "motorbike",
  arrived: true,
  startMin: 405,
  arriveMin: 421.5,
  playSec: 610,
  routeM: 4200,
  selfM: 2100,
  ffM: 2100,
  detours: 1,
  score: 100, // trình duyệt gửi – máy chủ bỏ qua, tự tính lại
  mistakes: [
    { code: "khong-cai-quai", t: 0, x: -2300, y: 1200 },
    { code: "vung-mu-xe-lon", t: 300.44, x: -800, y: 400, vehicleType: "truck" },
  ],
};

async function adult(k: string, opts: { profile?: boolean } = {}) {
  const [u] = await db.su<{ id: string }>("insert into auth.users (email, email_confirmed_at) values ($1, now()) returning id", [`${k}@vidu.vn`]);
  U[k] = u.id;
  if (opts.profile === false) return;
  const prov = (await db.su<{ id: number }>("select id from public.provinces order by id limit 1"))[0].id;
  await one(as(k), "select public.profile_save($1, 'cu-meo', $2::smallint)", [`Bạn ${k}`, prov]);
  const y = (await db.su<{ y: number }>("select public.vn_year() y"))[0].y;
  await one(as(k), "select public.set_birth_year($1)", [y - 30]);
}

beforeAll(async () => {
  db = await TestDb.create();
  await adult("hs");
  await adult("ban");
  await adult("moi", { profile: false });
  await adult("qt");
  await adult("qt2");
  await db.su("update public.profiles set role = 'admin' where id = any($1::uuid[])", [[U.qt, U.qt2]]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{scores}'), ($2, '{skins}')", [U.qt, U.qt2]);
}, 120_000);

describe("sổ lỗi hành trình – lưu", () => {
  it("trọng số trừ điểm trong SQL khớp src/journey/mistakes.ts", async () => {
    for (const [code, w] of Object.entries(MISTAKE_WEIGHT)) {
      const [r] = await db.su<{ w: number }>("select public.journey_mistake_weight($1) w", [code]);
      expect(r.w, code).toBe(w);
    }
    expect((await db.su<{ w: number | null }>("select public.journey_mistake_weight('ma-la') w"))[0].w).toBeNull();
  });

  it("khách: không gọi được hàm; chưa đủ hồ sơ: không lưu, báo lý do", async () => {
    expect(await saveErr("anon", ID(1), RUN)).toMatch(/permission denied/);
    expect(await save(as("moi"), ID(2), RUN)).toEqual({ saved: false, reason: "not_allowed" });
  });

  it("lưu một lượt: điểm an toàn tính lại trên máy chủ, muộn giờ theo giờ tới nơi; gửi lại không tạo dòng mới", async () => {
    expect(await save(as("hs"), ID(10), RUN)).toEqual({ saved: true, score: 100 - 10 - 15 });
    expect(await save(as("hs"), ID(10), RUN)).toEqual({ saved: true });
    const [row] = await db.su<Json>("select * from public.journey_runs where id = $1", [ID(10)]);
    expect(row).toMatchObject({ user_id: U.hs, kind: "parent", vehicle: "motorbike", arrived: true, late: true, safety_score: 75, detours: 1 });
    expect(row.mistakes).toEqual([
      { code: "khong-cai-quai", t: 0, x: -2300, y: 1200 },
      { code: "vung-mu-xe-lon", t: 300.4, x: -800, y: 400, vehicleType: "truck" },
    ]);
    expect((await db.su<{ n: number }>("select count(*)::int n from public.journey_runs where id = $1", [ID(10)]))[0].n).toBe(1);
  });

  it("từ chối dữ liệu sai: mã lỗi lạ, cách đi lạ, quá 200 lỗi, số ngoài khoảng, thiếu arrived", async () => {
    const bad: object[] = [
      { ...RUN, mistakes: [{ code: "ma-la", t: 1, x: 0, y: 0 }] },
      { ...RUN, kind: "may-bay" },
      { ...RUN, vehicle: "tau-hoa" },
      { ...RUN, mistakes: Array.from({ length: 201 }, () => ({ code: "va-cham", t: 1, x: 0, y: 0 })) },
      { ...RUN, playSec: 99999 },
      { ...RUN, mistakes: [{ code: "va-cham", t: 1, x: 99999, y: 0 }] },
      { ...RUN, mistakes: [{ code: "va-cham", t: 1, x: 0, y: 0, vehicleType: "phi-thuyen" }] },
      { ...RUN, arrived: "co" },
    ];
    for (const [i, d] of bad.entries()) expect(await saveErr(as("hs"), ID(100 + i), d), String(i)).toMatch(/journey_invalid/);
  });

  it("071: cách đi xe máy 50cc + lỗi đi xe máy trên vỉa hè", async () => {
    const moto = { ...RUN, kind: "moto", vehicle: null, mistakes: [{ code: "xe-may-tren-via-he", t: 20, x: 10, y: 5 }] };
    expect(await save(as("ban"), ID(30), moto)).toEqual({ saved: true, score: 90 });
    const [row] = await db.su<Json>("select kind, safety_score from public.journey_runs where id = $1", [ID(30)]);
    expect(row).toEqual({ kind: "moto", safety_score: 90 });
  });

  it("điểm không âm khi nhiều lỗi; đúng giờ khi tới trước 7:00", async () => {
    const many = { ...RUN, arriveMin: 415, mistakes: Array.from({ length: 5 }, (_, i) => ({ code: "va-cham", t: i, x: 0, y: 0 })) };
    expect(await save(as("hs"), ID(11), many)).toEqual({ saved: true, score: 0 });
    const [row] = await db.su<Json>("select late, safety_score from public.journey_runs where id = $1", [ID(11)]);
    expect(row).toEqual({ late: false, safety_score: 0 });
  });
});

describe("sổ lỗi hành trình – xem", () => {
  it("học sinh chỉ thấy lượt của mình; không đọc thẳng bảng", async () => {
    const mine = await one(as("hs"), "select public.journey_my_runs(10)");
    expect(mine.total).toBe(2);
    expect(mine.runs.every((r: Json) => !("user_id" in r))).toBe(true);
    expect(mine.top_mistakes[0]).toEqual({ code: "va-cham", times: 5 });
    expect((await one(as("ban"), "select public.journey_my_runs(10)")).total).toBe(1);
    expect(await err("anon", "select public.journey_my_runs(10)")).toMatch(/permission denied/);
    expect(await err(as("hs"), "select * from public.journey_runs")).toBeTruthy();
    expect(await err("anon", "select * from public.journey_runs")).toBeTruthy();
  });

  it("quản trị: cần quyền scores + đăng nhập 2 lớp", async () => {
    const q = "select public.admin_journey_runs(30)";
    expect(await err(as("hs"), q)).toBeTruthy();
    expect(await err({ id: U.qt2, aal: "aal2" }, q)).toBeTruthy();
    expect(await err({ id: U.qt, aal: "aal1" }, q)).toMatch(/mfa_required/);
    const rows = await one({ id: U.qt, aal: "aal2" }, q);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ display_name: "Bạn hs" });
  });

  it("072: lượt thua (chưa tới trường) vẫn lưu, nhưng không tính vào đúng giờ / an toàn cao nhất", async () => {
    const fail = { ...RUN, kind: "walk", vehicle: null, arrived: false, arriveMin: 410, mistakes: [] };
    expect(await save(as("ban"), ID(31), fail)).toEqual({ saved: true, score: 100 });
    const mine = await one(as("ban"), "select public.journey_my_runs(10)");
    expect(mine).toMatchObject({ total: 2, failed: 1, on_time: 0, best: 90 });
    expect(mine.runs[0]).toMatchObject({ arrived: false, safety_score: 100 });
  });
});
