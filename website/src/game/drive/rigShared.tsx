// Phần dùng chung của hai buồng lái góc nhìn thứ nhất (xe máy – MotorbikeRig, container – TruckRig):
// dựng khối gộp màu theo đỉnh, mặt đồng hồ, ánh sáng theo lớp gương, tiến mô phỏng, vẽ gương thay phiên,
// đo hiệu năng, trạng thái HUD.

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PlayerState } from "../traffic/player";
import type { TrafficSim } from "../traffic/sim";
import type { Vehicle } from "../traffic/vehicle";
import type { DriveInput } from "./input";
import { LAYER_MIRROR, LAYER_MIRROR_LIGHT } from "./layers";

export type V3 = [number, number, number];

// ---- Khối dựng sẵn (màu theo đỉnh, bỏ uv để gộp được) ---------------------------------------------------

export function colored(g: THREE.BufferGeometry, c: string): THREE.BufferGeometry {
  const col = new THREE.Color(c);
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([col.r, col.g, col.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  // mergeGeometries cần cùng bộ thuộc tính: bỏ uv (không dùng texture)
  g.deleteAttribute("uv");
  return g;
}

export function box(p: V3, s: V3, c: string, rx = 0): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
  if (rx) g.rotateX(rx);
  g.translate(...p);
  return colored(g, c);
}

/** Hộp xoay theo quaternion q quanh tâm của nó. */
export function boxQ(p: THREE.Vector3, s: V3, q: THREE.Quaternion, c: string): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
  g.applyQuaternion(q);
  g.translate(p.x, p.y, p.z);
  return colored(g, c);
}

/** Khối bầu dục. */
export function blob(p: V3, s: V3, c: string): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 12, 8);
  g.scale(...s);
  g.translate(...p);
  return colored(g, c);
}

/** Thanh tròn nằm ngang theo trục X. */
export function barX(p: V3, r: number, len: number, c: string): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r, r, len, 12);
  g.rotateZ(Math.PI / 2);
  g.translate(...p);
  return colored(g, c);
}

/** Thanh tròn nối hai điểm. */
export function rod(a: V3, b: V3, r: number, c: string): THREE.BufferGeometry {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const g = new THREE.CylinderGeometry(r, r, d.length(), 8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return colored(g, c);
}

export function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts);
  for (const g of parts) g.dispose();
  return merged;
}

// ---- Đồng hồ tốc độ, đèn báo xi nhan -------------------------------------------------------------------

/** Góc kim đồng hồ (rad, 0 = thẳng lên, theo chiều kim đồng hồ) cho tốc độ km/h trên mặt 0–60. */
export function needleAngleOf(kmh: number): number {
  const t = Math.min(Math.max(kmh / 60, 0), 1.03);
  return -2.2 + 4.4 * t;
}

