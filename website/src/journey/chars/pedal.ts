// Chân người đạp xe theo nhịp giò đạp: nhân vật kiểu đồ chơi chân ngắn (đầu to, chân ~0,45 m) không với tới bàn đạp thật
// (thấp hơn hông ~0,85 m) → dựng một "giò đạp ảo" theo tỉ lệ chân: tâm nằm trên hướng hông → tâm giò đạp thật, cách hông
// 0,72 chiều dài chân, bán kính 0,2 chiều dài chân; bàn chân bám điểm tương ứng của bàn đạp cùng phía (cùng góc quay) bằng
// IK hai khớp (đùi + cẳng) trong mặt phẳng dọc của chân, gối luôn đưa ra trước. Hai chân ngược pha như đạp thật.
// Gọi sau khi đã quay giò đạp và cập nhật ma trận thế giới (updateMatrixWorld) của xe. Thuần three.js.

import * as THREE from "three";
import type { Toy } from "./toy";

const P = [new THREE.Vector3(), new THREE.Vector3()];
const CENTER = new THREE.Vector3();

/** Điểm bàn chân cần đặt (toạ độ của khối thân – cha của khớp hông) cho chân k – dùng chung cho test. */
export function pedalTarget(kid: Toy, pedals: readonly THREE.Object3D[], k: number, out = new THREE.Vector3()): THREE.Vector3 {
  const hp = kid.joints.hp[k];
  const body = hp.parent!;
  const leg = kid.legLen;
  // hai bàn đạp trong hệ thân: [bên trái, bên phải]
  const left = pedals.find((o) => o.position.x < 0) ?? pedals[0];
  const right = pedals.find((o) => o.position.x > 0) ?? pedals[1];
  body.worldToLocal(left.getWorldPosition(P[0]));
  body.worldToLocal(right.getWorldPosition(P[1]));
  CENTER.addVectors(P[0], P[1]).multiplyScalar(0.5);
  const own = hp.position.x < 0 ? P[0] : P[1];
  // hướng hông → tâm giò đạp thật (mặt phẳng dọc y–z)
  const cy = CENTER.y - hp.position.y;
  const cz = CENTER.z - hp.position.z;
  const cl = Math.hypot(cy, cz) || 1;
  const vy = hp.position.y + (cy / cl) * leg * 0.72;
  const vz = hp.position.z + (cz / cl) * leg * 0.72;
  // vị trí bàn đạp so với tâm thật → thu về bán kính ảo
  const oy = own.y - CENTER.y;
  const oz = own.z - CENTER.z;
  const ol = Math.hypot(oy, oz) || 1;
  return out.set(hp.position.x, vy + (oy / ol) * leg * 0.2, vz + (oz / ol) * leg * 0.2);
}

const T = new THREE.Vector3();

export function pedalLegs(kid: Toy, pedals: readonly THREE.Object3D[]): void {
  if (pedals.length < 2) return;
  const j = kid.joints;
  const L1 = kid.legLen * 0.5;
  const L2 = kid.legLen * 0.5;
  for (let k = 0; k < j.hp.length; k++) {
    const hp = j.hp[k];
    if (!hp.parent) continue;
    pedalTarget(kid, pedals, k, T);
    const dy = T.y - hp.position.y;
    const dz = T.z - hp.position.z;
    const D = Math.min(L1 + L2 - 0.005, Math.max(0.05, Math.hypot(dy, dz)));
    // hướng hông → điểm đặt chân, tính từ phương thẳng xuống, dương = về phía trước (+z)
    const th = Math.atan2(dz, -dy);
    const beta = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
    const gamma = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2))));
    // xoay quanh trục x: góc âm đưa chân về trước; đùi lệch thêm beta về trước (gối ra trước), cẳng gập ra sau gamma
    hp.rotation.x = -(th + beta);
    j.kn[k].rotation.x = gamma;
  }
}
