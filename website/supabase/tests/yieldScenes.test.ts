// THUẬT TOÁN E – migration 040 (cảnh "Tự dựng ngã tư" lưu thành câu chờ duyệt):
// 1) chỉ quản trị có quyền contest_bank + đăng nhập 2 lớp lưu / xem / duyệt được; học sinh, giáo viên, khách bị chặn;
// 2) RLS: không ai đọc thẳng bảng (lời giải chứa đáp án);
// 3) kiểm dạng cảnh: số nhánh, số xe, xe ở nhánh không có, lời giải không xác định được → từ chối.
// Cảnh thử lấy từ bộ kiểm tra Chương VI + lời giải của Thuật toán E.
import { beforeAll, describe, expect, it } from "vitest";
import { CHUONG6 } from "../functions/_shared/algo/yield/chuong6";
import { RULESET_VERSION } from "../functions/_shared/algo/yield/rules";
import { solve } from "../functions/_shared/algo/yield/solve";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let plain: string;
let teacher: string;
let student: string;
const scene = CHUONG6[1].scene;
const summary = (s = scene) => {
  const r = solve(s);
  return { status: r.status, layers: r.layers, waiting: r.waiting.map((w) => w.id), rules: r.rulesUsed };
};
const save = (who: Parameters<TestDb["as"]>[0], sc: unknown = scene, sol: unknown = summary()) =>
  db.as<{ r: string }>(who, "select public.admin_yield_scene_save($1, $2::jsonb, $3, $4::jsonb) as r", [
    "Ngã tư thử",
    JSON.stringify(sc),
    RULESET_VERSION,
    JSON.stringify(sol),
  ]);

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.user("qt-e@vidu.vn", "admin", "Quản trị E");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{contest_bank}')", [admin]);
  plain = await db.user("qt-khac@vidu.vn", "admin", "QT không kho đề");
  teacher = await db.user("gv-e@vidu.vn", "teacher", "Giáo viên");
  student = await db.user("hs-e@vidu.vn", "student", "Học sinh");
}, 120_000);

describe("040 – cảnh tự dựng chờ duyệt", () => {
  it("quản trị có quyền kho đề + 2 lớp lưu được → chờ duyệt → duyệt", async () => {
    const r = await save({ id: admin, aal: "aal2" });
    expect(r.error).toBeUndefined();
    const id = r.rows![0].r;
    const list = await db.as<{ r: { id: string; status: string; mine: boolean }[] }>(
      { id: admin, aal: "aal2" },
      "select public.admin_yield_scenes('cho-duyet') as r",
    );
    expect(list.rows![0].r.some((x) => x.id === id && x.status === "cho-duyet" && x.mine)).toBe(true);
    expect((await db.as({ id: admin, aal: "aal2" }, "select public.admin_yield_scene_review($1, 'da-duyet')", [id])).error).toBeUndefined();
    const st = await db.su<{ status: string; reviewed_by: string }>("select status, reviewed_by from public.yield_scenes where id = $1", [id]);
    expect(st[0]).toEqual({ status: "da-duyet", reviewed_by: admin });
  });

  it("chưa đăng nhập 2 lớp, quản trị không có quyền, giáo viên, học sinh, khách: bị chặn", async () => {
    expect((await save({ id: admin, aal: "aal1" })).error).toBeTruthy();
    expect((await save({ id: plain, aal: "aal2" })).error).toBeTruthy();
    expect((await save({ id: teacher, aal: "aal2" })).error).toBeTruthy();
    expect((await save({ id: student })).error).toBeTruthy();
    expect((await save("anon")).error).toBeTruthy();
    expect((await db.as({ id: student }, "select public.admin_yield_scenes(null)")).error).toBeTruthy();
  });

  it("RLS: học sinh / khách / quản trị không đọc thẳng bảng (lời giải chứa đáp án)", async () => {
    for (const who of [{ id: student }, "anon" as const, { id: admin, aal: "aal2" as const }]) {
      const r = await db.as(who, "select count(*) from public.yield_scenes");
      expect(r.error).toMatch(/permission denied/);
    }
  });

  it("kiểm dạng: xe ở nhánh không có, quá ít xe, lời giải không xác định → từ chối", async () => {
    const A = { id: admin, aal: "aal2" as const };
    const bad = { ...scene, vehicles: [{ ...scene.vehicles[0], arm: "X" }, scene.vehicles[1]] };
    expect((await save(A, bad)).error).toMatch(/yield_scene_invalid:vehicle/);
    expect((await save(A, { ...scene, vehicles: [scene.vehicles[0]] })).error).toMatch(/yield_scene_invalid:vehicles/);
    expect((await save(A, scene, { ...summary(), status: "khong-du-xac-dinh" })).error).toMatch(/yield_scene_invalid:solution/);
    expect((await save(A, { ...scene, kind: "nga-sau" })).error).toMatch(/yield_scene_invalid:kind/);
  });
});
