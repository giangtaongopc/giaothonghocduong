// Biển báo 3D trên cột: mặt biển vẽ bằng canvas (không tải ảnh ngoài), mặt sau màu tôn xám đúng hình biển. Vẽ bằng
// InstancedMesh – mỗi loại biển 2 draw call (mặt trước, mặt sau) + 1 cho mọi cột, dù có bao nhiêu biển.
// Hình vẽ đơn giản hoá để minh hoạ – không thay thế hình mẫu trong quy chuẩn.
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { RoadSignKind, RoadSignSpot } from "../logic/roadSigns";

const RED = "#D7262B";
const YELLOW = "#FFD200";
const BLUE = "#0058A9";
const BLACK = "#111";
const WHITE = "#FFFFFF";
const PX = 256;
/** Cạnh mặt biển (m) */
const SIZE = 0.9;
const POLE_H = 2.95;

type Shape = "circle" | "triangle" | "square";
const SHAPE: Record<RoadSignKind, Shape> = {
  "vong-xuyen": "circle",
  "canh-bao-vong-xuyen": "triangle",
  "nguoi-di-bo": "triangle",
  "cho-qua-duong": "square",
  "tre-em": "triangle",
  "den-tin-hieu": "triangle",
  "duong-sat": "triangle",
  "cam-xe-dap": "circle",
};

function outline(ctx: CanvasRenderingContext2D, shape: Shape, inset = 0) {
  const s = PX;
  ctx.beginPath();
  if (shape === "circle") ctx.arc(s / 2, s / 2, s / 2 - 4 - inset, 0, Math.PI * 2);
  else if (shape === "square") ctx.rect(8 + inset, 8 + inset, s - 16 - inset * 2, s - 16 - inset * 2);
  else {
    ctx.moveTo(s / 2, 14 + inset * 1.8);
    ctx.lineTo(s - 8 - inset * 1.6, s - 26 - inset);
    ctx.lineTo(8 + inset * 1.6, s - 26 - inset);
    ctx.closePath();
  }
}

/** Người đi bộ (đơn giản), gốc ở hông, cao ~ 70·k px. */
function walker(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, color = BLACK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(2, -40, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1, -30);
  ctx.lineTo(-2, 0);
  ctx.moveTo(-2, 0);
  ctx.lineTo(-12, 24);
  ctx.moveTo(-2, 0);
  ctx.lineTo(10, 24);
  ctx.moveTo(0, -24);
  ctx.lineTo(-12, -10);
  ctx.moveTo(0, -24);
  ctx.lineTo(12, -12);
  ctx.stroke();
  ctx.restore();
}

/** Xe đạp nhìn ngang (đơn giản), tâm (x, y), cao ~ 60·k px. */
function bicycle(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.strokeStyle = BLACK;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  for (const cx of [-30, 30]) {
    ctx.beginPath();
    ctx.arc(cx, 12, 17, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-30, 12);
  ctx.lineTo(-6, -14);
  ctx.lineTo(18, -14);
  ctx.lineTo(30, 12);
  ctx.moveTo(-6, -14);
  ctx.lineTo(4, 12);
  ctx.lineTo(18, -14);
  ctx.moveTo(-10, -24);
  ctx.lineTo(2, -24);
  ctx.moveTo(18, -14);
  ctx.lineTo(14, -28);
  ctx.lineTo(24, -28);
  ctx.stroke();
  ctx.restore();
}

/** 3 mũi tên chạy vòng ngược chiều kim đồng hồ quanh tâm. */
function roundArrows(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, w: number) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = "butt";
  for (let i = 0; i < 3; i++) {
    const a0 = (i * 2 * Math.PI) / 3 + 0.35;
    const a1 = a0 - 1.45; // canvas: góc giảm = ngược chiều kim đồng hồ trên màn hình
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1, true);
    ctx.stroke();
    // đầu mũi tên tại a1, chỉ theo hướng đi (ngược chiều kim đồng hồ)
    const px = cx + Math.cos(a1) * r;
    const py = cy + Math.sin(a1) * r;
    const tx = Math.sin(a1);
    const ty = -Math.cos(a1);
    const nx = Math.cos(a1);
    const ny = Math.sin(a1);
    const L = w * 1.6;
    ctx.beginPath();
    ctx.moveTo(px + tx * L, py + ty * L);
    ctx.lineTo(px + nx * L * 0.9, py + ny * L * 0.9);
    ctx.lineTo(px - nx * L * 0.9, py - ny * L * 0.9);
    ctx.closePath();
    ctx.fill();
  }
}

