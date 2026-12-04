import * as THREE from "three";
import { elbowPosition } from "../character/armIk";
import type { HandPose } from "./handPoses";
import { FINGERS, fingerBones, fingerTipBone, type FingerName, type Side } from "./skeletonV2";

/**
 * Hand rig + Hand IK cho Human Skeleton V2. Tính trục gập/xoè của từng đốt ngón từ TƯ THẾ BIND (boneInverses) – không đoán
 * trục theo tên hay theo roll của Blender – nên tư thế H01–H20 dùng được cho tay trái, tay phải và mọi nhân vật cùng bộ xương.
 *
 * Quy ước: n = pháp tuyến mu bàn tay (hướng ra khỏi lòng bàn tay); gập dương đưa đầu ngón về phía lòng bàn tay (−n);
 * ngón cái gập về phía tâm lòng bàn tay.
 */

interface JointRig {
  bone: THREE.Bone;
  rest: THREE.Quaternion; // quaternion cục bộ lúc bind
  curlAxis: THREE.Vector3; // trục gập trong hệ cục bộ của xương (sau rest)
  spreadAxis: THREE.Vector3;
}

export interface HandRig {
  side: Side;
  clavicle: THREE.Bone;
  upper: THREE.Bone;
  lower: THREE.Bone;
  hand: THREE.Bone;
  fingers: Record<FingerName, JointRig[]>;
  /** Hệ trục bàn tay lúc bind (thế giới bind): d = cổ tay → khớp ngón giữa, n = mu bàn tay, lat = d × n. */
  bindHandRot: THREE.Quaternion;
  bindBasis: { d: THREE.Vector3; n: THREE.Vector3 };
  /** Điểm lòng bàn tay tiếp xúc tay nắm, trong hệ cục bộ xương hand (đơn vị cục bộ của xương). */
  palmContactLocal: THREE.Vector3;
  /** Độ dài cánh tay trên / cẳng tay ở không gian bind (đã gồm tỉ lệ armature, vd. 0,92). */
  l1: number;
  l2: number;
  /** Tỉ lệ thế giới của xương hand lúc bind (để quy đổi khi cảnh phóng to/thu nhỏ nhân vật). */
  bindScale: number;
}

const _m = new THREE.Matrix4();
const _s = new THREE.Vector3();

function bindWorld(skeleton: THREE.Skeleton, bone: THREE.Bone) {
  const i = skeleton.bones.indexOf(bone);
  if (i < 0) throw new Error(`xương ${bone.name} không thuộc skeleton`);
  _m.copy(skeleton.boneInverses[i]).invert();
  const pos = new THREE.Vector3();
  const rot = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  _m.decompose(pos, rot, scl);
  return { pos, rot, scale: scl.x };
}

function findBone(skeleton: THREE.Skeleton, name: string): THREE.Bone {
  const b = skeleton.getBoneByName(name);
  if (!b) throw new Error(`thiếu xương ${name}`);
  return b;
}

/** Quaternion cục bộ lúc bind = (bind thế giới của cha)⁻¹ · (bind thế giới của xương). */
function bindLocal(skeleton: THREE.Skeleton, bone: THREE.Bone): THREE.Quaternion {
  const w = bindWorld(skeleton, bone).rot;
  const parent = bone.parent instanceof THREE.Bone && skeleton.bones.includes(bone.parent) ? bindWorld(skeleton, bone.parent).rot : null;
  return parent ? parent.invert().multiply(w) : w;
}

