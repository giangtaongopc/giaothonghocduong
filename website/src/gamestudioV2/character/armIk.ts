import * as THREE from "three";

const _d = new THREE.Vector3();
const _n = new THREE.Vector3();

/**
 * IK hai đoạn (vai → khuỷu → cổ tay): đưa cổ tay tới `target` (thế giới), khuỷu cong về phía `poleDir` (hướng thế giới).
 * Không với tới thì duỗi thẳng về phía điểm đích. Trọng số w trộn với tư thế clip.
 */
export function elbowPosition(s: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, poleDir: THREE.Vector3, out: THREE.Vector3): THREE.Vector3 {
  _d.copy(target).sub(s);
  const dist = Math.max(1e-4, Math.min(_d.length(), l1 + l2 - 1e-4));
  _d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  _n.copy(poleDir).addScaledVector(_d, -poleDir.dot(_d));
  if (_n.lengthSq() < 1e-8) _n.set(0, -1, 0).addScaledVector(_d, _d.y);
  _n.normalize();
  return out.copy(s).addScaledVector(_d, a).addScaledVector(_n, h);
}
