import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compareVi, foldVi, matchesQuery } from "./text";
import { groupProvinces, groupSchoolsByProvince, type Province } from "./adminUnits";
import { schoolPhoneSchema } from "./schemas";

describe("tìm kiếm không dấu", () => {
  it("bỏ dấu, đ → d, gộp khoảng trắng", () => {
    expect(foldVi("  Đắk   Lắk ")).toBe("dak lak");
    expect(foldVi("Thành phố Hồ Chí Minh")).toBe("thanh pho ho chi minh");
  });
  it("mọi từ trong ô tìm đều phải có, không cần đúng thứ tự", () => {
    expect(matchesQuery("Phường Bến Thành", "ben thanh")).toBe(true);
    expect(matchesQuery("Phường Bến Thành", "thanh ben")).toBe(true);
    expect(matchesQuery("Phường Bến Thành", "ben nghe")).toBe(false);
    expect(matchesQuery("Bất kỳ", "   ")).toBe(true);
  });
  it("sắp xếp theo bảng chữ cái tiếng Việt", () => {
    expect(["Xã Ân Thi", "Xã An Bình", "Xã Đông Hưng", "Xã Dương Quang"].sort(compareVi)).toEqual([
      "Xã An Bình",
      "Xã Ân Thi",
      "Xã Dương Quang",
      "Xã Đông Hưng",
    ]);
  });
});

// Đọc danh sách tỉnh từ chính migration 005 (sinh từ file Excel) – kiểm tra đúng 34 tỉnh, 6 vùng như đã chốt.
function provincesFromMigration(): Province[] {
  const sql = readFileSync(new URL("../../supabase/migrations/005_provinces_wards.sql", import.meta.url), "utf8");
  const block = sql.slice(sql.indexOf("insert into public.provinces"), sql.indexOf("on conflict (id)"));
  return [...block.matchAll(/\((\d+), '([^']+)', '([^']+)', (\d+)\)/g)].map((m) => ({
    id: Number(m[1]),
    name: m[2],
    region: m[3],
    region_order: Number(m[4]),
  }));
}

describe("34 tỉnh/thành theo 6 vùng (migration 005)", () => {
  const provinces = provincesFromMigration();
  const groups = groupProvinces(provinces);

  it("đủ 34 tỉnh, 6 vùng với số tỉnh 9/6/5/6/3/5", () => {
    expect(provinces).toHaveLength(34);
    expect(groups.map((g) => g.title)).toEqual([
      "Trung du và miền núi phía Bắc",
      "Đồng bằng sông Hồng",
      "Bắc Trung Bộ",
      "Duyên hải Nam Trung Bộ và Tây Nguyên",
      "Đông Nam Bộ",
      "Đồng bằng sông Cửu Long",
    ]);
    expect(groups.map((g) => g.options.length)).toEqual([9, 6, 5, 6, 3, 5]);
  });

  it("tiêu đề không có chữ “Vùng”, giữ đúng thứ tự tỉnh trong vùng", () => {
    expect(groups.every((g) => !/^vùng/i.test(g.title))).toBe(true);
    expect(groups[5].options.map((o) => o.label)).toEqual(["Cần Thơ", "Vĩnh Long", "Đồng Tháp", "An Giang", "Cà Mau"]);
  });

  it("migration có 3.321 xã/phường, không trùng tên trong một tỉnh", () => {
    const sql = readFileSync(new URL("../../supabase/migrations/005_provinces_wards.sql", import.meta.url), "utf8");
    const wards = [...sql.matchAll(/^ {2}\((\d+), '((?:[^']|'')+)'\),?$/gm)].map((m) => `${m[1]}|${m[2]}`);
    expect(wards).toHaveLength(3321);
    expect(new Set(wards).size).toBe(3321);
  });
});

describe("nhóm trường theo tỉnh", () => {
  it("giữ thứ tự tỉnh, sắp tên trường, trường chưa có tỉnh để cuối", () => {
    const groups = groupSchoolsByProvince([
      { id: "1", name: "THCS Lê Lợi", province: null },
      { id: "2", name: "THCS Nguyễn Du", province: "Nghệ An", ward: "Phường Vinh Phú" },
      { id: "3", name: "THCS Bến Thủy", province: "Nghệ An" },
      { id: "4", name: "THCS Nguyễn Du", province: "Hà Tĩnh" },
    ]);
    expect(groups.map((g) => g.title)).toEqual(["Nghệ An", "Hà Tĩnh", "Chưa có tỉnh/thành"]);
    expect(groups[0].options.map((o) => o.label)).toEqual(["THCS Bến Thủy", "THCS Nguyễn Du"]);
    expect(groups[0].options[1].hint).toBe("Phường Vinh Phú");
  });
});

describe("số điện thoại trường", () => {
  it.each(["", "0238 3844 123", "+84 238 3844123", "0912.345.678", "(0238) 3844-123"])("hợp lệ: %s", (v) => {
    expect(schoolPhoneSchema.safeParse(v).success).toBe(true);
  });
  it.each(["123", "abc 1234 5678", "0912 345 678 999 888 77", "0238<script>"])("không hợp lệ: %s", (v) => {
    expect(schoolPhoneSchema.safeParse(v).success).toBe(false);
  });
});
