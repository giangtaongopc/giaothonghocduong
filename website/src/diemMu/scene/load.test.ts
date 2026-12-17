import { describe, expect, it } from "vitest";
import { chuanHoaChu, loadScene } from "./load";
import type { Scene } from "./types";

describe("chữ hiển thị trong mô phỏng", () => {
  it("người đi bộ gọi là người qua đường, giữ nguyên biển Trẻ em", async () => {
    const s = await loadScene("BM002");
    const chu = JSON.stringify(s);
    expect(chu).not.toMatch(/[Hh]ọc sinh/);
    expect(chu).toContain("Bạn (người qua đường)");
    expect(chuanHoaChu({ title: "W.225 Trẻ em; thấy em khi" } as unknown as Scene).title).toBe("W.225 Trẻ em; thấy người đó khi");
  });
});