/** Mặt đồng hồ tốc độ 0–60 km/h vẽ một lần bằng canvas. */
export function dialTexture(): THREE.CanvasTexture {
  const S = 256;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const c = S / 2;
    ctx.fillStyle = "#101726";
    ctx.beginPath();
    ctx.arc(c, c, c, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFC20E";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(c, c, c - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#F5F5F0";
    ctx.strokeStyle = "#F5F5F0";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 30px "Be Vietnam Pro", system-ui, sans-serif`;
    for (let k = 0; k <= 12; k++) {
      const a = needleAngleOf(k * 5);
      const major = k % 2 === 0;
      const r0 = c - 14;
      const r1 = r0 - (major ? 22 : 12);
      ctx.lineWidth = major ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0);
      ctx.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1);
      ctx.stroke();
      if (major) ctx.fillText(String(k * 5), c + Math.sin(a) * (r1 - 22), c - Math.cos(a) * (r1 - 22));
    }
    ctx.font = `600 22px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.fillText("km/h", c, c + 62);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Mũi tên đèn báo xi nhan (nằm trong mặt phẳng XY), nửa bề rộng w. */
export function arrowShape(dir: 1 | -1, w = 0.012): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(dir * w, 0);
  s.lineTo(-dir * w * 0.2, w * 0.8);
  s.lineTo(-dir * w * 0.2, w * 0.3);
  s.lineTo(-dir * w, w * 0.3);
  s.lineTo(-dir * w, -w * 0.3);
  s.lineTo(-dir * w * 0.2, -w * 0.3);
  s.lineTo(-dir * w * 0.2, -w * 0.8);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

export const BLINK_ON = "#3DFF6E";
export const BLINK_OFF = "#16351E";

/** Đèn báo xi nhan đang sáng không (nhịp ≈ 1,25 Hz; giảm chuyển động → sáng liên tục). */
export function blinkOn(t: number, reducedMotion: boolean): boolean {
  return reducedMotion || Math.floor(t / 0.4) % 2 === 0;
}

// ---- HUD ---------------------------------------------------------------------------------------------------

export interface HudState {
  kmh: number;
  signal: "none" | "left" | "right";
  /** Đèn tín hiệu phía trước khi đang ở làn vào nút giao (null nếu không). */
  light: { color: "red" | "yellow" | "green"; remaining: number; dist: number } | null;
  /** Hướng sẽ đi ở nút giao phía trước. */
  intent: "straight" | "left" | "right";
}

export function hudOf(sim: TrafficSim, v: Vehicle): HudState {
  let light: HudState["light"] = null;
  const conn = v.nextLane;
  if (conn?.junction) {
    const jn = sim.junctions.find((j) => j.g.id === conn.junction);
    const dist = v.lane.length - v.s;
    if (jn && dist < 90) {
      const st = jn.light(v.lane);
      light = { color: st.color, remaining: st.remaining, dist };
    }
  }
  return { kmh: v.v * 3.6, signal: v.signal, light, intent: v.intent };
}

// ---- Vòng lặp mỗi khung hình ---------------------------------------------------------------------------

/**
 * Tiến mô phỏng ở useFrame ưu tiên −1 (chạy TRƯỚC mọi useFrame khác): TrafficView / SignalsView đọc trạng
 * thái mới cùng khung hình với camera người lái → xe xung quanh không trễ một khung (rung) so với người lái.
 */
export function useSimAdvance(sim: TrafficSim, drive: () => void, paused: boolean): void {
  useFrame((_, dt) => {
    if (paused) return;
    drive();
    sim.advance(Math.min(dt, 0.1));
  }, -1);
}

/** Lệnh điều khiển từ bàn phím / nút cảm ứng → mô phỏng (một lần mỗi khung hình). */
export function inputDriver(input: DriveInput, player: PlayerState): () => void {
  return () => input.apply(player.cmd);
}

export interface PerfMeter {
  /** Gọi đầu mỗi khung hình (trong useFrame), trước khi vẽ gương. */
  tick: () => void;
}

/**
 * Đo FPS (mỗi giây báo một lần) và – nếu countCalls – tổng draw call của cả khung hình trước (gương + cảnh
 * chính). FPS luôn được đo để tự hạ bậc chất lượng khi máy chậm.
 */
export function usePerfMeter(onPerf: ((fps: number, calls: number) => void) | undefined, countCalls: boolean): PerfMeter {
  const { gl } = useThree();
  const st = useRef({ t0: 0, frames: 0, calls: 0 });
  useEffect(() => {
    if (!countCalls) gl.info.autoReset = true;
  }, [countCalls, gl]);
  return useMemo(
    () => ({
      tick: () => {
        if (!onPerf) return;
        const p = st.current;
        const now = performance.now();
        p.frames++;
        if (p.t0 === 0) p.t0 = now;
        if (now - p.t0 >= 1000) {
          onPerf((p.frames * 1000) / (now - p.t0), countCalls ? p.calls : 0);
          p.t0 = now;
          p.frames = 0;
        }
        if (countCalls) {
          p.calls = gl.info.render.calls;
          gl.info.autoReset = false;
          gl.info.reset();
        }
      },
    }),
    [onPerf, countCalls, gl],
  );
}

const tmpQ = new THREE.Quaternion();

export interface MirrorView {
  cam: THREE.PerspectiveCamera;
  fbo: THREE.WebGLRenderTarget;
  /** Tâm gương và hướng camera gương trong khung xe. */
  center: readonly [number, number, number];
  camQuat: THREE.Quaternion;
}

/**
 * Vẽ lại `perFrame` gương (thay phiên vòng tròn qua các khung hình) theo tư thế hiện tại của nhóm xe.
 * Trả về chỉ số gương bắt đầu cho khung hình sau.
 */
export function renderMirrors(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  group: THREE.Object3D,
  mirrors: MirrorView[],
  perFrame: number,
  start: number,
): number {
  if (mirrors.length === 0) return 0; // xe đạp: không có gương
  const n = Math.min(Math.max(perFrame, 1), mirrors.length);
  const prev = gl.getRenderTarget();
  for (let i = 0; i < n; i++) {
    const m = mirrors[(start + i) % mirrors.length];
    m.cam.position.set(m.center[0], m.center[1], m.center[2]).applyMatrix4(group.matrixWorld);
    m.cam.quaternion.copy(group.getWorldQuaternion(tmpQ)).multiply(m.camQuat);
    m.cam.updateMatrixWorld(true);
    gl.setRenderTarget(m.fbo);
    gl.render(scene, m.cam);
  }
  gl.setRenderTarget(prev);
  return (start + n) % mirrors.length;
}

// ---- Ánh sáng theo lớp ----------------------------------------------------------------------------------

const SUN_OFFSET = new THREE.Vector3(30, 55, 20);

/**
 * Ánh sáng chung: trời (cả camera chính lẫn gương), mặt trời của camera chính (đổ bóng ở bậc cao, bám theo xe
 * để bóng quanh người chơi luôn nét) và mặt trời riêng cho camera gương (không đổ bóng).
 * Trả về hàm gọi mỗi khung hình để dời mặt trời theo vị trí xe (x, y theo toạ độ mô phỏng).
 */
export function useDriveLights(shadows: boolean) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const follow = (x: number, y: number) => {
    if (!sun.current) return;
    target.position.set(x, 0, -y);
    sun.current.position.copy(target.position).add(SUN_OFFSET);
    target.updateMatrixWorld();
  };
  const lights = (
    <>
      <hemisphereLight
        args={["#FFF8E6", "#A9B79A", 1.15]}
        ref={(l) => {
          l?.layers.enable(LAYER_MIRROR);
        }}
      />
      <primitive object={target} />
      <directionalLight
        ref={sun}
        target={target}
        intensity={1.8}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={150}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[30, 55, 20]}
        intensity={1.8}
        ref={(l) => {
          l?.layers.set(LAYER_MIRROR_LIGHT);
        }}
      />
    </>
  );
  return { lights, follow };
}
