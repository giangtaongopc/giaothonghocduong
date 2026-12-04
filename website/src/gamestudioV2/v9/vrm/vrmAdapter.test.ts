import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ARKIT_52, type ArkitShape } from "../face/arkit";
import { FaceEngine } from "../face/faceEngine";
import { SKELETON_V2_BONES } from "../skeletonV2";
import { applyDeltas, arkitToVrmExpressions, VRM_ORDER, VRM_PARENT, VRM_TO_V9, type PoseTarget } from "./vrmAdapter";

function target(names: string[], vrm0 = false): { t: PoseTarget; nodes: Map<string, THREE.Object3D> } {
  const nodes = new Map(names.map((n) => [n, new THREE.Object3D()]));
  return { nodes, t: { node: (n) => nodes.get(n) ?? null, hipsRest: new THREE.Vector3(0, 0.9, 0), vrm0, hipScale: 1 } };
}

describe("Adapter VRM ↔ Human Skeleton V2", () => {
  it("mọi xương VRM ghép tới xương V9 có thật; đủ 15 xương ngón mỗi tay", () => {
    for (const v9 of Object.values(VRM_TO_V9)) expect(SKELETON_V2_BONES).toContain(v9);
    expect(Object.keys(VRM_TO_V9).filter((k) => k.startsWith("left") && /(Thumb|Index|Middle|Ring|Little)/.test(k))).toHaveLength(15);
  });
  it("thứ tự duyệt: cha luôn trước con", () => {
    for (const n of VRM_ORDER) {
      const p = VRM_PARENT[n];
      if (p) expect(VRM_ORDER.indexOf(p)).toBeLessThan(VRM_ORDER.indexOf(n));
    }
  });
  it("tư thế T (độ xoay 0) → mọi xương VRM giữ tư thế nghỉ", () => {
    const { t, nodes } = target(VRM_ORDER as string[]);
    const d = new Map(VRM_ORDER.map((n) => [n, new THREE.Quaternion()]));
    expect(applyDeltas(d, t)).toBe(VRM_ORDER.length);
    for (const n of nodes.values()) expect(n.quaternion.angleTo(new THREE.Quaternion())).toBeLessThan(1e-9);
  });
  it("xoay hông 90° → con cùng xoay theo thế giới thì cục bộ = 0; thiếu upperChest vẫn nối đúng cha gần nhất", () => {
    const names = (VRM_ORDER as string[]).filter((n) => n !== "upperChest");
    const { t, nodes } = target(names);
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    const d = new Map(VRM_ORDER.map((n) => [n, q.clone()]));
    applyDeltas(d, t);
    expect(nodes.get("hips")!.quaternion.angleTo(q)).toBeLessThan(1e-6);
    expect(nodes.get("leftShoulder")!.quaternion.angleTo(new THREE.Quaternion())).toBeLessThan(1e-6);
  });
  it("VRM 0.x: đổi dấu x, z của quaternion cục bộ (mô hình quay mặt ngược)", () => {
    const { t, nodes } = target(["hips"], true);
    const q = new THREE.Quaternion(0.1, 0.2, 0.3, 0.9).normalize();
    applyDeltas(new Map([["hips", q.clone()]]), t);
    const h = nodes.get("hips")!.quaternion;
    expect(h.x).toBeCloseTo(-q.x);
    expect(h.z).toBeCloseTo(-q.z);
    expect(h.y).toBeCloseTo(q.y);
  });
  it("biểu cảm: giá trị trong 0…1; chớp mắt / cười / khẩu hình được chuyển đúng", () => {
    const f = new FaceEngine({ seed: 1, autoBlink: false });
    const fr = f.update(1 / 60);
    const v = Object.fromEntries(ARKIT_52.map((k) => [k, 0])) as Record<ArkitShape, number>;
    Object.assign(v, { eyeBlinkLeft: 1, mouthSmileLeft: 0.8, mouthSmileRight: 0.8, jawOpen: 0.5 });
    const ex = arkitToVrmExpressions({ ...fr, values: v });
    for (const x of Object.values(ex)) (expect(x).toBeGreaterThanOrEqual(0), expect(x).toBeLessThanOrEqual(1));
    expect(ex.blinkLeft).toBe(1);
    expect(ex.blinkRight).toBe(0);
    expect(ex.happy).toBeGreaterThan(0.35); // VRoid "joy" rất mạnh – adapter cố ý giảm (0,8 × 0,7)
    expect(ex.aa).toBeGreaterThan(0.5);
  });
});

describe("Ghim chi VRM (IK hai đoạn trên xương chuẩn hoá)", () => {
  function arm() {
    const root = new THREE.Object3D();
    const sh = new THREE.Object3D();
    const up = new THREE.Object3D();
    const lo = new THREE.Object3D();
    const hand = new THREE.Object3D();
    root.add(sh);
    sh.add(up);
    up.add(lo);
    lo.add(hand);
    sh.position.set(0.05, 1.4, 0);
    up.position.set(0.12, 0, 0);
    lo.position.set(0.26, 0, 0);
    hand.position.set(0.24, 0, 0);
    root.updateMatrixWorld(true);
    return { sh, up, lo, hand };
  }
  it("đích trong tầm với → cổ tay tới đúng đích (< 1 mm), hướng bàn tay giữ nguyên", async () => {
    const { pinLimb } = await import("./vrmAdapter");
    const { up, lo, hand } = arm();
    const q0 = hand.getWorldQuaternion(new THREE.Quaternion());
    const t = new THREE.Vector3(0.45, 1.2, 0.25);
    expect(pinLimb(up, lo, hand, t, new THREE.Vector3(0.3, 1.0, -0.3))).toBeLessThan(0.001);
    expect(hand.getWorldQuaternion(new THREE.Quaternion()).angleTo(q0)).toBeLessThan(1e-5);
  });
  it("đích ngoài tầm với → vươn vai giảm sai số", async () => {
    const { pinLimb } = await import("./vrmAdapter");
    const a = arm();
    const b = arm();
    const t = new THREE.Vector3(0.75, 1.3, 0.2);
    const noShoulder = pinLimb(a.up, a.lo, a.hand, t, new THREE.Vector3(0.4, 1.0, -0.3));
    const withShoulder = pinLimb(b.up, b.lo, b.hand, t, new THREE.Vector3(0.4, 1.0, -0.3), b.sh);
    expect(withShoulder).toBeLessThan(noShoulder);
  });
});
