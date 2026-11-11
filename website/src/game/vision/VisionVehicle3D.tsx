// Vẽ mô hình 3D một xe từ visionModel (model3d.ts) – GĐ4. Component CHỈ vẽ lại danh sách phần: mọi vị trí / kích thước /
// pháp tuyến gương đến từ cảnh dò tia, không thêm số hình học nào ở đây (chỉ màu sắc, vật liệu).
// Tuỳ chọn: lớp bản đồ vùng mù trên mặt đường (trạng thái từng ô của trace.ts → classify).

import { useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import type { GridSpec } from "./trace";
import { STATE } from "./trace";
import type { BoxPart, MirrorPart, PartRole, VisionModel, WheelPart } from "./model3d";

/** Màu từng loại phần (chỉ để nhìn). Kính trong suốt nhẹ để thấy ghế / tầm mắt bên trong. */
const ROLE_STYLE: Record<PartRole, { color: string; opacity?: number; metal?: number; rough?: number }> = {
  cabin: { color: "#F2B705", rough: 0.55 },
  kinh: { color: "#9FD3F5", opacity: 0.28, rough: 0.05 },
  "cot-a": { color: "#3A3F47", rough: 0.6 },
  "tap-lo": { color: "#2B2F36", rough: 0.8 },
  "than-xe": { color: "#E9EDF2", rough: 0.6 },
  "ro-mooc": { color: "#2D6CDF", rough: 0.6 },
  "khung-gam": { color: "#30343B", rough: 0.7 },
  "banh-xe": { color: "#1C1E22", rough: 0.9 },
  can: { color: "#4A4F57", rough: 0.5 },
  "tay-guong": { color: "#1F2328", rough: 0.5 },
  camera: { color: "#7B3FE4", rough: 0.4 },
};

/** Màu gương theo nhóm (dễ phân biệt gương chính / cầu lồi / sát thân / trước đầu xe khi xem từ ngoài). */
const MIRROR_COLOR: Record<MirrorPart["cls"], string> = { main: "#CFE8FF", wide: "#B9F0D6", close: "#FFE1A8", front: "#FFC9D6" };

/** Màu sơn riêng từng xe (cabin, thân sau) – chỉ để nhìn, giúp học sinh nhận ra loại xe. */
const PAINT: Record<string, { cabin: string; body: string }> = {
  container: { cabin: "#F2B705", body: "#B8C0CC" }, // không dùng xanh dương – trùng màu "thấy qua gương" của bản đồ
  "xe-tai": { cabin: "#F2B705", body: "#8A939E" },
  "xe-tron-be-tong": { cabin: "#F28C28", body: "#C9CED6" },
  "xe-bon-xang-dau": { cabin: "#D7263D", body: "#D9DEE5" },
  "xe-buyt": { cabin: "#1E9E6A", body: "#1E9E6A" },
  "xe-giuong-nam": { cabin: "#F4F6F9", body: "#F4F6F9" },
};

function Material({ role, paint }: { role: PartRole; paint?: { cabin: string; body: string } }) {
  const s = ROLE_STYLE[role];
  const color = paint && role === "cabin" ? paint.cabin : paint && (role === "than-xe" || role === "ro-mooc") ? paint.body : s.color;
  return (
    <meshStandardMaterial
      color={color}
      roughness={s.rough ?? 0.6}
      metalness={s.metal ?? 0.05}
      transparent={s.opacity !== undefined}
      opacity={s.opacity ?? 1}
      depthWrite={s.opacity === undefined}
    />
  );
}

/** Phần có thể xoay quanh trục đứng qua pivot (rơ moóc gập). */
function Yawed({ yaw, pivot, center, children }: { yaw?: number; pivot?: [number, number]; center: [number, number, number]; children: ReactNode }) {
  if (!yaw || !pivot) return <group position={center}>{children}</group>;
  return (
    <group position={[pivot[0], 0, pivot[1]]} rotation={[0, yaw, 0]}>
      <group position={[center[0] - pivot[0], center[1], center[2] - pivot[1]]}>{children}</group>
    </group>
  );
}

function BoxMesh({ p, paint }: { p: BoxPart; paint?: { cabin: string; body: string } }) {
  return (
    <Yawed yaw={p.yaw} pivot={p.pivot} center={p.center}>
      <mesh castShadow={p.role !== "kinh"} receiveShadow>
        <boxGeometry args={p.size} />
        <Material role={p.role} paint={paint} />
      </mesh>
    </Yawed>
  );
}

function WheelMesh({ p }: { p: WheelPart }) {
  return (
    <Yawed yaw={p.yaw} pivot={p.pivot} center={p.center}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[p.radius, p.radius, p.width, 20]} />
        <Material role="banh-xe" />
      </mesh>
    </Yawed>
  );
}

