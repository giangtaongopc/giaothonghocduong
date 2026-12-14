// Thoát Điểm Mù (migration 082): ảnh nhiều tấm / nguồn tham khảo / bối cảnh 7 mục. Người xem chỉ đọc dòng ĐÃ ĐĂNG qua
// RLS (không hàm security definer nào cho anon); chỉ quản trị có quyền "diem_mu" + 2 lớp mới ghi (qua hàm admin_dm_*);
// ảnh đã đăng bắt buộc có tác giả + giấy phép, ảnh không tự chụp phải có link nguồn; kho ảnh chỉ nhận đúng dạng tên.
import { beforeAll, describe, expect, it } from "vitest";
import { DM_LICENSES } from "../../src/diemMu/constants";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let other: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
const U1 = "11111111-2222-4333-8444-555555555555";
const U2 = "66666666-7777-4888-9999-aaaaaaaaaaaa";
const P1 = `anh/BM002/${U1}.webp`;
const P2 = `anh/BM002/${U2}.webp`;
const ins = (name: string) => `insert into storage.objects (bucket_id, name) values ('thoat-diem-mu', '${name}')`;

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('dm@vidu.vn') returning id");
  const [b] = await db.su<{ id: string }>("insert into auth.users (email) values ('khac@vidu.vn') returning id");
  admin = a.id;
  other = b.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị điểm mù', 'admin'), ($2, 'Quản trị khác', 'admin')", [admin, other]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{diem_mu}'), ($2, '{sound}')", [admin, other]);
}, 120_000);

describe("điểm mù – danh mục", () => {
  it("quyền diem_mu có trong danh sách; giấy phép khớp code", async () => {
    const [r] = await db.su<{ l: string[]; g: string[] }>("select public.admin_perm_list() l, public.dm_licenses() g");
    expect(r.l).toContain("diem_mu");
    expect(r.l).toContain("sound");
    expect([...r.g].sort()).toEqual([...DM_LICENSES].sort());
  });
});

describe("điểm mù – kho ảnh", () => {
  it("chỉ người có quyền + 2 lớp tải được, đúng dạng tên", async () => {
    expect((await db.as("anon", ins(P1))).error).toBeTruthy();
    expect((await db.as({ id: other, aal: "aal2" }, ins(P1))).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, ins(P1))).error).toBeTruthy();
    expect((await db.as(A2(), ins("anh/BM002/la.html"))).error).toBeTruthy();
    expect((await db.as(A2(), ins(`anh/XYZ/${U1}.webp`))).error).toBeTruthy();
    expect((await db.as(A2(), ins(`khac/BM002/${U1}.webp`))).error).toBeTruthy();
    expect((await db.as(A2(), ins(P1))).error).toBeFalsy();
    expect((await db.as(A2(), ins(P2))).error).toBeFalsy();
  });
});

describe("điểm mù – ảnh", () => {
  const add = (p: string) => `select public.admin_dm_image_add('${p}', 50000, 960, 600, 'Hai ô tô đỗ che học sinh') as id`;

  it("khách / thiếu quyền / chưa 2 lớp không ghi được; không ghi thẳng bảng", async () => {
    expect((await db.as("anon", add(P1))).error).toBeTruthy();
    expect((await db.as({ id: other, aal: "aal2" }, add(P1))).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, add(P1))).error).toMatch(/mfa_required/);
    const raw = `insert into public.dm_images (id, situation_id, path, bytes, alt) values ('${U1}', 'BM002', '${P1}', 1, 'abc')`;
    expect((await db.as(A2(), raw)).error).toBeTruthy();
    expect((await db.as(A2(), `update public.dm_contexts set mat_do = 'x'`)).error).toBeTruthy();
  });

  it("tệp chưa có trong kho thì không đăng ký được", async () => {
    const p = `anh/BM003/${U1}.webp`;
    expect((await db.as(A2(), add(p))).error).toMatch(/dm_image_missing/);
  });

  it("đăng ký 2 ảnh, mới vào là nháp, thứ tự tăng dần; khách chưa thấy", async () => {
    const r1 = await db.as<{ id: string }>(A2(), add(P1));
    const r2 = await db.as<{ id: string }>(A2(), add(P2));
    expect(r1.error).toBeFalsy();
    expect(r1.rows?.[0].id).toBe(U1);
    expect(r2.rows?.[0].id).toBe(U2);
    const rows = await db.su<{ status: string; sort_order: number }>("select status, sort_order from public.dm_images order by sort_order");
    expect(rows).toEqual([
      { status: "nhap", sort_order: 0 },
      { status: "nhap", sort_order: 1 },
    ]);
    expect((await db.as("anon", "select id from public.dm_images")).rows).toEqual([]);
    expect((await db.as({ id: other, aal: "aal2" }, "select id from public.dm_images")).rows).toEqual([]);
    expect((await db.as(A2(), "select id from public.dm_images")).rows).toHaveLength(2);
  });

  it("đăng ảnh khi thiếu tác giả / giấy phép / link nguồn bị từ chối", async () => {
    const upd = (d: object) => `select public.admin_dm_image_update('${U1}', '${JSON.stringify(d)}'::jsonb)`;
    expect((await db.as(A2(), upd({ status: "da_dang" }))).error).toMatch(/dm_invalid/);
    expect((await db.as(A2(), upd({ status: "da_dang", author: "Báo X", license: "CC BY 4.0" }))).error).toMatch(/dm_invalid/);
    expect((await db.as(A2(), upd({ license: "Mượn đại" }))).error).toMatch(/dm_invalid/);
    expect((await db.as(A2(), upd({ source_url: "http://khong-an-toan.vn" }))).error).toMatch(/dm_invalid/);
    expect((await db.as(A2(), upd({ khoa_la: 1 }))).error).toMatch(/dm_invalid:key/);
    // đủ điều kiện
    expect(
      (await db.as(A2(), upd({ status: "da_dang", author: "Báo X", license: "CC BY 4.0", source_url: "https://vidu.vn/anh", caption: "Khe giữa hai xe" })))
        .error,
    ).toBeFalsy();
    // tự chụp: không cần link nguồn
    expect(
      (await db.as(A2(), `select public.admin_dm_image_update('${U2}', '{"status":"da_dang","author":"Chủ dự án","license":"Tự chụp / tự vẽ"}'::jsonb)`)).error,
    ).toBeFalsy();
    const pub = await db.as<{ id: string; caption: string | null }>("anon", "select id, caption from public.dm_images order by sort_order");
    expect(pub.rows).toEqual([
      { id: U1, caption: "Khe giữa hai xe" },
      { id: U2, caption: null },
    ]);
  });

  it("ẩn ảnh thì khách không thấy nữa", async () => {
    await db.as(A2(), `select public.admin_dm_image_update('${U2}', '{"status":"an"}'::jsonb)`);
    expect((await db.as("anon", "select id from public.dm_images")).rows).toEqual([{ id: U1 }]);
  });

  it("ảnh bìa: mỗi tình huống chỉ một", async () => {
    await db.as(A2(), `select public.admin_dm_image_set_cover('${U1}')`);
    await db.as(A2(), `select public.admin_dm_image_set_cover('${U2}')`);
    const r = await db.su<{ id: string }>("select id from public.dm_images where is_cover");
    expect(r).toEqual([{ id: U2 }]);
  });

  it("xoá ảnh trả đường dẫn để xoá tệp; có ghi nhật ký", async () => {
    const r = await db.as<{ p: string }>(A2(), `select public.admin_dm_image_delete('${U2}') as p`);
    expect(r.rows?.[0].p).toBe(P2);
    const log = await db.su<{ action: string }>("select action from public.admin_actions where action like 'dm.%' order by created_at");
    expect(log.map((x) => x.action)).toEqual(expect.arrayContaining(["dm.image_add", "dm.image_edit", "dm.image_cover", "dm.image_delete"]));
  });
});

