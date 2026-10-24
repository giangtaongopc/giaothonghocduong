// Sa hình A1 GĐ1 (migration 027): số liệu buổi thử ẩn danh – khách gửi được, kiểm tra giá trị, chỉ cập nhật dòng của
// chính máy đó, giới hạn tần suất theo IP đã băm, quản trị "stats" + 2 lớp mới xem được, không trả IP.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb, type Who } from "./harness";

let db: TestDb;
let admin: string;
let plain: string;
const IP = { headers: { "cf-connecting-ip": "203.0.113.7" } };
const run = {
  device: "touch",
  engine: 1,
  durationSec: 95.2,
  movingSec: 80,
  distanceM: 120.5,
  maxSpeedKmh: 14.2,
  oneHandWarnings: 2,
  oneHandFaults: 1,
  footDowns: 3,
  falls: 0,
  lineTouches: 4,
  horns: 2,
  signals: 3,
  looks: 2,
  familiarSec: 31.5,
  fpsAvg: 58.4,
  screen: "844x390",
  tiltUsed: true,
  tiltInverted: false,
  assist: "luyen",
  drill: "so8",
  routeDevCm: 23.4,
  completed: true,
};
const log = (id: string, kind: string, data: object, opts = IP) => db.as("anon" as unknown as Who, "select public.sa_trial_log($1, $2, $3::jsonb)", [id, kind, JSON.stringify(data)], opts);

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('qt@vidu.vn') returning id");
  const [b] = await db.su<{ id: string }>("insert into auth.users (email) values ('hs@vidu.vn') returning id");
  admin = a.id;
  plain = b.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị', 'admin'), ($2, 'Học sinh', 'student')", [admin, plain]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{stats}')", [admin]);
}, 120_000); // dựng database thử chạy hết migration – chậm khi chạy song song nhiều tệp test

describe("sa_trial_log – số liệu buổi thử ẩn danh", () => {
  it("khách gửi được lượt chạy + kết quả kiểm tra bàn phím; gửi lại cùng mã thì cập nhật", async () => {
    const id = randomUUID();
    expect((await log(id, "run", { ...run, durationSec: 10 })).error).toBeFalsy();
    expect((await log(id, "run", run)).error).toBeFalsy();
    const kb = randomUUID();
    expect((await log(kb, "keyboard", { device: "keyboard", engine: 1, kbPassed: ["grip-gas"], kbFailed: ["gas-left-horn"], imeDetected: true })).error).toBeFalsy();
    const rows = await db.su<{ duration_sec: string; ip_hash: string; kb_failed: string[] }>("select duration_sec, ip_hash, kb_failed from public.sa_trial_logs order by kind desc");
    expect(rows.length).toBe(2);
    expect(Number(rows[0].duration_sec)).toBeCloseTo(95.2);
    expect(rows[0].ip_hash).not.toContain("203.0.113.7"); // SECURITY: không lưu IP thật
    expect(rows[1].kb_failed).toEqual(["gas-left-horn"]);
    const [r] = await db.su<{ assist_level: string; drill: string; route_dev_cm: string; completed: boolean }>(
      "select assist_level, drill, route_dev_cm, completed from public.sa_trial_logs where id = $1",
      [id],
    );
    expect(r).toMatchObject({ assist_level: "luyen", drill: "so8", completed: true });
    expect(Number(r.route_dev_cm)).toBeCloseTo(23.4);
  });

  it("từ chối dữ liệu sai: giá trị ngoài khoảng, sai kiểu, thiết bị lạ, mã tổ hợp lạ", async () => {
    for (const bad of [
      { ...run, footDowns: -1 },
      { ...run, durationSec: "10" },
      { ...run, device: "mouse" },
      { ...run, screen: "<script>" },
      { device: "keyboard", engine: 1, kbFailed: ["DROP TABLE"] },
      { ...run, assist: "admin" },
      { ...run, drill: "x" },
    ])
      expect((await log(randomUUID(), "run", bad)).error).toMatch(/sa_trial_invalid/);
  });

  it("không ghi đè được dòng của máy khác (khác IP)", async () => {
    const id = randomUUID();
    await log(id, "run", run);
    const r = await log(id, "run", { ...run, falls: 99 }, { headers: { "cf-connecting-ip": "198.51.100.1" } });
    expect(r.error).toMatch(/sa_trial_invalid/);
  });

  it("giới hạn tần suất theo IP (đã băm)", async () => {
    await db.su("update public.app_settings set value = '5' where key = 'sa_trial_logs_per_ip_hour'");
    const ip = { headers: { "cf-connecting-ip": "192.0.2.50" } };
    for (let i = 0; i < 5; i++) expect((await log(randomUUID(), "run", run, ip)).error).toBeFalsy();
    expect((await log(randomUUID(), "run", run, ip)).error).toMatch(/sa_trial_rate_limited/);
    await db.su("update public.app_settings set value = '600' where key = 'sa_trial_logs_per_ip_hour'");
  });

  it("client không đọc thẳng bảng; chỉ quản trị 'stats' + 2 lớp xem được, không có IP", async () => {
    expect((await db.as({ id: plain, aal: "aal2" }, "select * from public.sa_trial_logs")).error).toMatch(/permission denied/);
    expect((await db.as({ id: plain, aal: "aal2" }, "select public.admin_sa_trials(30)")).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, "select public.admin_sa_trials(30)")).error).toMatch(/mfa_required/);
    const r = await db.as<{ admin_sa_trials: Record<string, unknown>[] }>({ id: admin, aal: "aal2" }, "select public.admin_sa_trials(30)");
    expect(r.error).toBeFalsy();
    const rows = r.rows![0].admin_sa_trials;
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((x) => !("ip_hash" in x))).toBe(true);
  });
});
