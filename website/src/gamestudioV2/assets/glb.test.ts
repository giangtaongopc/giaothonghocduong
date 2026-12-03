import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CHARACTER_ASSETS, CHARACTER_CLIPS, CLIP_SOURCES, ONCE_CLIPS, VEHICLE_ASSETS } from "./registry";

/** Đọc khối JSON của tệp GLB (không cần Three). */
function glbJson(url: string): { animations?: { name: string }[]; nodes?: { name?: string }[]; skins?: unknown[] } {
  const buf = fs.readFileSync(path.resolve(__dirname, "../../../public", url.replace(/^\//, "")));
  expect(buf.toString("ascii", 0, 4)).toBe("glTF");
  const len = buf.readUInt32LE(12);
  return JSON.parse(buf.toString("utf8", 20, 20 + len));
}

describe("GLB nhân vật khớp sổ asset (Central Asset Library)", () => {
  for (const a of Object.values(CHARACTER_ASSETS)) {
    it(`${a.id}: có skin, đủ clip khai báo, không thừa`, () => {
      const j = glbJson(a.url);
      expect(j.skins?.length).toBeGreaterThan(0);
      const names = (j.animations ?? []).map((x) => x.name).sort();
      expect(names).toEqual([...CHARACTER_CLIPS].sort());
      for (const s of a.sockets) expect(j.nodes?.some((n) => n.name === s)).toBe(true);
    });
  }
  it("mỗi clip có đúng một nguồn ghi giấy phép; clip một lần nằm trong danh sách", () => {
    const all = Object.values(CLIP_SOURCES).flatMap((x) => [...x.clips]);
    expect(all.sort()).toEqual([...CHARACTER_CLIPS].sort());
    for (const c of ONCE_CLIPS) expect(CHARACTER_CLIPS).toContain(c);
  });
});

describe("GLB xe khớp sổ asset", () => {
  for (const v of Object.values(VEHICLE_ASSETS)) {
    it(`${v.id}: có đủ node điều khiển khai báo`, () => {
      const j = glbJson(v.url);
      for (const n of v.nodes) expect(j.nodes?.some((x) => x.name === n)).toBe(true);
    });
  }
});
