import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { pedalLegs, pedalTarget } from "./pedal";
import { seatToy } from "./toyTraffic";
import { toyBicycle, toyScooter } from "./toyVehicles";
import { studentLook } from "./looks";

function rig(kind: "bike" | "ebike") {
  const v = kind === "bike" ? toyBicycle("#2E86AB") : toyScooter("#4F6D7A", true);
  const kid = seatToy(v, studentLook({ helmet: "#F5C431" }), 0, "high", kind === "bike" ? 0.15 : 0.08);
  const pedals = (v.crank?.children ?? []).filter((o) => (((o as THREE.Mesh).geometry as THREE.BoxGeometry).parameters?.width ?? 0) >= 0.08);
  return { v, kid, pedals };
}

describe("chân đạp xe theo nhịp giò đạp", () => {
  for (const kind of ["bike", "ebike"] as const) {
    it(`${kind}: bàn chân đặt đúng điểm của giò đạp ảo, gối ở trước, hai chân ngược pha, chân lên xuống theo vòng quay`, () => {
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
});
