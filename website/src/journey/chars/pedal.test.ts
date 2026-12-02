import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { pedalLegs, pedalTarget, supportLeg } from "./pedal";
import { seatToy } from "./toyTraffic";
import { toyBicycle, toyScooter } from "./toyVehicles";
import { studentLook } from "./looks";
import { makePlayer, reactStaticCollision, stepPlayer } from "../player";

function rig(kind: "bike" | "ebike") {
  const v = kind === "bike" ? toyBicycle("#2E86AB") : toyScooter("#4F6D7A", true);
  // Codex — bắt đầu: cùng tỷ lệ chân của người đạp trong cảnh thật.
  const kid = seatToy(v, studentLook({ helmet: "#F5C431" }), 0, "high", kind === "bike" ? 0.15 : 0.08, 0.65);
  // Codex — kết thúc: cùng tỷ lệ chân của người đạp trong cảnh thật.
  const pedals = (v.crank?.children ?? []).filter((o) => (((o as THREE.Mesh).geometry as THREE.BoxGeometry).parameters?.width ?? 0) >= 0.08);
  return { v, kid, pedals };
}

describe("chân đạp xe theo nhịp giò đạp", () => {
  for (const kind of ["bike", "ebike"] as const) {
    it(`${kind}: bàn chân đặt đúng bàn đạp thật, gối ở trước, hai chân ngược pha, chân lên xuống theo vòng quay`, () => {
      const { v, kid, pedals } = rig(kind);
      expect(pedals).toHaveLength(2);
      const L2 = kid.legLen * 0.5;
      const ys: number[][] = [[], []];
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
        v.crank!.rotation.x = a;
        v.root.updateMatrixWorld(true);
        pedalLegs(kid, pedals);
        v.root.updateMatrixWorld(true);
        for (let k = 0; k < 2; k++) {
          const body = kid.joints.hp[k].parent!;
          const foot = body.worldToLocal(kid.joints.kn[k].localToWorld(new THREE.Vector3(0, -L2, 0)));
          const target = pedalTarget(kid, pedals, k);
          expect(Math.hypot(foot.y - target.y, foot.z - target.z), `${kind} góc ${a.toFixed(2)} chân ${k}`).toBeLessThan(0.01);
          // Codex — bắt đầu: mục tiêu IK phải là bàn đạp thật, không phải một vòng quay ảo phía trên xe.
          const ownPedal = pedals.find((o) => (kid.joints.hp[k].position.x < 0 ? o.position.x < 0 : o.position.x > 0))!;
          const pedal = body.worldToLocal(ownPedal.getWorldPosition(new THREE.Vector3()));
          expect(target.y).toBeCloseTo(pedal.y, 6);
          expect(target.z).toBeCloseTo(pedal.z, 6);
          // Codex — kết thúc: mục tiêu IK là bàn đạp thật.
          const knee = body.worldToLocal(kid.joints.kn[k].getWorldPosition(new THREE.Vector3()));
          expect(knee.z, "gối ở trước hông").toBeGreaterThan(kid.joints.hp[k].position.z);
          ys[k].push(foot.y);
        }
      }
      // mỗi chân lên xuống ≥ 5 cm trong một vòng; lúc chân trái cao nhất thì chân phải thấp hơn
      for (const y of ys) expect(Math.max(...y) - Math.min(...y)).toBeGreaterThan(0.05);
      const top = ys[0].indexOf(Math.max(...ys[0]));
      expect(ys[1][top]).toBeLessThan(ys[0][top]);
    });
  }

  // Codex — bắt đầu: nhịp chân phụ thuộc thao tác đạp, không phụ thuộc bánh xe còn đang lăn.
  it("thả trôi hoặc phanh thì giò đạp dừng, nhấn tiến thì giò đạp quay", () => {
    const p = makePlayer("bike", { x: 0, y: 0 }, 0);
    p.v = 4;
    stepPlayer(p, { fwd: 0, turn: 0 }, 0.1);
    expect(p.phase).toBe(0);
    stepPlayer(p, { fwd: -1, turn: 0 }, 0.1);
    expect(p.phase).toBe(0);
    stepPlayer(p, { fwd: 1, turn: 0 }, 0.1);
    expect(p.phase).toBeGreaterThan(0);
  });
  // Codex — kết thúc: hồi quy giò đạp không quay khi xe chỉ lăn.

  // Codex — bắt đầu: hồi quy phanh rồi dắt lùi bằng chân cho xe hai bánh.
  it("giữ phanh khi đã dừng thì xe lùi chậm, bánh quay ngược và chân vẫn chống đất", () => {
    const p = makePlayer("moto", { x: 0, y: 0 }, 0);
    p.v = 0.1;
    stepPlayer(p, { fwd: -1, turn: 0 }, 0.1);
    expect(p.v).toBe(0);
    stepPlayer(p, { fwd: -1, turn: 0 }, 0.1);
    expect(p.v).toBeLessThan(0);
    expect(p.x).toBeLessThan(0);
    expect(p.travel).toBeLessThan(0);
    expect(p.phase).toBe(0);
    expect(p.support).toBe(1);
  });

  it("chạm vật thể tĩnh tạo phản lực lùi và hạ chân thay vì dính cứng", () => {
    const p = makePlayer("ebike", { x: 0, y: 0 }, 0);
    p.v = 4;
    p.support = 0;
    reactStaticCollision(p);
    expect(p.v).toBeLessThan(0);
    expect(p.v).toBeGreaterThanOrEqual(-0.75);
    expect(p.support).toBe(1);
    expect(p.lean).toBe(0);
  });

  it("chân chống đất có giày và cổ chân giữ đế nằm ngang", () => {
    const { v, kid } = rig("bike");
    const foot = kid.joints.ft?.[0];
    expect(foot).toBeDefined();
    expect(foot!.children).toHaveLength(2);
    supportLeg(kid, v.root, 0, 1);
    const hp = kid.joints.hp[0];
    const kn = kid.joints.kn[0];
    const body = hp.parent!;
    expect(foot!.rotation.x).toBeCloseTo(-(hp.rotation.x + kn.rotation.x + body.rotation.x), 6);
    expect(foot!.rotation.z).toBeCloseTo(-hp.rotation.z, 6);
  });
  // Codex — kết thúc: hồi quy cơ chế lùi và phản lực.
});
