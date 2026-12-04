import * as THREE from "three";
import { elbowPosition } from "../../character/armIk";
import type { ArkitShape } from "../face/arkit";
import type { FaceFrame } from "../face/faceEngine";

/**
 * Adapter VRM ↔ GameStudio V9 (GameStudio V9.3 – Character VRM, thử nghiệm trong /game-3d-lab).
 *
 * Ý tưởng: GIỮ NGUYÊN toàn bộ hệ thống đang chạy trên Human Skeleton V2 (AnimationMixer + 23 clip, ngón tay H01–H20,
 * Hand IK, Foot IK, xe, camera FPS/TPS, Facial Animation Engine). Một nhân vật V9 ẨN làm "người điều khiển"; mỗi khung,
 * độ xoay của từng xương so với tư thế T được chép sang xương CHUẨN HOÁ của VRM (three-vrm normalized humanoid – mọi xương
 * có tư thế nghỉ = tư thế T, trục trùng trục mô hình). Khuôn mặt: 52 blendshape ARKit → biểu cảm VRM; ánh nhìn → vrm.lookAt.
 */

/** Xương humanoid VRM → xương Human Skeleton V2. */
export const VRM_TO_V9: Readonly<Record<string, string>> = {
  hips: "pelvis",
  spine: "spine_01",
  chest: "spine_02",
  upperChest: "spine_03",
  neck: "neck_01",
  head: "Head",
  ...sideMap("left", "l"),
  ...sideMap("right", "r"),
};

function sideMap(vrm: "left" | "right", s: "l" | "r"): Record<string, string> {
  const out: Record<string, string> = {
    [`${vrm}Shoulder`]: `clavicle_${s}`,
    [`${vrm}UpperArm`]: `upperarm_${s}`,
    [`${vrm}LowerArm`]: `lowerarm_${s}`,
    [`${vrm}Hand`]: `hand_${s}`,
    [`${vrm}UpperLeg`]: `thigh_${s}`,
    [`${vrm}LowerLeg`]: `calf_${s}`,
    [`${vrm}Foot`]: `foot_${s}`,
    [`${vrm}Toes`]: `ball_${s}`,
    [`${vrm}ThumbMetacarpal`]: `thumb_01_${s}`,
    [`${vrm}ThumbProximal`]: `thumb_02_${s}`,
    [`${vrm}ThumbDistal`]: `thumb_03_${s}`,
  };
  for (const [vf, uf] of [
    ["Index", "index"],
    ["Middle", "middle"],
    ["Ring", "ring"],
    ["Little", "pinky"],
  ] as const) {
    out[`${vrm}${vf}Proximal`] = `${uf}_01_${s}`;
    out[`${vrm}${vf}Intermediate`] = `${uf}_02_${s}`;
    out[`${vrm}${vf}Distal`] = `${uf}_03_${s}`;
  }
  return out;
}

/** Thứ tự cha → con của humanoid VRM (đủ để tính độ xoay cục bộ từ độ xoay thế giới). */
export const VRM_PARENT: Readonly<Record<string, string | null>> = (() => {
  const p: Record<string, string | null> = { hips: null, spine: "hips", chest: "spine", upperChest: "chest", neck: "upperChest", head: "neck" };
  for (const v of ["left", "right"] as const) {
    Object.assign(p, {
      [`${v}Shoulder`]: "upperChest",
      [`${v}UpperArm`]: `${v}Shoulder`,
      [`${v}LowerArm`]: `${v}UpperArm`,
      [`${v}Hand`]: `${v}LowerArm`,
      [`${v}UpperLeg`]: "hips",
      [`${v}LowerLeg`]: `${v}UpperLeg`,
      [`${v}Foot`]: `${v}LowerLeg`,
      [`${v}Toes`]: `${v}Foot`,
      [`${v}ThumbMetacarpal`]: `${v}Hand`,
      [`${v}ThumbProximal`]: `${v}ThumbMetacarpal`,
      [`${v}ThumbDistal`]: `${v}ThumbProximal`,
    });
    for (const f of ["Index", "Middle", "Ring", "Little"]) {
      Object.assign(p, { [`${v}${f}Proximal`]: `${v}Hand`, [`${v}${f}Intermediate`]: `${v}${f}Proximal`, [`${v}${f}Distal`]: `${v}${f}Intermediate` });
    }
  }
  return p;
})();

/** Thứ tự duyệt cha trước con. */
export const VRM_ORDER: readonly string[] = (() => {
  const out: string[] = [];
  const add = (n: string) => {
    if (out.includes(n)) return;
    const par = VRM_PARENT[n];
    if (par) add(par);
    out.push(n);
  };
  Object.keys(VRM_PARENT).forEach(add);
  return out;
})();

