// Vai xe máy – góc nhìn thứ nhất (đặc tả mục 3, 5).
//
// Mỗi khung hình:
//  1. (useFrame ưu tiên −1, chạy trước mọi useFrame khác) chép lệnh điều khiển → mô phỏng, tiến mô phỏng
//     theo bước cố định – TrafficView / SignalsView đọc trạng thái MỚI, cùng khung hình với camera, nên xe
//     xung quanh không bị trễ một khung (rung) so với người lái;
//  2. đặt nhóm "xe người chơi" theo tư thế nội suy (kèm nghiêng xe khi vào cua / lượn);
//  3. đặt camera chính tại mắt người lái – buồng lái là MÔ HÌNH 3D trong cùng nhóm nên luôn đứng yên trước mắt;
//  4. vẽ cảnh phía sau vào 2 render target bằng 2 camera gương rồi dán lên mặt gương (đã lật ngang).
// Sau useFrame, R3F vẽ khung hình chính như thường lệ.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { angleDiff } from "../logic/geometry";
import { headingToRotY } from "../components/three-utils";
import type { PlayerState } from "../traffic/player";
import type { TrafficSim } from "../traffic/sim";
import type { CockpitConfig } from "./cockpit";
import type { DriveInput } from "./input";
import { LAYER_MIRROR, LAYER_MIRROR_LIGHT } from "./layers";
import { flipHorizontally, makeMirrorCamera, mirrorFrame, type MirrorSpec } from "./mirrorRig";
import type { QualitySettings } from "./quality";

type V3 = [number, number, number];

// ---- Mô hình buồng lái (gộp thành một hình học, màu theo đỉnh → 1 draw call) --------------------------

const PAINT = "#FFC20E";
const DARK = "#1F2A44";
const RUBBER = "#1B1D22";
const METAL = "#9AA3B2";
const GLOVE = "#3A4458";
/** Mặt đồng hồ / bảng đèn báo nghiêng về phía người lái (rad). */
const DASH_TILT = 0.62;
const DASH: V3 = [0, 1.05, 0.45];

function colored(g: THREE.BufferGeometry, c: string): THREE.BufferGeometry {
  const col = new THREE.Color(c);
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) arr.set([col.r, col.g, col.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  // mergeGeometries cần cùng bộ thuộc tính: bỏ uv (không dùng texture)
  g.deleteAttribute("uv");
  return g;
}

function box(p: V3, s: V3, c: string, rx = 0): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
  if (rx) g.rotateX(rx);
  g.translate(...p);
  return colored(g, c);
}

/** Khối bầu dục (găng tay người lái). */
function blob(p: V3, s: V3, c: string): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 12, 8);
  g.scale(...s);
  g.translate(...p);
  return colored(g, c);
}

/** Thanh tròn nằm ngang theo trục X. */
function barX(p: V3, r: number, len: number, c: string): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r, r, len, 12);
  g.rotateZ(Math.PI / 2);
  g.translate(...p);
  return colored(g, c);
}

/** Thanh tròn nối hai điểm. */
function rod(a: V3, b: V3, r: number, c: string): THREE.BufferGeometry {
  const A = new THREE.Vector3(...a);
  const B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const g = new THREE.CylinderGeometry(r, r, d.length(), 8);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return colored(g, c);
}

/** Vỏ gương: đĩa dẹt sau mặt gương, trục theo pháp tuyến gương. */
function housing(m: MirrorSpec, normal: THREE.Vector3): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(m.radius + 0.008, m.radius + 0.004, 0.03, 24);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal));
  const c = new THREE.Vector3(...m.center).addScaledVector(normal, -0.016);
  g.translate(c.x, c.y, c.z);
  return colored(g, RUBBER);
}

function cockpitGeometry(cfg: CockpitConfig, eye: V3): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [
    // Tay lái, tay nắm cao su, găng tay người lái
    barX([0, 1.0, 0.47], 0.014, 0.66, METAL),
    ...[-1, 1].map((s) => barX([s * 0.3, 1.0, 0.47], 0.021, 0.12, RUBBER)),
    ...[-1, 1].map((s) => blob([s * 0.3, 1.02, 0.48], [0.055, 0.035, 0.05], GLOVE)),
    // Ốp đầu xe (sơn), ốp đèn pha phía trước, bảng đồng hồ nghiêng về người lái
    box([0, 0.99, 0.44], [0.44, 0.1, 0.2], PAINT),
    box([0, 0.97, 0.33], [0.32, 0.14, 0.08], PAINT),
    box(DASH, [0.25, 0.025, 0.12], DARK, DASH_TILT),
  ];
  for (const m of cfg.mirrors) {
    const f = mirrorFrame(m, eye);
    const sx = Math.sign(m.center[0]);
    parts.push(rod([sx * 0.23, 1.0, 0.47], [m.center[0] - sx * 0.01, m.center[1] - m.radius, m.center[2] + 0.01], 0.0055, DARK));
    parts.push(housing(m, f.normal));
  }
  const merged = mergeGeometries(parts);
  for (const g of parts) g.dispose();
  return merged;
}