function mirrorGeometry(p: MirrorPart, offset = 0) {
  const n = p.n;
  const pos = new Float32Array((n + 1) * (n + 1) * 3);
  const nor = new Float32Array(pos.length);
  p.positions.forEach((q, k) => {
    const nn = p.normals[k];
    pos.set([q[0] - nn[0] * offset, q[1] - nn[1] * offset, q[2] - nn[2] * offset], k * 3);
    nor.set(offset ? [-nn[0], -nn[1], -nn[2]] : nn, k * 3);
  });
  const idx: number[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      const b = a + 1;
      const c = a + n + 1;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

function MirrorMesh({ p }: { p: MirrorPart }) {
  const face = useMemo(() => mirrorGeometry(p), [p]);
  // vỏ gương: cùng lưới lùi 2 cm sau mặt gương (chỉ để nhìn)
  const back = useMemo(() => mirrorGeometry(p, 0.02), [p]);
  useEffect(
    () => () => {
      face.dispose();
      back.dispose();
    },
    [face, back],
  );
  return (
    <group>
      <mesh geometry={face}>
        <meshStandardMaterial
          color={MIRROR_COLOR[p.cls]}
          metalness={0.25}
          roughness={0.2}
          emissive={MIRROR_COLOR[p.cls]}
          emissiveIntensity={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={back}>
        <meshStandardMaterial color="#15171A" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Màu ô bản đồ: đỏ = vùng mù, xanh dương = chỉ thấy qua gương, tím = chỉ qua camera, (không tô) = nhìn trực tiếp. */
const STATE_RGBA: Record<number, [number, number, number, number]> = {
  [STATE.BLIND]: [220, 38, 38, 190],
  [STATE.MIRROR]: [37, 99, 235, 110],
  [STATE.CAMERA]: [124, 58, 237, 110],
  [STATE.DIRECT]: [0, 0, 0, 0],
  [STATE.BODY]: [0, 0, 0, 0],
};

function BlindOverlay({ grid, states }: { grid: GridSpec; states: Uint8Array }) {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = grid.nu;
    cv.height = grid.nv;
    const ctx = cv.getContext("2d")!;
    const img = ctx.createImageData(grid.nu, grid.nv);
    // hàng 0 của ảnh = phía trước nhất (v lớn nhất) – mặt phẳng nằm ngang: trục +y của ảnh hướng về phía trước xe
    for (let j = 0; j < grid.nv; j++)
      for (let i = 0; i < grid.nu; i++) img.data.set(STATE_RGBA[states[j * grid.nu + i]] ?? [0, 0, 0, 0], ((grid.nv - 1 - j) * grid.nu + i) * 4);
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.magFilter = THREE.NearestFilter;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [grid, states]);
  useEffect(() => () => tex.dispose(), [tex]);
  const w = grid.nu * grid.cell;
  const h = grid.nv * grid.cell;
  // khung three: x = u, z = −v
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[grid.u0 + w / 2, 0.012, -(grid.v0 + h / 2)]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

export interface VisionVehicle3DProps {
  model: VisionModel;
  /** chấm đánh dấu tâm vùng mắt tài xế */
  showEye?: boolean;
  /** bản đồ vùng mù trên mặt đường (lưới + trạng thái từ classify) */
  overlay?: { grid: GridSpec; states: Uint8Array };
}

/** Một xe 3D (khung xe: cản trước ở gốc, xe hướng về −z). Đặt trong <Canvas> có ánh sáng. */
export function VisionVehicle3D({ model, showEye, overlay }: VisionVehicle3DProps) {
  return (
    <group>
      {model.parts.map((p) =>
        p.kind === "box" ? (
          <BoxMesh key={p.name} p={p} paint={PAINT[model.id]} />
        ) : p.kind === "wheel" ? (
          <WheelMesh key={p.name} p={p} />
        ) : (
          <MirrorMesh key={p.id} p={p} />
        ),
      )}
      {showEye && (
        <mesh position={model.eye}>
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshBasicMaterial color="#16A34A" />
        </mesh>
      )}
      {overlay && <BlindOverlay grid={overlay.grid} states={overlay.states} />}
    </group>
  );
}
