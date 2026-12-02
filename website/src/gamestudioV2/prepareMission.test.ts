import { describe, expect, it } from "vitest";
import { checkPreparation } from "./prepareMission";

describe("nhiệm vụ chuẩn bị V2", () => {
  it("chặn xe đạp điện khi chưa đội mũ", () => expect(checkPreparation({ option: "ebike", helmet: false }).ready).toBe(false));
  it("cho phép đi bộ và xe đạp điện đã đội mũ", () => {
    expect(checkPreparation({ option: "walk", helmet: false }).ready).toBe(true);
    expect(checkPreparation({ option: "ebike", helmet: true }).ready).toBe(true);
  });
});
