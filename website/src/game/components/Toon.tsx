// PHONG CÁCH HOẠT HÌNH dùng chung cho cảnh chơi 3D: trời chuyển màu, ánh sáng ấm, viền xanh than quanh xe và người
// (kỹ thuật vỏ lật mặt – vẽ lại hình phình ra, chỉ mặt sau, màu tối), bóng tròn mờ dưới xe (thay bóng đổ thật – rẻ, hiện
// ở mọi mức chất lượng). Không hậu kỳ, không thêm thư viện.

import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { LIGHT, TOON } from "../theme";

/** Đang ở chế độ quay video dọc (?quay=1). */
export function isQuay(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const v = new URLSearchParams(window.location.search).get("quay");
    return v === "1" || v === "true";
  } catch {
    return false;
  }
}

// ---------- trời + ánh sáng ----------

let skyTex: THREE.CanvasTexture | null = null;
function skyTexture(): THREE.CanvasTexture {
  if (skyTex) return skyTex;
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, TOON.skyTop);
    g.addColorStop(0.75, TOON.skyHorizon);
    g.addColorStop(1, TOON.skyHorizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 4, 256);
  }
  skyTex = new THREE.CanvasTexture(c);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  return skyTex;
}

/** Nền trời chuyển màu nhẹ (ảnh nền phẳng theo màn hình) + sương mù cùng màu chân trời. */
export function ToonSky({ fog = [80, 200] as [number, number], tint }: { fog?: [number, number] | false; tint?: string }) {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const prevBg = scene.background;
    const prevFog = scene.fog;
    scene.background = tint ? new THREE.Color(tint) : skyTexture();
    scene.fog = fog ? new THREE.Fog(tint ?? TOON.skyHorizon, fog[0], fog[1]) : null;
    return () => {
      scene.background = prevBg;
      scene.fog = prevFog;
    };
  }, [scene, tint, fog && fog[0], fog && fog[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Một đèn bán cầu ấm + một đèn mặt trời. */
export function ToonLights({ sun = [30, 60, 20] as [number, number, number], intensity = 1 }: { sun?: [number, number, number]; intensity?: number }) {
  return (
    <>
      <hemisphereLight args={[LIGHT.hemiSky, LIGHT.hemiGround, LIGHT.hemiIntensity * intensity]} />
      <directionalLight position={sun} color={LIGHT.sun} intensity={LIGHT.sunIntensity * intensity} />
    </>
  );
}

// ---------- viền vỏ lật mặt ----------

const INK_MAT = new THREE.MeshBasicMaterial({ color: TOON.ink, side: THREE.BackSide });
/** Vật liệu viền dùng chung (mặt sau, màu xanh than). */
export function inkMaterial(): THREE.MeshBasicMaterial {
  return INK_MAT;
}

const BOX = new THREE.Box3();
const SIZE = new THREE.Vector3();
const CENTER = new THREE.Vector3();

/**
 * Gắn vỏ viền cho mọi khối trong nhóm: mỗi khối có thêm một bản sao cùng hình, phình ra `thickness` mét mỗi phía, chỉ
 * vẽ mặt sau màu tối → thành đường viền. Bỏ qua khối trong suốt, khối phẳng (biển, mặt đất), InstancedMesh và khối đánh
 * dấu userData.noInk.
 */
export function InkOutline({ children, thickness = 0.035, deps = [] }: { children: ReactNode; thickness?: number; deps?: unknown[] }) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const added: THREE.Mesh[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh || m.userData.ink || m.userData.noInk) return;
      if (m.children.some((c) => c.userData.ink)) return;
      const mat = m.material as THREE.Material | THREE.Material[];
      const first = Array.isArray(mat) ? mat[0] : mat;
      if (!first || first.transparent || (first as THREE.MeshBasicMaterial).depthTest === false) return;
      const g = m.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      BOX.copy(g.boundingBox ?? BOX.makeEmpty());
      if (BOX.isEmpty()) return;
      BOX.getSize(SIZE);
      BOX.getCenter(CENTER);
      if (Math.min(SIZE.x, SIZE.y, SIZE.z) < 0.01) return; // mặt phẳng: không viền
      // bù tỉ lệ của chính khối để viền dày đều theo mét
      const ws = new THREE.Vector3();
      m.getWorldScale(ws);
      const t = thickness / Math.max(1e-3, (Math.abs(ws.x) + Math.abs(ws.y) + Math.abs(ws.z)) / 3);
      const hull = new THREE.Mesh(g, INK_MAT);
      hull.userData.ink = true;
      hull.scale.set((SIZE.x + 2 * t) / SIZE.x, (SIZE.y + 2 * t) / SIZE.y, (SIZE.z + 2 * t) / SIZE.z);
      hull.position.set(CENTER.x * (1 - hull.scale.x), CENTER.y * (1 - hull.scale.y), CENTER.z * (1 - hull.scale.z));
      hull.layers.mask = m.layers.mask;
      hull.renderOrder = m.renderOrder;
      hull.raycast = () => {};
      m.add(hull);
      added.push(hull);
    });
    return () => {
      for (const h of added) h.removeFromParent();
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return <group ref={ref}>{children}</group>;
}

// ---------- bóng tròn mờ ----------

let blobTex: THREE.CanvasTexture | null = null;
function blobTexture(): THREE.CanvasTexture {
  if (blobTex) return blobTex;
  const s = 128;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.55, "rgba(0,0,0,0.32)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  }
  blobTex = new THREE.CanvasTexture(c);
  return blobTex;
}

let blobMat: THREE.MeshBasicMaterial | null = null;
/** Vật liệu bóng tròn dùng chung. */
export function blobMaterial(): THREE.MeshBasicMaterial {
  if (!blobMat) {
    blobMat = new THREE.MeshBasicMaterial({ map: blobTexture(), color: "#1A1F33", transparent: true, depthWrite: false, fog: false });
    blobMat.polygonOffset = true;
    blobMat.polygonOffsetFactor = -2;
    blobMat.polygonOffsetUnits = -2;
  }
  return blobMat;
}

let blobGeo: THREE.PlaneGeometry | null = null;
/** Mặt phẳng 1×1 nằm ngang (trục X ngang xe, Z dọc xe). */
export function blobGeometry(): THREE.PlaneGeometry {
  if (!blobGeo) {
    blobGeo = new THREE.PlaneGeometry(1, 1);
    blobGeo.rotateX(-Math.PI / 2);
  }
  return blobGeo;
}

/** Cao độ đặt bóng – nhỉnh hơn mặt đường và vạch kẻ. */
export const BLOB_Y = 0.045;

/** Bóng tròn mờ dưới một xe (toạ độ cục bộ của xe: rộng `w` theo X, dài `l` theo Z, tâm tại `z`). */
export function BlobShadow({ w, l, z = 0, x = 0 }: { w: number; l: number; z?: number; x?: number }) {
  const geo = useMemo(blobGeometry, []);
  const mat = useMemo(blobMaterial, []);
  return <mesh geometry={geo} material={mat} position={[x, BLOB_Y, z]} scale={[w * 1.35, 1, l * 1.2]} renderOrder={1} userData={{ noInk: true }} />;
}
