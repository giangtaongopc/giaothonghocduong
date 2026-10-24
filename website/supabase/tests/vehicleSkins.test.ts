// Giao diện xe (migration 033): ai cũng đọc được bản ĐANG DÙNG; chỉ quản trị có quyền "skins" + đăng nhập 2 lớp mới lưu
// nháp / xuất bản; dữ liệu sai dạng bị từ chối; nháp rỗng xuất bản = về mặc định; mọi thao tác có nhật ký; danh sách
// mã giao diện trong SQL khớp danh mục trong code.
import { beforeAll, describe, expect, it } from "vitest";
import { SKIN_SPECS } from "../../src/game/skins/specs";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let other: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
// giao diện đang dùng (bỏ khoá _assets – đường dẫn ảnh dán, migration 035)
const pub = async () => {
  const { _assets: _, ...rest } = ((await db.as("anon", "select public.skins_public() as s")).rows?.[0] as { s: Record<string, unknown> }).s;
  return rest;
};

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('qt@vidu.vn') returning id");
  const [b] = await db.su<{ id: string }>("insert into auth.users (email) values ('gv@vidu.vn') returning id");
  admin = a.id;
  other = b.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị', 'admin'), ($2, 'Quản trị khác', 'admin')", [admin, other]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{skins}'), ($2, '{stats}')", [admin, other]);
}, 120_000); // dựng database thử chạy hết migration – chậm khi chạy song song nhiều tệp test

describe("giao diện xe – quyền", () => {
  it("danh sách mã giao diện trong SQL khớp danh mục trong code", async () => {
    const [r] = await db.su<{ ids: string[] }>("select public.vehicle_skin_ids() as ids");
    expect([...r.ids].sort()).toEqual(SKIN_SPECS.map((s) => s.id).sort());
  });

  it("khách không lưu được; quản trị thiếu quyền / chưa qua 2 lớp cũng không", async () => {
    const v = JSON.stringify({ colors: { cab: "#123456" } });
    expect((await db.as("anon", "select public.admin_skin_save_draft('container', $1::jsonb)", [v])).error).toBeTruthy();
    expect((await db.as({ id: other, aal: "aal2" }, "select public.admin_skin_save_draft('container', $1::jsonb)", [v])).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, "select public.admin_skin_save_draft('container', $1::jsonb)", [v])).error).toMatch(/mfa_required/);
    expect((await db.as("anon", "select * from public.vehicle_skins")).error).toBeTruthy();
  });
});

describe("giao diện xe – nháp, xuất bản, về mặc định", () => {
  it("lưu nháp chưa hiện cho mọi người; xuất bản thì hiện; nháp rỗng xuất bản = về mặc định", async () => {
    const v = { colors: { cab: "#123456" }, texts: { banner: { text: "AN TOÀN GIAO THÔNG", bg: "#FFFFFF", fg: "#000000" } } };
    expect((await db.as(A2(), "select public.admin_skin_save_draft('container', $1::jsonb)", [JSON.stringify(v)])).error).toBeFalsy();
    expect(await pub()).toEqual({});
    expect((await db.as(A2(), "select public.admin_skin_publish('container')")).error).toBeFalsy();
    expect(await pub()).toEqual({ container: v });
    // quản trị xem được nháp + tên người sửa
    const list = (await db.as(A2(), "select public.admin_skins() as l")).rows?.[0] as { l: { id: string; updated_by_name: string }[] };
    expect(list.l[0]).toMatchObject({ id: "container", updated_by_name: "Quản trị" });
    // về mặc định
    expect((await db.as(A2(), "select public.admin_skin_save_draft('container', null)")).error).toBeFalsy();
    expect(await pub()).toEqual({ container: v });
    expect((await db.as(A2(), "select public.admin_skin_publish('container')")).error).toBeFalsy();
    expect(await pub()).toEqual({});
    const logs = await db.su<{ action: string }>("select action from public.admin_actions where action like 'skin.%' order by id");
    expect(logs.map((l) => l.action)).toEqual(["skin.save_draft", "skin.publish", "skin.save_draft", "skin.publish"]);
  });

  it("từ chối dữ liệu sai dạng và mã giao diện lạ", async () => {
    for (const [id, bad] of [
      ["container", { colors: { cab: "red" } }],
      ["container", { colors: { cab: "#12345" } }],
      ["container", { hack: 1 }],
      ["container", { texts: { banner: { text: "", bg: "#FFFFFF", fg: "#000000" } } }],
      ["container", { texts: { banner: { text: "A".repeat(81), bg: "#FFFFFF", fg: "#000000" } } }],
      ["dong-xe-may", { palette: [] }],
      ["dong-xe-may", { palette: Array(17).fill("#FFFFFF") }],
      ["xe-khong-co", { colors: { cab: "#123456" } }],
    ] as const) {
      expect((await db.as(A2(), "select public.admin_skin_save_draft($1, $2::jsonb)", [id, JSON.stringify(bad)])).error, JSON.stringify(bad)).toBeTruthy();
    }
  });
});
