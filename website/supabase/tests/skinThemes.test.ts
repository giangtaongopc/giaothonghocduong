// Bộ giao diện sự kiện (migration 034): bật tay, chỉ một bộ bật; bộ đang bật đè giao diện thường của đúng các xe có
// trong bộ; tắt → về thường; bộ đang bật không xoá được; dữ liệu sai bị từ chối; chỉ quyền "skins" + 2 lớp.
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
// giao diện đang dùng (bỏ khoá _assets – đường dẫn ảnh dán, migration 035)
const pub = async () => {
  const { _assets: _, ...rest } = ((await db.as("anon", "select public.skins_public() as s")).rows?.[0] as { s: Record<string, unknown> }).s;
  return rest;
};
const save = async (id: string | null, name: string, skins: object) =>
  db.as<{ id: string }>(A2(), "select public.admin_theme_save($1, $2, null, $3::jsonb) as id", [id, name, JSON.stringify(skins)]);

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('qt@vidu.vn') returning id");
  admin = a.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị', 'admin')", [admin]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{skins}')", [admin]);
}, 120_000); // dựng database thử chạy hết migration – chậm khi chạy song song nhiều tệp test

describe("bộ giao diện sự kiện", () => {
  it("bật tay: bộ đè đúng xe có trong bộ, xe khác giữ giao diện thường; chỉ một bộ bật; tắt thì về thường", async () => {
    // giao diện thường của container + xe buýt
    const normal = { colors: { cab: "#111111" } };
    await db.as(A2(), "select public.admin_skin_save_draft('container', $1::jsonb)", [JSON.stringify(normal)]);
    await db.as(A2(), "select public.admin_skin_publish('container')");
    const t1 = (await save(null, "Tháng ATGT", { "xe-buyt": { colors: { body: "#2E8B57" } } })).rows![0].id;
    const t2 = (await save(null, "Khai giảng", { container: { colors: { cab: "#E5383B" } } })).rows![0].id;
    expect(await pub()).toEqual({ container: normal }); // chưa bật bộ nào
    expect((await db.as(A2(), "select public.admin_theme_activate($1)", [t1])).error).toBeFalsy();
    expect(await pub()).toEqual({ container: normal, "xe-buyt": { colors: { body: "#2E8B57" } } });
    expect((await db.as(A2(), "select public.admin_theme_activate($1)", [t2])).error).toBeFalsy();
    expect(await pub()).toEqual({ container: { colors: { cab: "#E5383B" } } });
    const [n] = await db.su<{ n: number }>("select count(*)::int as n from public.skin_themes where active");
    expect(n.n).toBe(1);
    // đang bật thì không xoá được
    expect((await db.as(A2(), "select public.admin_theme_delete($1)", [t2])).error).toMatch(/theme_active/);
    expect((await db.as(A2(), "select public.admin_theme_activate(null)")).error).toBeFalsy();
    expect(await pub()).toEqual({ container: normal });
    expect((await db.as(A2(), "select public.admin_theme_delete($1)", [t2])).error).toBeFalsy();
    const logs = await db.su<{ action: string }>("select action from public.admin_actions where action like 'theme.%' order by id");
    expect(logs.map((l) => l.action)).toEqual(["theme.create", "theme.create", "theme.activate", "theme.activate", "theme.deactivate", "theme.delete"]);
  });

  it("từ chối dữ liệu sai và người không có quyền", async () => {
    for (const [name, skins] of [
      ["A", {}],
      ["Bộ sai màu", { container: { colors: { cab: "red" } } }],
      ["Bộ xe lạ", { "xe-khong-co": { colors: {} } }],
    ] as const) {
      expect((await save(null, name, skins)).error, name).toBeTruthy();
    }
    expect((await db.as("anon", "select public.admin_theme_save(null, 'Bộ', null, '{}'::jsonb)")).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, "select public.admin_themes()")).error).toMatch(/mfa_required/);
  });
});
