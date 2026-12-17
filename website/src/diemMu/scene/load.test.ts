import { describe, expect, it } from "vitest";
import { getTinhHuong } from "../data";
import { coBoiCanhTruong, doiHocSinh } from "../vaiNguoi";
import { chuanHoaCanh, loadScene } from "./load";
import type { Scene } from "./types";

describe("người đi bộ: học sinh chỉ khi có bối cảnh trường học", () => {
  it("BM002 (không có trường học trong tình huống): người qua đường là người lớn, giữ nguyên biển Trẻ em", async () => {
    const s = await loadScene("BM002");
    const chu = JSON.stringify(s);
    expect(chu).not.toMatch(/[Hh]ọc sinh/);
    expect(chu).toContain("Bạn (người qua đường)");
    expect(chu).toContain("Trẻ em");
    expect(s.actors.find((a) => a.role === "player")?.type).toBe("nguoi_di_bo");
    expect(getTinhHuong("BM002")?.ten).toBe("Người đi bộ bước ra giữa hai ô tô đỗ");
  });
  it("bối cảnh trường học giữ chữ học sinh", () => {
    expect(getTinhHuong("BM027")?.ten).toMatch(/^Học sinh/);
    expect(getTinhHuong("BM055")?.mo_ta).toMatch(/Học sinh/);
    expect(coBoiCanhTruong("Học sinh dắt xe ra cổng trường")).toBe(true);
    const sc = { title: "Học sinh đi vòng sau xe đưa đón", actors: [{ type: "hoc_sinh" }] } as unknown as Scene;
    expect(chuanHoaCanh(sc, true)).toBe(sc);
  });
  it("đổi chữ: em → người đó, giữ trẻ em", () => {
    expect(doiHocSinh("W.225 Trẻ em; thấy em khi")).toBe("W.225 Trẻ em; thấy người đó khi");
    expect(doiHocSinh("Bạn (học sinh đi bộ)", true)).toBe("Bạn (người qua đường)");
  });
});
