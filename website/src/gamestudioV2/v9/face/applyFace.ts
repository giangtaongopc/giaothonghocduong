import * as THREE from "three";
import { ARKIT_52, type ArkitShape } from "./arkit";
import type { FaceFrame, Gaze } from "./faceEngine";

/**
 * Adapter Three.js cho Facial Animation Engine: tìm mọi lưới có morph ARKit (glTF tách lưới đầu nhiều vật liệu thành nhiều
 * lưới, mỗi lưới một bảng morphTargetDictionary), ghi influence; cộng góc đầu vào xương Head SAU clip + IK.
 * Tương thích tên blendshape của TalkingHead / Ready Player Me (ARKit 52).
 */
export interface FaceBinding {
  meshes: { mesh: THREE.Mesh; index: (number | -1)[] }[];
  head: THREE.Bone | null;
  /** Số blendshape ARKit có trên mô hình (0 = mô hình chưa có morph khuôn mặt). */
  count: number;
}

export function bindFace(root: THREE.Object3D, headBone: THREE.Bone | null): FaceBinding {
  const meshes: FaceBinding["meshes"] = [];
  const found = new Set<string>();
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
  return { meshes, head: headBone, count: found.size };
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
  }
}

/** Hướng nhìn tới điểm `target` (thế giới) trong hệ gốc nhân vật: yaw + sang trái, pitch + lên. */
export function gazeTo(root: THREE.Object3D, eye: THREE.Vector3, target: THREE.Vector3): Gaze {
  const d = target.clone().sub(eye);
  const inv = root.getWorldQuaternion(new THREE.Quaternion()).invert();
  d.applyQuaternion(inv);
  return { yaw: Math.atan2(d.x, d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
}
