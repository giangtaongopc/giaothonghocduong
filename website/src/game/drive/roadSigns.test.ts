// Biển báo trong các cảnh: cắm trên vỉa hè (không lấn ra mặt đường), mặt biển quay về phía xe đang tới.
import { describe, expect, it } from "vitest";
import { createRideWorld } from "../levels/den-truong/logic";
import { JUNCTION_SIGNS } from "../logic/scenery";
import { ROAD_HALF } from "../logic/world";
import { roadLayout, type Strip } from "./roadLayout";

const inside = (s: Strip, x: number, y: number) => {
  const c = Math.cos(s.rot);
  const n = Math.sin(s.rot);
  const dx = x - s.x;
  const dy = y - s.y;
  return Math.abs(dx * c + dy * n) < s.w / 2 && Math.abs(-dx * n + dy * c) < s.d / 2;
};

describe("biển báo", () => {
  it("chế độ lái: mỗi hướng vào nút giao có biển người đi bộ sang đường trên cột đèn; biển nằm ngoài mặt đường", () => {
    const L = roadLayout(createRideWorld(1).net);
    expect(L.signs.filter((s) => s.kind === "cho-qua-duong")).toHaveLength(L.signals.length);
    expect(L.signs.some((s) => s.kind === "den-tin-hieu")).toBe(true);
    for (const s of L.signs) expect(L.asphalt.some((a) => inside(a, s.x, s.y)), `${s.kind} ${s.x},${s.y}`).toBe(false);
    // mặt biển nhìn ngược chiều xe tới (ngược hướng của cột đèn gần nhất)
    for (const s of L.signs.filter((x) => x.kind === "den-tin-hieu")) {
      const sig = L.signals.reduce((b, g) => (Math.hypot(g.x - s.x, g.y - s.y) < Math.hypot(b.x - s.x, b.y - s.y) ? g : b));
      expect(Math.cos(s.face - sig.rot)).toBeLessThan(-0.99);
    }
  });

  it("ngã tư gần trường: biển ở ngoài mặt đường (|x| hoặc |y| > nửa bề rộng đường)", () => {
    for (const s of JUNCTION_SIGNS) expect(Math.max(Math.abs(s.x), Math.abs(s.y)) > ROAD_HALF && Math.min(Math.abs(s.x), Math.abs(s.y)) > ROAD_HALF, `${s.kind} ${s.x},${s.y}`).toBe(true);
  });
});