export function buildHandRig(skeleton: THREE.Skeleton, side: Side): HandRig {
  const B = (n: string) => findBone(skeleton, n);
  const P = (n: string) => bindWorld(skeleton, B(n)).pos;
  const hand = B(`hand_${side}`);
  const wrist = P(`hand_${side}`);
  const idx = P(`index_01_${side}`);
  const mid = P(`middle_01_${side}`);
  const pky = P(`pinky_01_${side}`);
  const d = mid.clone().sub(wrist).normalize();
  const n = new THREE.Vector3()
    .crossVectors(idx.clone().sub(wrist), pky.clone().sub(wrist))
    .multiplyScalar(side === "l" ? 1 : -1)
    .normalize();
  // ép n ⟂ d
  n.addScaledVector(d, -n.dot(d)).normalize();
  // điểm ngón cái gập tới: trước lòng bàn tay (không phải giữa lòng) → ngón cái ôm lên ngón trỏ/giữa, không đâm vào lòng bàn tay
  const palmCenter = wrist.clone().lerp(mid, 0.7).addScaledVector(n, -0.055);

  const fingers = {} as Record<FingerName, JointRig[]>;
  for (const fn of FINGERS) {
    const names = [...fingerBones(fn, side), fingerTipBone(fn, side)];
    const pos = names.map(P);
    const lateral = pos[0].clone().sub(mid);
    const joints: JointRig[] = [];
    for (let j = 0; j < 3; j++) {
      const bone = B(names[j]);
      const bw = bindWorld(skeleton, bone);
      const dir = pos[j + 1].clone().sub(pos[j]).normalize();
      let curl: THREE.Vector3;
      if (fn === "thumb") {
        // gập về phía tâm lòng bàn tay
        const toward = palmCenter.clone().sub(pos[j]);
        toward.addScaledVector(dir, -toward.dot(dir)).normalize();
        curl = new THREE.Vector3().crossVectors(dir, toward).normalize();
      } else {
        curl = new THREE.Vector3().crossVectors(n, dir).normalize();
        // kiểm tra số: quay +0,1 rad phải đưa đầu xương về phía lòng bàn tay
        const test = dir.clone().applyAxisAngle(curl, 0.1);
        if (test.dot(n) > dir.dot(n)) curl.negate();
      }
      // xoè: quay quanh pháp tuyến mu bàn tay, dương = xa ngón giữa (ngón cái: ra khỏi lòng bàn tay)
      let spread: THREE.Vector3;
      if (fn === "thumb") {
        spread = new THREE.Vector3().crossVectors(dir, n).normalize();
        const test = dir.clone().applyAxisAngle(spread, 0.1);
        if (test.dot(n) < dir.dot(n)) spread.negate();
      } else {
        spread = n.clone();
        const away = lateral.lengthSq() > 1e-8 ? lateral.clone().normalize() : new THREE.Vector3();
        const test = dir.clone().applyAxisAngle(spread, 0.1);
        if (away.lengthSq() > 0 && test.dot(away) < dir.dot(away)) spread.negate();
      }
      const inv = bw.rot.clone().invert();
      joints.push({
        bone,
        rest: bindLocal(skeleton, bone),
        curlAxis: curl.applyQuaternion(inv).normalize(),
        spreadAxis: spread.applyQuaternion(inv).normalize(),
      });
    }
    fingers[fn] = joints;
  }
  const hb = bindWorld(skeleton, hand);
  const contact = idx.clone().lerp(pky, 0.5).lerp(wrist, 0.35).addScaledVector(n, -0.028);
  const upper = B(`upperarm_${side}`);
  const lower = B(`lowerarm_${side}`);
  return {
    side,
    clavicle: B(`clavicle_${side}`),
    upper,
    lower,
    hand,
    fingers,
    bindHandRot: hb.rot,
    bindBasis: { d, n },
    palmContactLocal: contact.sub(hb.pos).applyQuaternion(hb.rot.clone().invert()).divideScalar(hb.scale),
    bindScale: hb.scale,
    l1: P(`upperarm_${side}`).distanceTo(P(`lowerarm_${side}`)),
    l2: P(`lowerarm_${side}`).distanceTo(wrist),
  };
}

const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _t = new THREE.Quaternion();

/** Đặt tư thế ngón (sau khi AnimationMixer cập nhật). weight 1 = đúng tư thế, 0 = giữ clip. */
export function applyHandPose(rig: HandRig, pose: HandPose, weight = 1): void {
  if (weight <= 0) return;
  for (const fn of FINGERS) {
    const p = pose[fn];
    rig.fingers[fn].forEach((j, i) => {
      _t.copy(j.rest);
      if (i === 0 && p.spread !== 0) _t.multiply(_q2.setFromAxisAngle(j.spreadAxis, p.spread));
      _t.multiply(_q.setFromAxisAngle(j.curlAxis, p.curl[i]));
      if (weight >= 1) j.bone.quaternion.copy(_t);
      else j.bone.quaternion.slerp(_t, weight);
    });
  }
}

