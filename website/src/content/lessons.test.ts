// Bài học dùng lại tình huống 3D theo mã: mã phải có trong danh mục tình huống, không lặp giữa các bài.
import { describe, expect, it } from "vitest";
import { situationById } from "@/situations/catalog";
import { LESSONS } from "./lessons";

describe("bài học – tình huống thực tế", () => {
  it("mọi mã tình huống trong bài đều có trong danh mục", () => {
    for (const l of LESSONS) for (const id of l.situations ?? []) expect(situationById(id), `${l.slug}: ${id}`).toBeDefined();
  });
  it("mỗi tình huống chỉ dùng ở một bài; bài nào cũng có ví dụ thực tế", () => {
    const ids = LESSONS.flatMap((l) => l.situations ?? []);
    expect(new Set(ids).size).toBe(ids.length);
    expect(LESSONS.every((l) => (l.situations ?? []).length > 0)).toBe(true);
  });
});