describe("điểm mù – nguồn tham khảo", () => {
  it("thêm nháp, đăng, khách thấy bản đã đăng; link phải https", async () => {
    const save = (id: string | null, url: string, status: string) =>
      `select public.admin_dm_source_save(${id ? `'${id}'` : "null"}, 'BM002', 'Bài báo về xe đỗ', '${url}', 'Báo Y', null, 0, '${status}') as id`;
    expect((await db.as("anon", save(null, "https://vidu.vn/a", "nhap"))).error).toBeTruthy();
    expect((await db.as(A2(), save(null, "http://vidu.vn/a", "nhap"))).error).toMatch(/dm_invalid:source/);
    const r = await db.as<{ id: string }>(A2(), save(null, "https://vidu.vn/a", "nhap"));
    expect(r.error).toBeFalsy();
    const id = r.rows![0].id;
    expect((await db.as("anon", "select id from public.dm_sources")).rows).toEqual([]);
    expect((await db.as(A2(), save(id, "https://vidu.vn/b", "da_dang"))).error).toBeFalsy();
    expect((await db.as<{ url: string }>("anon", "select url from public.dm_sources")).rows).toEqual([{ url: "https://vidu.vn/b" }]);
    expect((await db.as(A2(), `select public.admin_dm_source_delete('${id}')`)).error).toBeFalsy();
    expect((await db.su("select id from public.dm_sources")).length).toBe(0);
  });
});

describe("điểm mù – bối cảnh 7 mục", () => {
  it("lưu, sửa, xoá; chỉ nhận đúng 7 khoá; ai cũng đọc được", async () => {
    const save = (d: string) => `select public.admin_dm_context_save('BM002', ${d})`;
    expect((await db.as("anon", save(`'{"mat_do":"Đông"}'::jsonb`))).error).toBeTruthy();
    expect((await db.as(A2(), save(`'{"la":"x"}'::jsonb`))).error).toMatch(/dm_invalid:key/);
    expect((await db.as(A2(), save(`'{"mat_do":5}'::jsonb`))).error).toMatch(/dm_invalid:key/);
    expect((await db.as(A2(), `select public.admin_dm_context_save('XYZ', '{}'::jsonb)`)).error).toMatch(/dm_invalid:situation/);
    expect((await db.as(A2(), save(`'{"loai_duong":"Đường hai làn có lề","mat_do":" Đông giờ tan học "}'::jsonb`))).error).toBeFalsy();
    const r = await db.as<{ loai_duong: string; mat_do: string; bien_bao: string }>("anon", "select loai_duong, mat_do, bien_bao from public.dm_contexts");
    expect(r.rows).toEqual([{ loai_duong: "Đường hai làn có lề", mat_do: "Đông giờ tan học", bien_bao: "" }]);
    expect((await db.as(A2(), save("null"))).error).toBeFalsy();
    expect((await db.su("select * from public.dm_contexts")).length).toBe(0);
  });
});
