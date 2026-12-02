// Chân người đạp xe theo nhịp giò đạp: nhân vật đạp xe dùng tỷ lệ chân riêng đủ dài để bàn chân bám trực tiếp bàn đạp thật bằng
// IK hai khớp (đùi + cẳng) trong mặt phẳng dọc của chân, gối luôn đưa ra trước. Hai chân ngược pha như đạp thật.
// Gọi sau khi đã quay giò đạp và cập nhật ma trận thế giới (updateMatrixWorld) của xe. Thuần three.js.

import * as THREE from "three";
import type { Toy } from "./toy";

const P = [new THREE.Vector3(), new THREE.Vector3()];

/** Điểm bàn chân cần đặt (toạ độ của khối thân – cha của khớp hông) cho chân k – dùng chung cho test. */
export function pedalTarget(kid: Toy, pedals: readonly THREE.Object3D[], k: number, out = new THREE.Vector3()): THREE.Vector3 {
  const hp = kid.joints.hp[k];
  const body = hp.parent!;
  // hai bàn đạp trong hệ thân: [bên trái, bên phải]
  const left = pedals.find((o) => o.position.x < 0) ?? pedals[0];
  const right = pedals.find((o) => o.position.x > 0) ?? pedals[1];
  body.worldToLocal(left.getWorldPosition(P[0]));
  body.worldToLocal(right.getWorldPosition(P[1]));
  const own = hp.position.x < 0 ? P[0] : P[1];
  // Codex — bắt đầu: bỏ giò đạp ảo; IK theo đúng cao độ và vị trí dọc của bàn đạp đang nhìn thấy.
  return out.set(hp.position.x, own.y, own.z);
  // Codex — kết thúc: bàn chân bám trực tiếp bàn đạp thật.
}

const T = new THREE.Vector3();
const GROUND = new THREE.Vector3();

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

// Codex — bắt đầu: IK một chân chống xuống mặt đất khi đứng yên hoặc dắt lùi xe hai bánh.
/** Hạ chân k xuống đất cạnh xe; `vehicleRoot` có mặt đất ở y=0, amount 0…1 dùng để chuyển tư thế êm. */
export function supportLeg(kid: Toy, vehicleRoot: THREE.Object3D, k: number, amount: number): void {
  const hp = kid.joints.hp[k];
  const kn = kid.joints.kn[k];
  const body = hp?.parent;
  if (!hp || !kn || !body || amount <= 0) return;
  vehicleRoot.updateMatrixWorld(true);
  body.updateMatrixWorld(true);
  const side = hp.position.x < 0 ? -1 : 1;
  GROUND.set(side * 0.23, 0.025, -0.08);
  vehicleRoot.localToWorld(GROUND);
  body.worldToLocal(GROUND);
  const L1 = kid.legLen * 0.5;
  const L2 = kid.legLen * 0.5;
  const dy = GROUND.y - hp.position.y;
  const dz = GROUND.z - hp.position.z;
  const D = Math.min(L1 + L2 - 0.002, Math.max(0.05, Math.hypot(dy, dz)));
  const th = Math.atan2(dz, -dy);
  const beta = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
  const gamma = Math.PI - Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2))));
  hp.rotation.x = THREE.MathUtils.lerp(hp.rotation.x, -(th + beta), amount);
  hp.rotation.z = THREE.MathUtils.lerp(hp.rotation.z, side * 0.24, amount);
  kn.rotation.x = THREE.MathUtils.lerp(kn.rotation.x, gamma, amount);
  // Codex — bắt đầu: bù góc đùi + gối để bàn chân và đế giày nằm ngang trên mặt đất.
  const foot = kid.joints.ft?.[k];
  if (foot) {
    const groundX = -(hp.rotation.x + kn.rotation.x + body.rotation.x);
    foot.rotation.x = THREE.MathUtils.lerp(foot.rotation.x, groundX, amount);
    foot.rotation.z = THREE.MathUtils.lerp(foot.rotation.z, -hp.rotation.z, amount);
  }
  // Codex — kết thúc.
}
// Codex — kết thúc: chân chạm đất thay cho tư thế ngồi cứng khi xe lùi.
