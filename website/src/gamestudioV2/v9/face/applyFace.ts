import * as THREE from "three";
import { ARKIT_52, type ArkitShape } from "./arkit";
import type { FaceFrame, Gaze } from "./faceEngine";

/**
 * Adapter Three.js cho Facial Animation Engine: tìm mọi lưới có morph ARKit (glTF tách lưới đầu nhiều vật liệu thành nhiều
 * lưới, mỗi lưới một bảng morphTargetDictionary), ghi influence; cộng góc đầu vào xương Head SAU clip + IK.
 * Tương thích tên blendshape của TalkingHead / Ready Player Me (ARKit 52).
 */
export interface EyeRig {
  bone: THREE.Bone;
  /** Quaternion xương lúc bind (hệ lưới) – mắt và đầu. */
  bind: THREE.Quaternion;
}

export interface FaceBinding {
  meshes: { mesh: THREE.Mesh; index: (number | -1)[] }[];
  head: THREE.Bone | null;
  headBind: THREE.Quaternion | null;
  /** Xương mắt (gaze controller) – có ở nhân vật V9.2 trở đi. */
  eyes: EyeRig[];
  /** Số blendshape ARKit có trên mô hình (0 = mô hình chưa có morph khuôn mặt). */
  count: number;
}

function bindQuat(skeleton: THREE.Skeleton | null, bone: THREE.Bone): THREE.Quaternion | null {
  if (!skeleton) return null;
  const i = skeleton.bones.indexOf(bone);
  if (i < 0) return null;
  const q = new THREE.Quaternion();
  skeleton.boneInverses[i].clone().invert().decompose(new THREE.Vector3(), q, new THREE.Vector3());
  return q;
}

export function bindFace(root: THREE.Object3D, headBone: THREE.Bone | null, skeleton: THREE.Skeleton | null = null): FaceBinding {
  const meshes: FaceBinding["meshes"] = [];
  const found = new Set<string>();
  const eyes: EyeRig[] = [];
  for (const n of ["eye_l", "eye_r"]) {
    const b = skeleton?.getBoneByName(n);
    const q = b ? bindQuat(skeleton, b) : null;
    if (b && q) eyes.push({ bone: b, bind: q });
  }
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.morphTargetDictionary || !m.morphTargetInfluences) return;
    const index = ARKIT_52.map((k) => {
      const i = m.morphTargetDictionary![k];
      if (i !== undefined) found.add(k);
      return i ?? -1;
    });
    if (index.some((i) => i >= 0)) meshes.push({ mesh: m, index });
  });
  return { meshes, head: headBone, headBind: headBone ? bindQuat(skeleton, headBone) : null, eyes, count: found.size };
}

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

export function applyFace(b: FaceBinding, f: FaceFrame, root: THREE.Object3D) {
  for (const { mesh, index } of b.meshes) {
    const inf = mesh.morphTargetInfluences!;
    for (let k = 0; k < ARKIT_52.length; k++) {
      const i = index[k];
      if (i >= 0) inf[i] = f.values[ARKIT_52[k] as ArkitShape];
    }
  }
  if (b.head) {
    // góc cộng thêm quanh trục của GỐC nhân vật (x ngang, y dọc, z trước) → đổi sang hệ cục bộ xương Head
    root.getWorldQuaternion(_q);
    const rootQ = _q.clone();
    const headW = b.head.getWorldQuaternion(new THREE.Quaternion());
    const delta = new THREE.Quaternion().setFromEuler(_e.set(f.head.x, f.head.y, f.head.z, "YXZ"));
    const worldDelta = rootQ.clone().multiply(delta).multiply(rootQ.clone().invert());
    const parentW = b.head.parent!.getWorldQuaternion(new THREE.Quaternion());
    b.head.quaternion.copy(parentW.invert().multiply(worldDelta.multiply(headW)));
    b.head.updateMatrixWorld(true);
    // gaze controller: xoay xương mắt. Hướng mắt lúc bind × (độ lệch đầu so với bind) × góc nhìn trong hệ nhân vật
    if (b.headBind && b.eyes.length) {
      const headNow = b.head.getWorldQuaternion(new THREE.Quaternion());
      const frame = headNow.clone().multiply(b.headBind.clone().invert());
      const look = new THREE.Quaternion().setFromEuler(_e.set(-f.eyes.pitch, f.eyes.yaw, 0, "YXZ"));
      for (const eye of b.eyes) {
        const w = frame.clone().multiply(look).multiply(eye.bind);
        const pw = eye.bone.parent!.getWorldQuaternion(new THREE.Quaternion());
        eye.bone.quaternion.copy(pw.invert().multiply(w));
        eye.bone.updateMatrixWorld(true);
      }
    }
  }
}

/** Hướng nhìn tới điểm `target` (thế giới) trong hệ gốc nhân vật: yaw + sang trái, pitch + lên. */
export function gazeTo(root: THREE.Object3D, eye: THREE.Vector3, target: THREE.Vector3): Gaze {
  const d = target.clone().sub(eye);
  const inv = root.getWorldQuaternion(new THREE.Quaternion()).invert();
  d.applyQuaternion(inv);
  return { yaw: Math.atan2(d.x, d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
}
