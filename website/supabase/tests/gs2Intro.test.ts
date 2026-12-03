// Phần mở đầu /game-3d (migration 073): ai cũng đọc được cấu hình ĐANG BẬT (chỉ đường dẫn); chỉ quản trị quyền "sound" + đăng
// nhập 2 lớp mới tải tệp vào kho gs2-intro và đổi cấu hình; tệp phải có thật trong kho, phải khai giấy phép; có nhật ký.
// (PGlite + stub Supabase – không chứng minh migration đã chạy trên Supabase thật.)
import { beforeAll, describe, expect, it } from "vitest";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let other: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
const pub = async () => ((await db.as("anon", "select public.gs2_intro_public() as p")).rows?.[0] as { p: Record<string, unknown> }).p;
const V = "video/11111111-2222-4333-8444-555555555555.mp4";
const P = "poster/66666666-7777-4888-9999-aaaaaaaaaaaa.webp";
const save = "select public.admin_gs2_intro_save($1, $2, $3, $4, $5, $6)";

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('intro@vidu.vn') returning id");
  const [b] = await db.su<{ id: string }>("insert into auth.users (email) values ('khac2@vidu.vn') returning id");
  admin = a.id;
  other = b.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị media', 'admin'), ($2, 'Quản trị khác', 'admin')", [admin, other]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{sound}'), ($2, '{skins}')", [admin, other]);
}, 120_000);

describe("phần mở đầu game 3D – quyền", () => {
  it("mặc định tắt: web dùng phần mở đầu tự vẽ", async () => {
    expect(await pub()).toEqual({ enabled: false });
  });

  it("khách / thiếu quyền / chưa 2 lớp không đổi được; không đọc thẳng bảng", async () => {
    const args = [false, null, null, null, null, null];
    expect((await db.as("anon", save, args)).error).toBeTruthy();
    expect((await db.as({ id: other, aal: "aal2" }, save, args)).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, save, args)).error).toMatch(/mfa_required/);
    expect((await db.as("anon", "select public.admin_gs2_intro()")).error).toBeTruthy();
    expect((await db.as("anon", "select * from public.gs2_intro_settings")).error).toBeTruthy();
    expect((await db.as(A2(), "select * from public.gs2_intro_settings")).error).toBeTruthy();
  });

  it("chỉ người có quyền + 2 lớp được tải tệp vào kho gs2-intro, đúng dạng tên (video mp4/webm, ảnh bìa)", async () => {
    const ins = (name: string) => `insert into storage.objects (bucket_id, name) values ('gs2-intro', '${name}')`;
    expect((await db.as({ id: other, aal: "aal2" }, ins(V))).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, ins(V))).error).toBeTruthy();
    expect((await db.as(A2(), ins("video/la.html"))).error).toBeTruthy();
    expect((await db.as(A2(), ins("video/11111111-2222-4333-8444-555555555555.exe"))).error).toBeTruthy();
    expect((await db.as(A2(), ins(V))).error).toBeFalsy();
    expect((await db.as(A2(), ins(P))).error).toBeFalsy();
  });
});

describe("phần mở đầu game 3D – lưu cấu hình", () => {
  it("tệp phải có thật trong kho; video phải khai giấy phép trong danh mục", async () => {
    const missing = "video/99999999-2222-4333-8444-555555555555.webm";
    expect((await db.as(A2(), save, [true, missing, null, 1000, "CC0 1.0", null])).error).toMatch(/gs2_intro_missing:video/);
    expect((await db.as(A2(), save, [true, V, null, 1000, "Tự chế", null])).error).toMatch(/gs2_intro_invalid:license/);
    expect((await db.as(A2(), save, [true, null, null, null, null, null])).error).toMatch(/gs2_intro_invalid/);
  });

  it("bật video + ảnh bìa → công khai chỉ đường dẫn; tắt → về phần tự vẽ; có nhật ký", async () => {
    expect((await db.as(A2(), save, [true, V, P, 5_000_000, "Tự sáng tác / tự thu", "Nhóm học sinh THPT"])).error).toBeFalsy();
    expect(await pub()).toEqual({ enabled: true, video_path: V, poster_path: P, credit: "Nhóm học sinh THPT" });
    const adm = ((await db.as(A2(), "select public.admin_gs2_intro() as a")).rows?.[0] as { a: Record<string, unknown> }).a;
    expect(adm).toMatchObject({
      enabled: true,
      video_path: V,
      license: "Tự sáng tác / tự thu",
      credit: "Nhóm học sinh THPT",
      updated_by_name: "Quản trị media",
    });
    expect((await db.as(A2(), save, [false, V, P, 5_000_000, "Tự sáng tác / tự thu", null])).error).toBeFalsy();
    expect(await pub()).toEqual({ enabled: false });
    const logs = await db.su<{ action: string }>("select action from public.admin_actions where action = 'game_intro.save'");
    expect(logs.length).toBe(2);
  });
});