function drawFace(kind: RoadSignKind): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = PX;
  c.height = PX;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const shape = SHAPE[kind];
  const s = PX;
  if (shape === "triangle") {
    // viền đỏ, nền vàng
    outline(ctx, "triangle");
    ctx.fillStyle = RED;
    ctx.fill();
    outline(ctx, "triangle", 20);
    ctx.fillStyle = YELLOW;
    ctx.fill();
    const cy = s * 0.6;
    if (kind === "canh-bao-vong-xuyen") roundArrows(ctx, s / 2, cy, 34, BLACK, 11);
    else if (kind === "nguoi-di-bo") {
      ctx.fillStyle = BLACK;
      for (let i = 0; i < 5; i++) ctx.fillRect(s / 2 - 54 + i * 23, cy + 34, 13, 10);
      walker(ctx, s / 2, cy + 4, 0.95);
    } else if (kind === "tre-em") {
      walker(ctx, s / 2 - 22, cy + 10, 0.85);
      walker(ctx, s / 2 + 22, cy + 18, 0.68);
    } else if (kind === "duong-sat") {
      // hàng rào chắn (vạch đỏ trắng) – đường sắt có rào chắn
      ctx.fillStyle = BLACK;
      ctx.fillRect(s / 2 - 62, cy - 20, 124, 44);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i % 2 ? WHITE : RED;
        ctx.fillRect(s / 2 - 56 + i * 28, cy - 14, 28, 14);
        ctx.fillStyle = i % 2 ? RED : WHITE;
        ctx.fillRect(s / 2 - 56 + i * 28, cy + 4, 28, 14);
      }
      ctx.fillStyle = BLACK;
      ctx.fillRect(s / 2 - 56, cy + 24, 8, 24);
      ctx.fillRect(s / 2 + 48, cy + 24, 8, 24);
    } else if (kind === "den-tin-hieu") {
      ctx.fillStyle = BLACK;
      ctx.fillRect(s / 2 - 20, cy - 52, 40, 100);
      for (const [i, col] of [RED, YELLOW, "#2BA84A"].entries()) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(s / 2, cy - 34 + i * 32, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (kind === "cam-xe-dap") {
    // biển cấm: nền trắng viền đỏ, hình xe đạp
    outline(ctx, "circle");
    ctx.fillStyle = RED;
    ctx.fill();
    outline(ctx, "circle", 26);
    ctx.fillStyle = WHITE;
    ctx.fill();
    bicycle(ctx, s / 2, s / 2, 1.2);
  } else if (shape === "circle") {
    outline(ctx, "circle");
    ctx.fillStyle = WHITE;
    ctx.fill();
    outline(ctx, "circle", 6);
    ctx.fillStyle = BLUE;
    ctx.fill();
    roundArrows(ctx, s / 2, s / 2, 66, WHITE, 20);
  } else {
    outline(ctx, "square");
    ctx.fillStyle = WHITE;
    ctx.fill();
    outline(ctx, "square", 6);
    ctx.fillStyle = BLUE;
    ctx.fill();
    // tam giác trắng, người đi bộ trên vạch kẻ
    ctx.beginPath();
    ctx.moveTo(s / 2, 36);
    ctx.lineTo(s - 34, s - 44);
    ctx.lineTo(34, s - 44);
    ctx.closePath();
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.fillStyle = BLACK;
    for (let i = 0; i < 5; i++) ctx.fillRect(s / 2 - 62 + i * 26, s - 70, 15, 12);
    walker(ctx, s / 2, s * 0.6, 0.95);
  }
  return c;
}

/** Hình biển trắng trên nền đen – làm alphaMap cho mặt sau (tôn xám đúng hình biển). */
function drawSilhouette(shape: Shape): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = PX;
  c.height = PX;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, PX, PX);
  outline(ctx, shape);
  ctx.fillStyle = "#FFF";
  ctx.fill();
  return c;
}

