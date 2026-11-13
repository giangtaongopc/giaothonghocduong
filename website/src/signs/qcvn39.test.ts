// Báo hiệu đường thủy QCVN 39:2020 dùng trong "Con đường đến trường": đủ dữ liệu, không trùng mã biển đường bộ, ý nghĩa
// nguyên văn khớp lớp chữ của tệp PDF ở mức chữ không dấu (lớp chữ PDF lỗi phông, mất chữ có dấu – xem qcvn39.ts).
import { describe, expect, it } from "vitest";
import { QCVN41 } from "./qcvn41";
import { QCVN39 } from "./qcvn39";

describe("QCVN 39:2020 – báo hiệu đường thủy", () => {
  it("mã dạng C1.x / C4.x, không trùng biển QCVN 41, đủ tên – trang – hình – ý nghĩa", () => {
    for (const [k, s] of Object.entries(QCVN39)) {
      expect(k).toBe(s.code);
      expect(k).toMatch(/^C[14]\.\d+$/);
      expect(k.startsWith(s.group + ".")).toBe(true);
      expect(Object.hasOwn(QCVN41, k)).toBe(false);
      expect(s.name.length).toBeGreaterThan(3);
      expect(s.page).toBeGreaterThan(0);
      expect(s.figure).toBeGreaterThan(0);
      expect(s.meaning.join(" ").length).toBeGreaterThan(10);
    }
  });
});
