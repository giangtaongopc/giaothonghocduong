// Giao diện xe: mặc định đúng màu / chữ đang vẽ (web nhìn y hệt khi chưa đổi), chỉnh sửa sai dạng bị bỏ qua, bảng màu
// dòng xe nền đọc theo giao diện đang dùng.
import { afterEach, describe, expect, it } from "vitest";
import { PALETTES } from "../drive/vehicleModels";
import { defaultSkin, mergeSkin, SKIN_SPECS } from "./specs";
import { getSkin, setSkinOverrides } from "./store";

afterEach(() => setSkinOverrides({}));

describe("giao diện xe", () => {
  it("danh mục: mã không trùng, màu mặc định đúng dạng #RRGGBB, chữ mặc định không quá giới hạn", () => {
    const ids = SKIN_SPECS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SKIN_SPECS) {
      for (const c of s.colors) expect(c.default, `${s.id}.${c.key}`).toMatch(/^#[0-9A-F]{6}$/i);
      for (const t of s.texts) expect(t.default.text.length, `${s.id}.${t.key}`).toBeLessThanOrEqual(t.max);
      for (const p of s.palette?.default ?? []) expect(p).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it("mặc định giữ đúng màu / chữ đang vẽ trước khi có trang quản trị", () => {
    expect(defaultSkin("container").colors).toEqual({ cab: "#FFC20E", cabTop: "#E0A800", box: "#2D6CDF", boxRib: "#2459BC" });
    expect(defaultSkin("container").texts.banner).toEqual({ text: "CHÚ Ý ĐIỂM MÙ", bg: "#FFC20E", fg: "#1F2A44" });
    expect(defaultSkin("xe-buyt").texts.school.text).toBe("XE ĐƯA ĐÓN HỌC SINH");
    expect(defaultSkin("xe-thi-a1").colors).toEqual({ paint: "#F4F5F2", helmet: "#F8F8F8" });
    expect(PALETTES.bus).toEqual(["#2E8B57", "#D62828", "#1E6FD9", "#F4A300"]);
  });

  it("chỉnh sửa: chỉ nhận màu #RRGGBB, chữ cắt theo giới hạn, bỏ ô không có trong danh mục", () => {
    const v = mergeSkin("container", {
      colors: { cab: "#123456", box: "red", khong: "#FFFFFF" },
      texts: { banner: { text: "  " + "A".repeat(80) + "  ", bg: "#000000", fg: "xanh" } },
    });
    expect(v.colors.cab).toBe("#123456");
    expect(v.colors.box).toBe("#2D6CDF");
    expect(v.colors).not.toHaveProperty("khong");
    expect(v.texts.banner.text).toHaveLength(40);
    expect(v.texts.banner.bg).toBe("#000000");
    expect(v.texts.banner.fg).toBe("#1F2A44");
    expect(mergeSkin("xe-buyt", { texts: { school: { text: "   ", bg: "#FFFFFF", fg: "#000000" } } }).texts.school.text).toBe("XE ĐƯA ĐÓN HỌC SINH");
  });

  it("kho đang dùng: đổi chỉnh sửa thì mô hình và bảng màu dòng xe đọc giá trị mới", () => {
    setSkinOverrides({ "xe-em": { colors: { body: "#FF0000" } }, "dong-xe-buyt": { palette: ["#111111", "sai", "#222222"] } });
    expect(getSkin("xe-em").colors).toEqual({ body: "#FF0000", helmet: "#FFC20E" });
    expect(PALETTES.bus).toEqual(["#111111", "#222222"]);
    setSkinOverrides({});
    expect(getSkin("xe-em").colors.body).toBe("#21A0C9");
  });
});