const _w = new THREE.Vector3();
const _e = new THREE.Vector3();
const _e2 = new THREE.Vector3();
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _pq = new THREE.Quaternion();
const _wq = new THREE.Quaternion();

/** Quay xương sao cho hướng thế giới `from` → `to` (giữ xoắn nhỏ nhất), rồi cập nhật ma trận con. */
function rotateBoneWorld(bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3) {
  const delta = _q.setFromUnitVectors(from.normalize(), to.normalize());
  bone.getWorldQuaternion(_wq);
  const parent = bone.parent!;
  parent.getWorldQuaternion(_pq);
  _wq.premultiply(delta);
  bone.quaternion.copy(_pq.invert().multiply(_wq));
  bone.updateMatrixWorld(true);
}

/** Quay xương quanh trục THẾ GIỚI một góc (rad) – vd. chồm thân về trước quanh trục ngang của xe. */
export function rotateBoneAboutWorldAxis(bone: THREE.Bone, axis: THREE.Vector3, angle: number) {
  bone.getWorldQuaternion(_wq);
  bone.parent!.getWorldQuaternion(_pq);
  _wq.premultiply(_q.setFromAxisAngle(axis, angle));
  bone.quaternion.copy(_pq.invert().multiply(_wq));
  bone.updateMatrixWorld(true);
}

/** Sai số (m) giữa điểm tiếp xúc lòng bàn tay hiện tại và điểm đích – kiểm tra tay có thật sự nắm tới tay nắm. */
export function palmError(rig: HandRig, contact: THREE.Vector3): number {
  return rig.hand.localToWorld(_b.copy(rig.palmContactLocal)).distanceTo(contact);
}

/** Đặt quaternion thế giới cho xương. */
export function setBoneWorldQuaternion(bone: THREE.Bone, world: THREE.Quaternion) {
  bone.parent!.getWorldQuaternion(_pq);
  bone.quaternion.copy(_pq.invert().multiply(world));
  bone.updateMatrixWorld(true);
}

/**
 * Hướng bàn tay mong muốn (thế giới): ngón chỉ theo `d`, mu bàn tay hướng `n`. Trả về quaternion thế giới cho xương hand
 * (tính từ hệ trục bind của chính bàn tay đó → không phụ thuộc roll xương).
 */
export function handWorldRotation(rig: HandRig, d: THREE.Vector3, n: THREE.Vector3, out = new THREE.Quaternion()): THREE.Quaternion {
  const bd = rig.bindBasis.d;
  const bn = rig.bindBasis.n;
  const bl = new THREE.Vector3().crossVectors(bd, bn);
  const td = d.clone().normalize();
  const tn = n.clone().addScaledVector(td, -n.dot(td)).normalize();
  const tl = new THREE.Vector3().crossVectors(td, tn);
  const mb = new THREE.Matrix4().makeBasis(bd, bn, bl);
  const mt = new THREE.Matrix4().makeBasis(td, tn, tl);
  const r = new THREE.Quaternion().setFromRotationMatrix(mt.multiply(mb.transpose()));
  // r đưa hệ trục bind (hệ lưới) tới hệ trục đích (thế giới) → hướng xương hand = r · (hướng bind của hand)
  return out.copy(r).multiply(rig.bindHandRot);
}

/**
 * Hand IK hai đoạn: đưa ĐIỂM TIẾP XÚC LÒNG BÀN TAY tới `contact` (thế giới) với hướng bàn tay `handRot` (thế giới), khuỷu
 * cong về `pole`. Không với tới thì duỗi về phía đích (không kéo giãn xương).
 */
