import { describe, expect, it } from "vitest";
import { niceTicks, shortDay, formatNumber } from "./chart";
import { buildXlsx, columnName } from "./xlsx";

describe("vạch trục biểu đồ", () => {
  it("tròn số, số nguyên, vạch cuối ≥ giá trị lớn nhất", () => {
    expect(niceTicks(0)).toEqual([0, 1]);
    expect(niceTicks(3)).toEqual([0, 1, 2, 3]);
    expect(niceTicks(7)).toEqual([0, 2, 4, 6, 8]);
    expect(niceTicks(95)).toEqual([0, 50, 100]);
    expect(niceTicks(1234)).toEqual([0, 500, 1000, 1500]);
    for (const max of [1, 9, 17, 42, 380, 9999]) {
      const t = niceTicks(max);
      expect(t[0]).toBe(0);
      expect(t[t.length - 1]).toBeGreaterThanOrEqual(max);
      expect(t.every((v) => Number.isInteger(v))).toBe(true);
    }
  });
  it("định dạng ngày và số kiểu Việt Nam", () => {
    expect(shortDay("2026-10-05")).toBe("5/10");
    expect(formatNumber(1284)).toBe("1.284");
  });
});

describe("xuất Excel", () => {
  it("tên cột A, Z, AA, AZ", () => {
    expect([0, 25, 26, 51].map(columnName)).toEqual(["A", "Z", "AA", "AZ"]);
  });

  it("đóng gói zip hợp lệ với đủ 6 phần của file .xlsx", () => {
    const bytes = buildXlsx("Lượt chơi", ["Tên", "Điểm"], [["Mèo <Vàng> & bạn", 90], [null, 0]]);
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50); // PK\x03\x04
    const eocd = bytes.length - 22;
    expect(view.getUint32(eocd, true)).toBe(0x06054b50);
    expect(view.getUint16(eocd + 10, true)).toBe(6);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain("xl/worksheets/sheet1.xml");
    expect(text).toContain("Mèo &lt;Vàng&gt; &amp; bạn"); // chữ được escape, không thành thẻ XML
    expect(text).toContain('<c r="B2"><v>90</v></c>');
  });
});
