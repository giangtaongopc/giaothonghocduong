// Ảnh dán + dạng dữ liệu trang quản trị gửi lên (migration 035):
// - dữ liệu compactSkin của MỌI xe (đã sửa một màu / chữ / bảng màu) qua được bộ kiểm tra máy chủ (giao diện thường + bộ);
// - chỉ ảnh ĐÃ DUYỆT mới dán được; skins_public trả đường dẫn ảnh đã duyệt đang dùng; ảnh bị từ chối thì không trả;
// - không tự duyệt ảnh mình tải (trừ quản trị cao nhất); ảnh đang dùng không xoá được.
import { randomUUID } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { compactSkin, defaultSkin, SKIN_SPECS } from "../../src/game/skins/specs";
import { TestDb } from "./harness";

let db: TestDb;
let a1: string;
let a2: string;
let sa: string;
const as = (id: string) => ({ id, aal: "aal2" as const });
const pub = async () => ((await db.as("anon", "select public.skins_public() as s")).rows?.[0] as { s: Record<string, unknown> }).s;
async function asset(by: string, status = "pending"): Promise<string> {
  const id = randomUUID();
  await db.su(
    "insert into public.skin_assets (id, path, mime, bytes, width, height, sha256, status, uploaded_by) values ($1, $2, 'image/png', 1000, 100, 50, $3, $4, $5)",
    [id, `decals/${id}.png`, randomUUID().replace(/-/g, "").padEnd(64, "0"), status, by],
  );
  return id;
}

beforeAll(async () => {
  db = await TestDb.create();
  const users = await db.su<{ id: string }>("insert into auth.users (email) values ('a1@vidu.vn'), ('a2@vidu.vn'), ('sa@vidu.vn') returning id");
  [a1, a2, sa] = users.map((u) => u.id);
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'QT 1', 'admin'), ($2, 'QT 2', 'admin'), ($3, 'QT cao nhất', 'super_admin')", [a1, a2, sa]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{skins}'), ($2, '{skins}')", [a1, a2]);
}, 120_000); // dựng database thử chạy hết migration – chậm khi chạy song song nhiều tệp test

describe("dữ liệu trang quản trị gửi lên", () => {
  it("mọi xe: bản đã sửa (dạng gọn) lưu nháp + lưu bộ đều qua bộ kiểm tra máy chủ", async () => {
    const theme: Record<string, unknown> = {};
    for (const s of SKIN_SPECS) {
      const v = defaultSkin(s.id);
      if (s.colors[0]) v.colors[s.colors[0].key] = "#123456";
      if (s.texts[0]) v.texts[s.texts[0].key].text = "AN TOÀN GIAO THÔNG";
      if (s.palette) v.palette = ["#111111", "#222222"];
      const wire = compactSkin(s.id, v);
      expect(wire).not.toHaveProperty("decals"); // ô dán trống không gửi
      if (!s.palette) expect(wire).not.toHaveProperty("palette");
      const r = await db.as(as(a1), "select public.admin_skin_save_draft($1, $2::jsonb)", [s.id, JSON.stringify(wire)]);
      expect(r.error, s.id).toBeFalsy();
      theme[s.id] = wire;
    }
    expect((await db.as(as(a1), "select public.admin_theme_save(null, 'Đủ xe', null, $1::jsonb)", [JSON.stringify(theme)])).error).toBeFalsy();
  });
});

describe("ảnh dán", () => {
  it("chỉ ảnh đã duyệt mới dán được; công khai trả đường dẫn ảnh đã duyệt đang dùng", async () => {
    const pending = await asset(a1);
    const bad = { decals: { side: pending } };
    expect((await db.as(as(a2), "select public.admin_skin_save_draft('container', $1::jsonb)", [JSON.stringify(bad)])).error).toMatch(/decal_not_approved/);
    // không tự duyệt ảnh mình tải; người khác duyệt được
    expect((await db.as(as(a1), "select public.admin_skin_asset_review($1, true, null)", [pending])).error).toMatch(/asset_self_review/);
    expect((await db.as(as(a2), "select public.admin_skin_asset_review($1, true, null)", [pending])).error).toBeFalsy();
    expect((await db.as(as(a2), "select public.admin_skin_save_draft('container', $1::jsonb)", [JSON.stringify(bad)])).error).toBeFalsy();
    await db.as(as(a2), "select public.admin_skin_publish('container')");
    const p = await pub();
    expect(p._assets).toEqual({ [pending]: `decals/${pending}.png` });
    // đang dùng → không xoá được
    expect((await db.as(as(a1), "select public.admin_skin_asset_delete($1)", [pending])).error).toMatch(/asset_in_use/);
    // bị từ chối sau đó → công khai không còn trả đường dẫn (web không dán)
    expect((await db.as(as(sa), "select public.admin_skin_asset_review($1, false, 'sai logo')", [pending])).error).toBeFalsy();
    expect((await pub())._assets).toEqual({});
  });

  it("quản trị cao nhất tự duyệt được; ảnh không dùng thì xoá được (trả đường dẫn tệp)", async () => {
    const mine = await asset(sa);
    expect((await db.as(as(sa), "select public.admin_skin_asset_review($1, true, null)", [mine])).error).toBeFalsy();
    const r = await db.as<{ p: string }>(as(sa), "select public.admin_skin_asset_delete($1) as p", [mine]);
    expect(r.rows?.[0].p).toBe(`decals/${mine}.png`);
    expect((await db.as("anon", "select * from public.skin_assets")).error).toBeTruthy();
  });
});

describe("kiểu xe cùng khung (migration 036)", () => {
  it("lưu được danh sách kiểu xe; từ chối kiểu sai dạng / rỗng", async () => {
    const ok = { palette: ["#111111"], styles: ["sedan", "taxi"] };
    expect((await db.as(as(a1), "select public.admin_skin_save_draft('dong-o-to', $1::jsonb)", [JSON.stringify(ok)])).error).toBeFalsy();
    for (const bad of [{ styles: [] }, { styles: ["Taxi!"] }, { styles: "sedan" }]) {
      expect((await db.as(as(a1), "select public.admin_skin_save_draft('dong-o-to', $1::jsonb)", [JSON.stringify(bad)])).error, JSON.stringify(bad)).toBeTruthy();
    }
  });
});