/** Socket gắn vật của game → xương humanoid VRM. */
export const SOCKET_TO_VRM = {
  socket_head: "head",
  socket_back: "upperChest",
  socket_hand_L: "leftHand",
  socket_hand_R: "rightHand",
  socket_foot_L: "leftToes",
  socket_foot_R: "rightToes",
} as const;

export interface PoseSource {
  /** Quaternion thế giới của xương nguồn lúc bind, trong hệ mô hình nguồn. */
  bind: Map<string, THREE.Quaternion>;
  bones: Map<string, THREE.Bone>;
  root: THREE.Object3D;
  pelvisRest: THREE.Vector3;
}

export interface PoseTarget {
  /** Lấy node xương chuẩn hoá VRM (null nếu mô hình không có xương đó, vd. upperChest). */
  node: (name: string) => THREE.Object3D | null;
  hipsRest: THREE.Vector3;
  /** VRM 0.x quay mặt ngược (−Z): đổi dấu x, z của quaternion / vị trí. */
  vrm0: boolean;
  /** Tỉ lệ chiều cao hông đích / nguồn (dịch hông khi ngồi, ngồi xổm). */
  hipScale: number;
}

const _qw = new THREE.Quaternion();
const _qr = new THREE.Quaternion();
const _p = new THREE.Vector3();

/** Độ xoay "so với tư thế T" (hệ mô hình) của mọi xương nguồn đang có mặt trong bảng ghép. */
export function sourceDeltas(src: PoseSource): Map<string, THREE.Quaternion> {
  src.root.getWorldQuaternion(_qr).invert();
  const out = new Map<string, THREE.Quaternion>();
  for (const [vrm, v9] of Object.entries(VRM_TO_V9)) {
    const b = src.bones.get(v9);
    const b0 = src.bind.get(v9);
    if (!b || !b0) continue;
    b.getWorldQuaternion(_qw);
    out.set(vrm, _qr.clone().multiply(_qw).multiply(b0.clone().invert()));
  }
  return out;
}

/**
 * Áp độ xoay thế giới vào xương chuẩn hoá VRM: cục bộ = (thế giới của cha)⁻¹ · thế giới. Xương VRM không có (vd. upperChest)
 * thì con của nó lấy cha gần nhất có mặt. Trả về số xương đã áp.
 */
export function applyDeltas(deltas: Map<string, THREE.Quaternion>, tgt: PoseTarget): number {
  const world = new Map<string, THREE.Quaternion>();
  let n = 0;
  for (const name of VRM_ORDER) {
    const d = deltas.get(name);
    let par = VRM_PARENT[name];
    while (par && !tgt.node(par)) par = VRM_PARENT[par];
    const parentW = par ? (world.get(par) ?? new THREE.Quaternion()) : new THREE.Quaternion();
    const node = tgt.node(name);
    const w = d ? d.clone() : parentW.clone();
    world.set(name, w);
    if (!node) continue;
    const local = parentW.clone().invert().multiply(w);
    if (tgt.vrm0) local.set(-local.x, local.y, -local.z, local.w);
    node.quaternion.copy(local);
    n++;
  }
  return n;
}

export function transferHips(src: PoseSource, tgt: PoseTarget) {
  const pelvis = src.bones.get("pelvis");
  const hips = tgt.node("hips");
  if (!pelvis || !hips) return;
  pelvis.getWorldPosition(_p);
  src.root.worldToLocal(_p);
  const d = _p.sub(src.pelvisRest).multiplyScalar(tgt.hipScale);
  if (tgt.vrm0) d.set(-d.x, d.y, -d.z);
  hips.position.copy(tgt.hipsRest).add(d);
}