/** Mặt đồng hồ tốc độ 0–60 km/h vẽ một lần bằng canvas. */
function dialTexture(): THREE.CanvasTexture {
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

/** Góc kim đồng hồ (rad, 0 = thẳng lên, theo chiều kim đồng hồ) cho tốc độ km/h. */
function needleAngleOf(kmh: number): number {
  const t = Math.min(Math.max(kmh / 60, 0), 1.03);
  return -2.2 + 4.4 * t;
}

function arrowShape(dir: 1 | -1): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  const w = 0.012;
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

// ---- Trạng thái hiển thị gửi ra giao diện (HUD) -------------------------------------------------------

export interface HudState {
  kmh: number;
  signal: "none" | "left" | "right";
  /** Đèn tín hiệu phía trước khi đang ở làn vào nút giao (null nếu không). */
  light: { color: "red" | "yellow" | "green"; remaining: number; dist: number } | null;
  /** Hướng sẽ đi ở nút giao phía trước. */
  intent: "straight" | "left" | "right";
}

export interface RigProps {
  sim: TrafficSim;
  player: PlayerState;
  input: DriveInput;
  cockpit: CockpitConfig;
  quality: QualitySettings;
  paused: boolean;
  reducedMotion: boolean;
  /** Thời điểm (performance.now, ms) bắt đầu rung camera vì va chạm; 0 = không rung. */
  shakeFrom: number;
  onHud: (h: HudState) => void;
  /** Xe người chơi sắp hết đường (gọi một lần cho mỗi lần hết đường). */
  onRouteEnd: () => void;
  /** Đo hiệu năng (khung hình/giây, số draw call của cả khung hình kể cả gương). */
  onPerf?: (fps: number, calls: number) => void;
}

const SUN_OFFSET = new THREE.Vector3(30, 55, 20);
const tmpScale = new THREE.Vector3();
const tmpV = new THREE.Vector3();

export function MotorbikeRig({ sim, player, input, cockpit, quality, paused, reducedMotion, shakeFrom, onHud, onRouteEnd, onPerf }: RigProps) {
  const { gl, scene, camera, size } = useThree();
  const bike = useRef<THREE.Group>(null);
  const eyeAnchor = useRef<THREE.Object3D>(null);
  const needle = useRef<THREE.Group>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunTarget = useMemo(() => new THREE.Object3D(), []);
  const lean = useRef(0);
  const lastHud = useRef(0);
  const routeEnded = useRef(false);
  const perf = useRef({ t0: 0, frames: 0, calls: 0 });
  const frame = useRef(0);
  const prevH = useRef<number | null>(null);

  const eye = cockpit.eye as V3;
  const geo = useMemo(() => cockpitGeometry(cockpit, eye), [cockpit, eye]);
  const dial = useMemo(() => dialTexture(), []);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }),
      dial: new THREE.MeshBasicMaterial({ map: dial, toneMapped: false }),
      needle: new THREE.MeshBasicMaterial({ color: "#FF3B30", toneMapped: false }),
      blinkL: new THREE.MeshBasicMaterial({ color: "#16351E", toneMapped: false }),
      blinkR: new THREE.MeshBasicMaterial({ color: "#16351E", toneMapped: false }),
    }),
    [dial],
  );
  const arrows = useMemo(() => ({ l: arrowShape(-1), r: arrowShape(1), dial: new THREE.CircleGeometry(0.043, 40), needle: new THREE.BoxGeometry(0.004, 0.035, 0.002) }), []);
  useEffect(
    () => () => {
      geo.dispose();
      dial.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      Object.values(arrows).forEach((g) => g.dispose());
    },
    [geo, dial, mats, arrows],
  );

  // Gương: camera phụ + render target (tạo một lần; đổi bậc chất lượng chỉ đổi kích thước)
  const fboL = useFBO(quality.mirrorRes, quality.mirrorRes, { samples: 0 });
  const fboR = useFBO(quality.mirrorRes, quality.mirrorRes, { samples: 0 });
  const mirrors = useMemo(() => {
    return cockpit.mirrors.map((m, i) => {
      const cam = makeMirrorCamera(m, eye);
      cam.layers.set(LAYER_MIRROR);
      cam.layers.enable(LAYER_MIRROR_LIGHT);
      const f = mirrorFrame(m, eye);
      const fbo = i === 0 ? fboL : fboR;
      flipHorizontally(fbo.texture);
      // Gương phản xạ ~85% ánh sáng: tối hơn cảnh thật một chút
      const mat = new THREE.MeshBasicMaterial({ map: fbo.texture, color: "#D9DDE3" });
      const pos = new THREE.Vector3(...m.center).addScaledVector(f.normal, 0.002);
      return { spec: m, cam, fbo, mat, pos, quat: f.surface, camQuat: f.camera, geo: new THREE.CircleGeometry(m.radius, 40) };
    });
  }, [cockpit, eye, fboL, fboR]);
  useEffect(
    () => () => {
      for (const m of mirrors) {
        m.mat.dispose();
        m.geo.dispose();
      }
    },
    [mirrors],
  );

  // Camera chính: thấy lớp gương; mặt phẳng gần rất gần để vẽ được tay lái
  useLayoutEffect(() => {
    camera.layers.enable(LAYER_MIRROR);
    camera.near = 0.05;
    camera.far = 320;
  }, [camera]);

  // Góc nhìn theo hướng màn hình: màn dọc thì mở rộng góc dọc để vẫn thấy cả hai gương, lùi mắt một chút
  const portrait = size.width < size.height;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    const needV = (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(cockpit.minHFov) / 2) / aspect) * 180) / Math.PI;
    cam.fov = Math.min(Math.max(cockpit.fov, needV), 100);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, cockpit]);

  const blinkOn = (t: number) => reducedMotion || Math.floor(t / 0.4) % 2 === 0;

  // Tắt đo hiệu năng → trả bộ đếm draw call về chế độ tự xoá mỗi lần vẽ
  useEffect(() => {
    if (!onPerf) gl.info.autoReset = true;
  }, [onPerf, gl]);

  useFrame((_, dt) => {
    if (paused) return;
    input.apply(player.cmd);
    sim.advance(Math.min(dt, 0.1));
  }, -1);

  useFrame((state, dt) => {
    const g = bike.current;
    const anchor = eyeAnchor.current;
    if (!g || !anchor) return;
    const v = player.vehicle;
    const a = sim.alpha;
    const x = v.prev.x + (v.pose.x - v.prev.x) * a;
    const y = v.prev.y + (v.pose.y - v.prev.y) * a;
    const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * a;

    // Nghiêng xe theo gia tốc ngang (v·ω) – tắt khi người dùng chọn giảm chuyển động
    let targetLean = 0;
    if (!reducedMotion && prevH.current !== null && dt > 0) {
      const omega = angleDiff(h, prevH.current) / Math.max(dt, 1e-3);
      targetLean = Math.max(-0.22, Math.min(0.22, Math.atan((v.v * omega) / 9.81) * 0.6));
    }
    prevH.current = h;
    lean.current = THREE.MathUtils.damp(lean.current, paused ? lean.current : targetLean, 6, dt);

    g.position.set(x, 0, -y);
    // Thứ tự YXZ: quay hướng đi trước, rồi nghiêng quanh trục dọc của xe
    g.rotation.set(0, headingToRotY(h), lean.current, "YXZ");

    // Mắt người lái: rung nhẹ khi va chạm (không rung nếu giảm chuyển động)
    const back = portrait ? cockpit.portraitBack : 0;
    anchor.position.set(eye[0], eye[1], eye[2] + back);
    if (shakeFrom > 0 && !reducedMotion) {
      const k = Math.max(0, 1 - (performance.now() - shakeFrom) / 450);
      anchor.position.x += (Math.random() - 0.5) * 0.06 * k;
      anchor.position.y += (Math.random() - 0.5) * 0.05 * k;
    }
    g.updateMatrixWorld(true);
    anchor.matrixWorld.decompose(camera.position, camera.quaternion, tmpScale);
    camera.updateMatrixWorld(true);

    // Kim đồng hồ, đèn báo xi nhan trên bảng đồng hồ
    if (needle.current) needle.current.rotation.z = -needleAngleOf(v.v * 3.6);
    const on = blinkOn(sim.time);
    mats.blinkL.color.set(v.signal === "left" && on ? "#3DFF6E" : "#16351E");
    mats.blinkR.color.set(v.signal === "right" && on ? "#3DFF6E" : "#16351E");

    // Mặt trời bám theo xe để bóng đổ quanh người chơi luôn sắc nét (bậc cao)
    if (sun.current) {
      tmpV.set(x, 0, -y);
      sunTarget.position.copy(tmpV);
      sun.current.position.copy(tmpV).add(SUN_OFFSET);
      sunTarget.updateMatrixWorld();
    }

    // Đo hiệu năng: tổng draw call của cả khung hình trước (gương + cảnh chính)
    if (onPerf) {
      const p = perf.current;
      const now = performance.now();
      p.frames++;
      if (p.t0 === 0) p.t0 = now;
      if (now - p.t0 >= 1000) {
        onPerf((p.frames * 1000) / (now - p.t0), p.calls);
        p.t0 = now;
        p.frames = 0;
      }
      p.calls = gl.info.render.calls;
      gl.info.autoReset = false;
      gl.info.reset();
    }

    // Vẽ gương (bậc thấp: hai gương thay phiên mỗi khung hình)
    frame.current++;
    const prevTarget = gl.getRenderTarget();
    mirrors.forEach((m, i) => {
      if (quality.mirrorAlternate && frame.current % 2 !== i) return;
      m.cam.position.set(m.spec.center[0], m.spec.center[1], m.spec.center[2]).applyMatrix4(g.matrixWorld);
      m.cam.quaternion.copy(g.quaternion).multiply(m.camQuat);
      m.cam.updateMatrixWorld(true);
      gl.setRenderTarget(m.fbo);
      gl.render(scene, m.cam);
    });
    gl.setRenderTarget(prevTarget);

    // Hết đường → báo ra ngoài một lần
    const ending = v.lane.next.length === 0 && v.s > v.lane.length - 12;
    if (ending && !routeEnded.current) onRouteEnd();
    routeEnded.current = ending;

    // HUD ~8 lần/giây
    const now = state.clock.elapsedTime;
    if (now - lastHud.current > 0.12) {
      lastHud.current = now;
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
      onHud({ kmh: v.v * 3.6, signal: v.signal, light, intent: v.intent });
    }
  });

  return (
    <>
      <hemisphereLight
        args={["#FFF8E6", "#A9B79A", 1.15]}
        ref={(l) => {
          l?.layers.enable(LAYER_MIRROR);
        }}
      />
      {/* Mặt trời của camera chính (đổ bóng ở bậc cao) */}
      <primitive object={sunTarget} />
      <directionalLight
        ref={sun}
        target={sunTarget}
        intensity={1.8}
        castShadow={quality.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={150}
        shadow-bias={-0.0004}
      />
      {/* Mặt trời riêng cho camera gương: không đổ bóng */}
      <directionalLight
        position={[30, 55, 20]}
        intensity={1.8}
        ref={(l) => {
          l?.layers.set(LAYER_MIRROR_LIGHT);
        }}
      />
      <group ref={bike}>
        <object3D ref={eyeAnchor} rotation={[THREE.MathUtils.degToRad(cockpit.pitch), 0, 0]} />
        <mesh geometry={geo} material={mats.body} />
        {/* Đồng hồ tốc độ + đèn báo xi nhan trên mặt bảng nghiêng */}
        <group position={[DASH[0], DASH[1] + 0.017, DASH[2] + 0.01]} rotation={[DASH_TILT - Math.PI / 2, 0, 0]}>
          <mesh geometry={arrows.dial} material={mats.dial} />
          <group ref={needle} position={[0, 0, 0.002]}>
            <mesh geometry={arrows.needle} material={mats.needle} position={[0, 0.015, 0]} />
          </group>
          <mesh geometry={arrows.l} material={mats.blinkL} position={[-0.083, 0, 0.001]} />
          <mesh geometry={arrows.r} material={mats.blinkR} position={[0.083, 0, 0.001]} />
        </group>
        {mirrors.map((m) => (
          <mesh key={m.spec.id} geometry={m.geo} material={m.mat} position={m.pos} quaternion={m.quat} />
        ))}
      </group>
    </>
  );
}