export function solveArmIK(rig: HandRig, contact: THREE.Vector3, handRot: THREE.Quaternion, pole: THREE.Vector3): void {
  rig.upper.updateMatrixWorld(true);
  const scale = rig.hand.getWorldScale(_s).x; // tỉ lệ thế giới của xương (0,92 × tỉ lệ cảnh)
  const k = scale / rig.bindScale;
  // vị trí cổ tay cần đạt = điểm tiếp xúc − (offset lòng bàn tay theo hướng tay đích)
  _w.copy(rig.palmContactLocal).multiplyScalar(scale).applyQuaternion(handRot);
  const wristTarget = _a.copy(contact).sub(_w);
  // vươn vai: đích ngoài tầm với → xương đòn xoay (≤ 0,4 rad) đưa khớp vai về phía đích, như người thật với tay
  const reach = (rig.l1 + rig.l2) * k * 0.97;
  const s0 = rig.upper.getWorldPosition(new THREE.Vector3());
  const need = s0.distanceTo(wristTarget) - reach;
  if (need > 0) {
    const c = rig.clavicle.getWorldPosition(new THREE.Vector3());
    const from = s0.clone().sub(c);
    const to = wristTarget.clone().sub(c);
    const axis = new THREE.Vector3().crossVectors(from, to);
    if (axis.lengthSq() > 1e-10) rotateBoneAboutWorldAxis(rig.clavicle, axis.normalize(), Math.min(0.4, need / Math.max(from.length(), 1e-3)));
  }
  const s = rig.upper.getWorldPosition(new THREE.Vector3());
  const elbowNow = rig.lower.getWorldPosition(_e);
  const elbowGoal = elbowPosition(s, wristTarget, rig.l1 * k, rig.l2 * k, pole, _e2);
  rotateBoneWorld(rig.upper, elbowNow.clone().sub(s), elbowGoal.clone().sub(s));
  const e = rig.lower.getWorldPosition(new THREE.Vector3());
  const wristNow = rig.hand.getWorldPosition(_b);
  rotateBoneWorld(rig.lower, wristNow.clone().sub(e), wristTarget.clone().sub(e));
  setBoneWorldQuaternion(rig.hand, handRot);
}

export interface LegRig {
  side: Side;
  thigh: THREE.Bone;
  calf: THREE.Bone;
  foot: THREE.Bone;
  l1: number;
  l2: number;
  bindScale: number;
  /** Quaternion thế giới của bàn chân lúc bind (đặt bàn chân phẳng theo hệ của xe/mặt đất). */
  bindFootRot: THREE.Quaternion;
}

export function buildLegRig(skeleton: THREE.Skeleton, side: Side): LegRig {
  const B = (n: string) => findBone(skeleton, n);
  const P = (n: string) => bindWorld(skeleton, B(n)).pos;
  const f = bindWorld(skeleton, B(`foot_${side}`));
  return {
    side,
    thigh: B(`thigh_${side}`),
    calf: B(`calf_${side}`),
    foot: B(`foot_${side}`),
    l1: P(`thigh_${side}`).distanceTo(P(`calf_${side}`)),
    l2: P(`calf_${side}`).distanceTo(f.pos),
    bindScale: f.scale,
    bindFootRot: f.rot,
  };
}

/**
 * Foot IK hai đoạn: cổ chân tới `ankle` (thế giới), gối cong về `pole`; bàn chân giữ hướng bind xoay theo `frame`
 * (quaternion thế giới của mặt đỡ – sàn xe, mặt đường) → đế giày phẳng trên mặt đỡ.
 */
export function solveLegIK(rig: LegRig, ankle: THREE.Vector3, pole: THREE.Vector3, frame: THREE.Quaternion): void {
  rig.thigh.updateMatrixWorld(true);
  const k = rig.thigh.getWorldScale(_s).x / rig.bindScale;
  const hip = rig.thigh.getWorldPosition(new THREE.Vector3());
  const kneeGoal = elbowPosition(hip, ankle, rig.l1 * k, rig.l2 * k, pole, _e2);
  rotateBoneWorld(rig.thigh, rig.calf.getWorldPosition(_e).sub(hip), kneeGoal.clone().sub(hip));
  const knee = rig.calf.getWorldPosition(new THREE.Vector3());
  rotateBoneWorld(rig.calf, rig.foot.getWorldPosition(_b).sub(knee), ankle.clone().sub(knee));
  setBoneWorldQuaternion(rig.foot, _wq.copy(frame).multiply(rig.bindFootRot));
}

/** Vị trí đầu ngón (thế giới) – dùng cho kiểm tra chạm màn hình / xuyên vật. */
export function fingerTipWorld(skeleton: THREE.Skeleton, finger: FingerName, side: Side, out = new THREE.Vector3()): THREE.Vector3 {
  return findBone(skeleton, fingerTipBone(finger, side)).getWorldPosition(out);
}