const avg = (v: Record<ArkitShape, number>, a: ArkitShape, b: ArkitShape) => (v[a] + v[b]) / 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 52 blendshape ARKit (FaceEngine) → biểu cảm chuẩn VRM 1.0 (VRoid xuất đủ các biểu cảm này). */
export function arkitToVrmExpressions(f: FaceFrame): Record<string, number> {
  const v = f.values;
  const smile = avg(v, "mouthSmileLeft", "mouthSmileRight");
  const frown = avg(v, "mouthFrownLeft", "mouthFrownRight");
  const browDown = avg(v, "browDownLeft", "browDownRight");
  const wide = avg(v, "eyeWideLeft", "eyeWideRight");
  const outerUp = avg(v, "browOuterUpLeft", "browOuterUpRight");
  const stretch = avg(v, "mouthStretchLeft", "mouthStretchRight");
  const jaw = v.jawOpen;
  return {
    blinkLeft: clamp01(v.eyeBlinkLeft),
    blinkRight: clamp01(v.eyeBlinkRight),
    aa: clamp01(jaw * 1.4 - v.mouthFunnel - v.mouthPucker),
    oh: clamp01(v.mouthFunnel * 0.9),
    ou: clamp01(v.mouthPucker * 0.9),
    ee: clamp01(stretch * 1.1),
    ih: clamp01(stretch * 0.5 + smile * 0.3 - jaw * 0.3),
    // VRoid "happy" nhắm mắt cười – dùng mức vừa để mắt vẫn mở khi chỉ mỉm cười
    happy: clamp01(smile * 0.8 - frown * 0.8) * 0.7,
    sad: clamp01((frown + v.browInnerUp * 0.5) / 1.1 - smile),
    angry: clamp01(browDown * 0.9 + avg(v, "noseSneerLeft", "noseSneerRight") * 0.3 - smile),
    surprised: clamp01(((wide + outerUp) / 2) * 1.15 - 0.1),
    relaxed: 0, // VRoid "fun" (relaxed) trông gian – không dùng cho học sinh
  };
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _wq2 = new THREE.Quaternion();
const _pq2 = new THREE.Quaternion();

function rotateWorld(node: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3) {
  if (from.lengthSq() < 1e-12 || to.lengthSq() < 1e-12) return;
  const delta = new THREE.Quaternion().setFromUnitVectors(from.normalize(), to.normalize());
  node.getWorldQuaternion(_wq2);
  node.parent!.getWorldQuaternion(_pq2);
  node.quaternion.copy(_pq2.invert().multiply(_wq2.premultiply(delta)));
  node.updateMatrixWorld(true);
}

/**
 * Ghim chi (tay / chân) của VRM vào đúng vị trí đầu chi của người điều khiển V9 (cổ tay / cổ chân thế giới) bằng IK hai đoạn
 * trên xương chuẩn hoá VRM – bù chênh lệch tỉ lệ tay chân giữa VRM và V9 (tay nắm đúng tay lái, chân đặt đúng sàn xe / đất).
 * Hướng cổ tay / bàn chân giữ như sau khi chép tư thế. Trả về sai số còn lại (m).
 */
export function pinLimb(
  upper: THREE.Object3D,
  lower: THREE.Object3D,
  end: THREE.Object3D,
  target: THREE.Vector3,
  poleTowards: THREE.Vector3,
  shoulder?: THREE.Object3D | null,
): number {
  upper.updateMatrixWorld(true);
  const endW = end.getWorldQuaternion(new THREE.Quaternion());
  let s = upper.getWorldPosition(new THREE.Vector3());
  const e = lower.getWorldPosition(new THREE.Vector3());
  const w = end.getWorldPosition(new THREE.Vector3());
  const l1 = s.distanceTo(e);
  const l2 = e.distanceTo(w);
  // vươn vai: tay ngắn hơn khoảng cách tới đích → xương đòn xoay (≤ 0,45 rad) đưa khớp vai về phía đích
  const need = s.distanceTo(target) - (l1 + l2) * 0.985;
  if (shoulder && need > 0) {
    const c = shoulder.getWorldPosition(new THREE.Vector3());
    const from = s.clone().sub(c);
    const axis = new THREE.Vector3().crossVectors(from, target.clone().sub(c));
    if (axis.lengthSq() > 1e-12) {
      const ang = Math.min(0.45, need / Math.max(from.length(), 1e-3));
      shoulder.getWorldQuaternion(_wq2);
      shoulder.parent!.getWorldQuaternion(_pq2);
      shoulder.quaternion.copy(_pq2.invert().multiply(_wq2.premultiply(new THREE.Quaternion().setFromAxisAngle(axis.normalize(), ang))));
      shoulder.updateMatrixWorld(true);
      s = upper.getWorldPosition(new THREE.Vector3());
      lower.getWorldPosition(e);
    }
  }
  const mid = s.clone().add(target).multiplyScalar(0.5);
  const pole = poleTowards.clone().sub(mid);
  const goal = elbowPosition(s, target, l1, l2, pole, _c);
  rotateWorld(upper, _a.copy(e).sub(s), _b.copy(goal).sub(s));
  const e2 = lower.getWorldPosition(new THREE.Vector3());
  rotateWorld(lower, _a.copy(end.getWorldPosition(new THREE.Vector3())).sub(e2), _b.copy(target).sub(e2));
  // giữ hướng cổ tay / bàn chân như trước khi IK
  end.parent!.getWorldQuaternion(_pq2);
  end.quaternion.copy(_pq2.invert().multiply(endW));
  end.updateMatrixWorld(true);
  return end.getWorldPosition(new THREE.Vector3()).distanceTo(target);
}
