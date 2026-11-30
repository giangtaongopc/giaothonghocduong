// Bóng mờ giả dưới gầm xe / chân người (thay cho đổ bóng thật – rẻ cho máy yếu, có cả trên điện thoại): một tấm phẳng
// sát mặt đường, ảnh tròn đen mờ dần ra mép, vẽ hàng loạt (InstancedMesh – 1 lệnh vẽ cho cả dòng xe / đám đông).

import * as THREE from "three";

let tex: THREE.CanvasTexture | null = null;
function blobTexture(): THREE.CanvasTexture {
  if (tex) return tex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 4, 32, 32, 32);
  g.addColorStop(0, "rgba(0,0,0,0.85)");
  g.addColorStop(0.55, "rgba(0,0,0,0.45)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  tex = new THREE.CanvasTexture(c);
  return tex;
}

/** Tạo khối bóng mờ cho tối đa capacity vật; đặt từng bóng bằng setBlob, rồi gán count + needsUpdate mỗi khung. */
export function makeBlobMesh(capacity: number, opacity = 0.5): THREE.InstancedMesh {
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: blobTexture(),
    color: "#000000",
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });
  const m = new THREE.InstancedMesh(geo, mat, capacity);
  m.count = 0;
  m.frustumCulled = false;
  m.renderOrder = 1;
  return m;
}

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const up = new THREE.Vector3(0, 1, 0);
const pos = new THREE.Vector3();
const scl = new THREE.Vector3();

/** Bóng thứ i: tâm (x, y bản đồ – y Bắc), quay rotY (rad, quanh trục đứng), rộng × dài (m), cao y0 (m). */
export function setBlob(mesh: THREE.InstancedMesh, i: number, x: number, y: number, rotY: number, width: number, length: number, y0 = 0.035): void {
  q.setFromAxisAngle(up, rotY);
  m4.compose(pos.set(x, y0, -y), q, scl.set(width, 1, length));
  mesh.setMatrixAt(i, m4);
}
