// Vùng mù theo loại xe (migration 083 – MT-045 GĐ1): ai cũng đọc được; chỉ quản trị có quyền "diem_mu" + 2 lớp mới ghi
// (qua hàm admin_dm_vung_mu_*); máy chủ kiểm cấu trúc vùng; dữ liệu khởi tạo trùng tệp đóng gói và không ghi đè khi chạy lại.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import type { VungMuBo } from "../../src/diemMu/vungMu";
import { TestDb } from "./harness";

let db: TestDb;
let admin: string;
let other: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });
const bo = JSON.parse(readFileSync(resolve(__dirname, "../../src/data/diem-mu/vung-mu.json"), "utf8")) as VungMuBo;
const vung = (hmax = 1.5) => [
  {
    name: "sau",
    label: "Vùng mù sau xe",
    hmax,
    poly: [
      [-2, -1],
      [-6, -1],
      [-6, 1],
      [-2, 1],
    ],
  },
];
const save = (loai: string, data: unknown) => `select public.admin_dm_vung_mu_save('${loai}', '${JSON.stringify(data).replace(/'/g, "''")}'::jsonb)`;

beforeAll(async () => {
  db = await TestDb.create();
  const [a] = await db.su<{ id: string }>("insert into auth.users (email) values ('vm@vidu.vn') returning id");
  const [b] = await db.su<{ id: string }>("insert into auth.users (email) values ('vm-khac@vidu.vn') returning id");
  admin = a.id;
  other = b.id;
  await db.su("insert into public.profiles (id, display_name, role) values ($1, 'Quản trị vùng mù', 'admin'), ($2, 'Quản trị khác', 'admin')", [admin, other]);
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{diem_mu}'), ($2, '{sound}')", [admin, other]);
}, 120_000);

describe("vùng mù theo loại xe", () => {
  it("dữ liệu khởi tạo đủ mọi loại xe, trùng tệp đóng gói; khách đọc được", async () => {
    const rows = await db.as<{ loai: string; zones: unknown; trailer_zones: unknown; nguon: string }>(
      "anon",
      "select loai, zones, trailer_zones, nguon from public.dm_vung_mu",
    );
    expect(rows.error).toBeFalsy();
    expect(rows.rows!.map((r) => r.loai).sort()).toEqual(Object.keys(bo.xe).sort());
    for (const r of rows.rows!) {
      expect(r.zones).toEqual(bo.xe[r.loai].zones);
      expect(r.trailer_zones ?? undefined).toEqual(bo.xe[r.loai].trailerZones);
      expect(r.nguon).toBe(bo.xe[r.loai].nguon);
    }
  });

  it("khách / thiếu quyền / chưa 2 lớp không ghi được; không ghi thẳng bảng", async () => {
    const d = { ten: "Ô tô con", nguon: "catalogue", ghi_chu: "", zones: vung() };
    expect((await db.as("anon", save("o_to_con", d))).error).toBeTruthy();
    expect((await db.as({ id: other, aal: "aal2" }, save("o_to_con", d))).error).toBeTruthy();
    expect((await db.as({ id: admin, aal: "aal1" }, save("o_to_con", d))).error).toMatch(/mfa_required/);
    expect((await db.as(A2(), "update public.dm_vung_mu set ten = 'x'")).error).toBeTruthy();
    expect((await db.as(A2(), "delete from public.dm_vung_mu")).error).toBeTruthy();
    expect((await db.as("anon", "select public.admin_dm_vung_mu_delete('o_to_con')")).error).toBeTruthy();
  });

  it("quản trị sửa, thêm loại mới, xoá; ghi nhật ký", async () => {
    expect((await db.as(A2(), save("o_to_con", { ten: "Ô tô con", nguon: "catalogue", ghi_chu: "Theo catalogue X", zones: vung() }))).error).toBeFalsy();
    const [r] = await db.su<{ nguon: string; zones: unknown; updated_by: string }>(
      "select nguon, zones, updated_by from public.dm_vung_mu where loai = 'o_to_con'",
    );
    expect(r).toEqual({ nguon: "catalogue", zones: vung(), updated_by: admin });
    expect((await db.as(A2(), save("xe_moi", { ten: "Xe mới", nguon: "gia-dinh", zones: vung(), trailer_zones: vung(2) }))).error).toBeFalsy();
    const [m] = await db.su<{ trailer_zones: unknown }>("select trailer_zones from public.dm_vung_mu where loai = 'xe_moi'");
    expect(m.trailer_zones).toEqual(vung(2));
    expect((await db.as(A2(), "select public.admin_dm_vung_mu_delete('xe_moi')")).error).toBeFalsy();
    expect((await db.as(A2(), "select public.admin_dm_vung_mu_delete('xe_moi')")).error).toMatch(/dm_vung_mu_missing/);
    const log = await db.su<{ action: string }>("select action from public.admin_actions where action like 'dm.vung_mu%' order by created_at");
    expect(log.map((x) => x.action)).toEqual(["dm.vung_mu_save", "dm.vung_mu_save", "dm.vung_mu_delete"]);
  });

  it("máy chủ từ chối dữ liệu sai cấu trúc", async () => {
    const ok = { ten: "Ô tô con", nguon: "catalogue", zones: vung() };
    const sai = [
      ["O TO", ok],
      ["o_to_con", { ...ok, nguon: "bia" }],
      ["o_to_con", { ...ok, ten: "x" }],
      ["o_to_con", { ...ok, zones: "khong" }],
      ["o_to_con", { ...ok, zones: [{ ...vung()[0], hmax: 0 }] }],
      ["o_to_con", { ...ok, zones: [{ ...vung()[0], name: "Sai Ten" }] }],
      [
        "o_to_con",
        {
          ...ok,
          zones: [
            {
              ...vung()[0],
              poly: [
                [0, 0],
                [1, 1],
              ],
            },
          ],
        },
      ],
      [
        "o_to_con",
        {
          ...ok,
          zones: [
            {
              ...vung()[0],
              poly: [
                [0, 0],
                [1, 1],
                [500, 0],
              ],
            },
          ],
        },
      ],
      ["o_to_con", { ...ok, zones: Array.from({ length: 65 }, () => vung()[0]) }],
      ["o_to_con", { ...ok, trailer_zones: [{ name: "a" }] }],
    ] as const;
    for (const [loai, d] of sai) expect(String((await db.as(A2(), save(loai, d))).error), JSON.stringify(d).slice(0, 120)).toMatch(/dm_invalid/);
  });

  it("chạy lại dữ liệu khởi tạo không ghi đè chỉnh sửa", async () => {
    const sql = readFileSync(resolve(__dirname, "../migrations/083_vung_mu_xe.sql"), "utf8");
    const bat = sql.indexOf("-- >>> SINH TỰ ĐỘNG");
    const seed = sql.slice(sql.indexOf("insert into public.dm_vung_mu", bat), sql.indexOf("-- <<< HẾT VÙNG SINH TỰ ĐỘNG"));
    await db.su(seed);
    const [r] = await db.su<{ nguon: string }>("select nguon from public.dm_vung_mu where loai = 'o_to_con'");
    expect(r.nguon).toBe("catalogue");
  });
});
