// Hình học gương chiếu hậu (thuần toán, dùng three.js chỉ cho Vector3/Quaternion – chạy được trong Vitest).
//
// Mỗi gương = 1 camera phụ đặt TẠI tâm mặt gương, nhìn theo hướng phản xạ của tia mắt → gương
// (định luật phản xạ: pháp tuyến gương là phân giác giữa tia tới và tia phản xạ). Ảnh camera render vào
// render target rồi dán lên mặt gương.
//
// VÌ SAO PHẢI LẬT NGANG: camera nhìn ra SAU thấy xe phía sau-bên-trái của mình ở nửa PHẢI khung hình
// (quay lưng lại thì trái thành phải). Gương thật thì vật ở phía sau-bên-trái hiện ở nửa TRÁI mặt gương.
// Cách lật được chọn: ĐẢO TRỤC u CỦA TEXTURE (u' = 1 − u) trên vật liệu mặt gương. Lật ma trận chiếu
// (scale x = −1) cũng cho cùng ảnh nhưng đảo chiều quấn tam giác → phải đảo luôn mặt cắt (culling) của
// mọi vật liệu khi render gương; đảo u chỉ đụng tới đúng một texture nên an toàn và rẻ hơn.
//
// Hệ toạ độ "khung xe" giống mô hình xe (vehicleModels.ts): gốc tại tâm cản trước trên mặt đất,
// đầu xe hướng −Z, +X là bên PHẢI người lái, +Y hướng lên.

import * as THREE from "three";

export type V3 = readonly [number, number, number];

export interface MirrorSpec {
  id: "left" | "right" | "convex";
  /** Tâm mặt gương (khung xe, m). */
  center: V3;
  /** Bán kính mặt gương tròn (m) – gương xe máy. */
  radius: number;
  /** Gương chữ nhật (xe lớn): rộng × cao (m). Có thì bỏ qua radius. */
  size?: readonly [number, number];
  /** Mặt phẳng gần của camera gương (m) – mặc định 0,3. */
  near?: number;
  /** Hướng camera gương nhìn ra (khung xe) – về phía sau, chếch ra ngoài một chút. */
  look: V3;
  /** Góc nhìn dọc của camera gương (độ) – giới hạn như gương thật (gương xe máy hơi lồi). */
  fov: number;
  /** Mặt phẳng xa của camera gương (m). */
  far: number;
}

export interface MirrorFrame {
  /** Pháp tuyến mặt gương, hướng VỀ PHÍA người lái (khung xe). */
  normal: THREE.Vector3;
  /** Xoay mặt gương (hình tròn dựng trong mặt phẳng XY, mặt trước +Z) sao cho +Z = normal, +Y gần hướng lên. */
  surface: THREE.Quaternion;
  /** Xoay camera gương (camera nhìn theo −Z) sao cho nhìn theo `look`, đỉnh hướng lên. */
  camera: THREE.Quaternion;
}

const UP = new THREE.Vector3(0, 1, 0);

/** Xoay một vật có mặt trước +Z để +Z trùng `forward`, +Y gần với hướng lên nhất. */
function faceTowards(forward: THREE.Vector3): THREE.Quaternion {
  const z = forward.clone().normalize();
  const x = new THREE.Vector3().crossVectors(UP, z).normalize();
  const y = new THREE.Vector3().crossVectors(z, x);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

/** Pháp tuyến gương và các phép xoay, từ vị trí mắt người lái (khung xe). */
export function mirrorFrame(spec: MirrorSpec, eye: V3): MirrorFrame {
  const incident = new THREE.Vector3(spec.center[0] - eye[0], spec.center[1] - eye[1], spec.center[2] - eye[2]).normalize();
  const look = new THREE.Vector3(...spec.look).normalize();
  // Phản xạ: look = i − 2(i·n)n  ⇒  n ∥ (i − look). Lấy chiều hướng về người lái.
  const normal = new THREE.Vector3().subVectors(look, incident).normalize();
  return {
    normal,
    surface: faceTowards(normal),
    // Camera nhìn theo −Z của nó → +Z của camera = −look
    camera: faceTowards(look.clone().negate()),
  };
}

/** Phản xạ vector d qua mặt phẳng có pháp tuyến đơn vị n. */
export function reflect(d: THREE.Vector3, n: THREE.Vector3): THREE.Vector3 {
  return d.clone().sub(n.clone().multiplyScalar(2 * d.dot(n)));
}

/** Tỉ lệ khung ảnh gương (rộng / cao): gương tròn = 1. */
export function mirrorAspect(spec: MirrorSpec): number {
  return spec.size ? spec.size[0] / spec.size[1] : 1;
}

/** Điểm (toạ độ chuẩn hoá của camera gương) có nằm trên mặt gương không – gương tròn chỉ là hình tròn nội tiếp. */
export function insideMirror(spec: MirrorSpec, ndcX: number, ndcY: number): boolean {
  if (Math.abs(ndcX) > 1 || Math.abs(ndcY) > 1) return false;
  return spec.size ? true : ndcX * ndcX + ndcY * ndcY <= 1;
}

/** Camera phụ cho một gương (tạo một lần). */
export function makeMirrorCamera(spec: MirrorSpec, eye: V3): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(spec.fov, mirrorAspect(spec), spec.near ?? 0.3, spec.far);
  const f = mirrorFrame(spec, eye);
  cam.position.set(...spec.center);
  cam.quaternion.copy(f.camera);
  cam.updateMatrixWorld(true);
  return cam;
}

/** Lật ngang texture của render target (u' = 1 − u) – xem giải thích ở đầu file. */
export function flipHorizontally(tex: THREE.Texture): void {
  tex.repeat.set(-1, 1);
  tex.offset.set(1, 0);
  tex.updateMatrix();
}

/**
 * Một điểm (cùng hệ toạ độ với camera) hiện ở đâu trên mặt gương, NHÌN TỪ PHÍA NGƯỜI LÁI:
 * x ∈ [−1, 1] (−1 = mép trái gương, +1 = mép phải), y ∈ [−1, 1] (dưới → trên). null nếu nằm ngoài
 * tầm nhìn của gương hoặc ở sau camera. `flipped` = có lật texture hay không (để test so sánh).
 */
export function mirrorImagePoint(cam: THREE.PerspectiveCamera, p: THREE.Vector3, flipped = true): { x: number; y: number } | null {
  const local = p.clone().applyMatrix4(cam.matrixWorldInverse);
  if (local.z >= -cam.near || local.z <= -cam.far) return null;
  const ndc = p.clone().project(cam);
  if (Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) return null;
  // u ảnh camera = (ndc.x + 1) / 2; mặt gương dán texture với u tăng theo +X của mặt gương = bên phải người lái
  const u = (ndc.x + 1) / 2;
  const shown = flipped ? 1 - u : u;
  return { x: shown * 2 - 1, y: ndc.y };
}

/** Bề rộng biểu kiến (đơn vị nửa mặt gương) của một đoạn nằm ngang dài `width` đặt ngang tại điểm p. */
export function apparentWidth(cam: THREE.PerspectiveCamera, p: THREE.Vector3, width: number): number {
  const a = mirrorImagePoint(cam, p.clone().add(new THREE.Vector3(-width / 2, 0, 0)));
  const b = mirrorImagePoint(cam, p.clone().add(new THREE.Vector3(width / 2, 0, 0)));
  if (!a || !b) return 0;
  return Math.abs(a.x - b.x);
}