const toTex = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** Vật liệu dùng chung cho mọi cảnh (tạo một lần, không huỷ – vài texture 256 px). */
const cache = new Map<string, THREE.Material>();
function faceMat(kind: RoadSignKind): THREE.Material {
  let m = cache.get(kind);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ map: toTex(drawFace(kind)), alphaTest: 0.5, color: "#ECECEC" });
    cache.set(kind, m);
  }
  return m;
}
function backMat(shape: Shape): THREE.Material {
  const key = `back:${shape}`;
  let m = cache.get(key);
  if (!m) {
    const alpha = new THREE.CanvasTexture(drawSilhouette(shape));
    m = new THREE.MeshLambertMaterial({ color: "#8A919E", alphaMap: alpha, alphaTest: 0.5 });
    cache.set(key, m);
  }
  return m;
}

const PLANE = new THREE.PlaneGeometry(SIZE, SIZE);
const POLE = new THREE.CylinderGeometry(0.045, 0.045, POLE_H, 8);
const POLE_MAT = new THREE.MeshLambertMaterial({ color: "#7B8494" });

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const one = new THREE.Vector3(1, 1, 1);

/** Mặt trước (front = true) hoặc mặt sau của các biển cùng loại. */
function Plates({ items, mat, front }: { items: RoadSignSpot[]; mat: THREE.Material; front: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((s, i) => {
      // pháp tuyến mặt biển (bản đồ) = (cos face, sin face) → three (cos, 0, −sin); mặt phẳng gốc nhìn về +Z
      const nx = Math.cos(s.face);
      const nz = -Math.sin(s.face);
      const off = s.pole === false ? (front ? 0.2 : 0.18) : front ? 0.07 : 0.05;
      e.set(0, s.face + Math.PI / 2 + (front ? 0 : Math.PI), 0);
      q.setFromEuler(e);
      m4.compose(v.set(s.x + nx * off, s.h ?? 2.4, -s.y + nz * off), q, one);
      mesh.setMatrixAt(i, m4);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items, front]);
  return <instancedMesh ref={ref} args={[PLANE, mat, items.length]} />;
}

export function RoadSigns({ spots }: { spots: RoadSignSpot[] }) {
  const groups = useMemo(() => {
    const g = new Map<RoadSignKind, RoadSignSpot[]>();
    for (const s of spots) g.set(s.kind, [...(g.get(s.kind) ?? []), s]);
    return [...g.entries()];
  }, [spots]);
  const poles = useMemo(() => spots.filter((s) => s.pole !== false), [spots]);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = poleRef.current;
    if (!mesh) return;
    q.identity();
    poles.forEach((s, i) => {
      m4.compose(v.set(s.x, POLE_H / 2, -s.y), q, one);
      mesh.setMatrixAt(i, m4);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [poles]);
  if (spots.length === 0) return null;
  return (
    <group>
      {poles.length > 0 && <instancedMesh ref={poleRef} args={[POLE, POLE_MAT, poles.length]} />}
      {groups.map(([kind, items]) => (
        <group key={kind}>
          <Plates items={items} mat={faceMat(kind)} front />
          <Plates items={items} mat={backMat(SHAPE[kind])} front={false} />
        </group>
      ))}
    </group>
  );
}
