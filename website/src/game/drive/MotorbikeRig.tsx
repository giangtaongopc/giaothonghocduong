// Vai xe máy – góc nhìn thứ nhất (đặc tả mục 3, 5).
//
// Mỗi khung hình:
//  1. (useSimAdvance – useFrame ưu tiên −1) chép lệnh điều khiển → mô phỏng, tiến mô phỏng bước cố định;
//  2. đặt nhóm "xe người chơi" theo tư thế nội suy (kèm nghiêng xe khi vào cua / lượn);
//  3. đặt camera chính tại mắt người lái – buồng lái là MÔ HÌNH 3D trong cùng nhóm nên luôn đứng yên trước mắt;
//  4. vẽ cảnh phía sau vào render target bằng camera gương rồi dán lên mặt gương (đã lật ngang).
// Sau useFrame, R3F vẽ khung hình chính như thường lệ.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { angleDiff } from "../logic/geometry";
import { headingToRotY } from "../components/three-utils";
import type { PlayerState } from "../traffic/player";
import type { TrafficSim } from "../traffic/sim";
import type { CockpitConfig } from "./cockpit";
import type { DriveInput } from "./input";
import { LAYER_MIRROR, LAYER_MIRROR_LIGHT } from "./layers";
import { flipHorizontally, makeMirrorCamera, mirrorFrame, type MirrorSpec } from "./mirrorRig";
import type { QualitySettings } from "./quality";
import {
  arrowShape,
  barX,
  BLINK_OFF,
  BLINK_ON,
  blinkOn,
  blob,
  box,
  colored,
  dialTexture,
  hudOf,
  inputDriver,
  mergeParts,
  needleAngleOf,
  renderMirrors,
  rod,
  useDriveLights,
  usePerfMeter,
  useSimAdvance,
  type HudState,
  type MirrorView,
  type V3,
} from "./rigShared";

export type { HudState } from "./rigShared";

// ---- Mô hình buồng lái (gộp thành một hình học, màu theo đỉnh → 1 draw call) --------------------------

const PAINT = "#FFC20E";
const DARK = "#1F2A44";
const RUBBER = "#1B1D22";
const METAL = "#9AA3B2";
const GLOVE = "#3A4458";
/** Mặt đồng hồ / bảng đèn báo nghiêng về phía người lái (rad). */
const DASH_TILT = 0.62;
const DASH: V3 = [0, 1.05, 0.45];

/** Vỏ gương: đĩa dẹt sau mặt gương, trục theo pháp tuyến gương. */
function housing(m: MirrorSpec, normal: THREE.Vector3): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(m.radius + 0.008, m.radius + 0.004, 0.03, 24);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal));
  const c = new THREE.Vector3(...m.center).addScaledVector(normal, -0.016);
  g.translate(c.x, c.y, c.z);
  return colored(g, RUBBER);
}

function cockpitGeometry(cfg: CockpitConfig, eye: V3, paint: string): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [
    // Tay lái, tay nắm cao su, găng tay người lái
    barX([0, 1.0, 0.47], 0.014, 0.66, METAL),
    ...[-1, 1].map((s) => barX([s * 0.3, 1.0, 0.47], 0.021, 0.12, RUBBER)),
    ...[-1, 1].map((s) => blob([s * 0.3, 1.02, 0.48], [0.055, 0.035, 0.05], GLOVE)),
    // Ốp đầu xe (sơn), ốp đèn pha phía trước, bảng đồng hồ nghiêng về người lái
    box([0, 0.99, 0.44], [0.44, 0.1, 0.2], paint),
    box([0, 0.97, 0.33], [0.32, 0.14, 0.08], paint),
    box(DASH, [0.25, 0.025, 0.12], DARK, DASH_TILT),
  ];
  for (const m of cfg.mirrors) {
    const f = mirrorFrame(m, eye);
    const sx = Math.sign(m.center[0]);
    parts.push(rod([sx * 0.23, 1.0, 0.47], [m.center[0] - sx * 0.01, m.center[1] - m.radius, m.center[2] + 0.01], 0.0055, DARK));
    parts.push(housing(m, f.normal));
  }
  return mergeParts(parts);
}

/**
 * Buồng lái xe máy góc nhìn thứ nhất: mô hình tay lái / đầu xe, đồng hồ + đèn báo xi nhan, hai gương chiếu hậu
 * THẬT (camera phụ vẽ cảnh phía sau vào render target). Dùng chung cho chế độ Lái xe và Sa hình A1.
 * Toạ độ theo khung xe của `cockpit` (gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z).
 */
export function useMotorbikeCockpit(cockpit: CockpitConfig, mirrorRes: number, opts: { paint?: string; mirrorLayers?: readonly number[] } = {}) {
  const eye = cockpit.eye as V3;
  const paint = opts.paint ?? PAINT;
  const layersKey = (opts.mirrorLayers ?? [0]).join(",");
  const geo = useMemo(() => cockpitGeometry(cockpit, eye, paint), [cockpit, eye, paint]);
  const dial = useMemo(() => dialTexture(), []);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }),
      dial: new THREE.MeshBasicMaterial({ map: dial, toneMapped: false }),
      needle: new THREE.MeshBasicMaterial({ color: "#FF3B30", toneMapped: false }),
      blinkL: new THREE.MeshBasicMaterial({ color: BLINK_OFF, toneMapped: false }),
      blinkR: new THREE.MeshBasicMaterial({ color: BLINK_OFF, toneMapped: false }),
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
  const fboL = useFBO(mirrorRes, mirrorRes, { samples: 0 });
  const fboR = useFBO(mirrorRes, mirrorRes, { samples: 0 });
  const mirrors = useMemo(() => {
    return cockpit.mirrors.map((m, i) => {
      const cam = makeMirrorCamera(m, eye);
      cam.layers.disableAll();
      for (const l of layersKey.split(",")) cam.layers.enable(Number(l));
      const f = mirrorFrame(m, eye);
      const fbo = i === 0 ? fboL : fboR;
      flipHorizontally(fbo.texture);
      // Gương phản xạ ~85% ánh sáng: tối hơn cảnh thật một chút
      const mat = new THREE.MeshBasicMaterial({ map: fbo.texture, color: "#D9DDE3" });
      const pos = new THREE.Vector3(...m.center).addScaledVector(f.normal, 0.002);
      const view: MirrorView = { cam, fbo, center: m.center, camQuat: f.camera };
      return { spec: m, view, mat, pos, quat: f.surface, geo: new THREE.CircleGeometry(m.radius, 40) };
    });
  }, [cockpit, eye, fboL, fboR, layersKey]);
  const views = useMemo(() => mirrors.map((m) => m.view), [mirrors]);
  useEffect(
    () => () => {
      for (const m of mirrors) {
        m.mat.dispose();
        m.geo.dispose();
      }
    },
    [mirrors],
  );
  const needle = useRef<THREE.Group>(null);
  return { eye, geo, mats, arrows, mirrors, views, needle };
}

export type MotorbikeCockpit = ReturnType<typeof useMotorbikeCockpit>;

/** Kim đồng hồ + đèn báo xi nhan trên bảng đồng hồ. */
export function updateCockpitDash(ck: MotorbikeCockpit, kmh: number, signal: "left" | "right" | "off" | string, on: boolean): void {
  if (ck.needle.current) ck.needle.current.rotation.z = -needleAngleOf(kmh);
  ck.mats.blinkL.color.set(signal === "left" && on ? BLINK_ON : BLINK_OFF);
  ck.mats.blinkR.color.set(signal === "right" && on ? BLINK_ON : BLINK_OFF);
}

/** Các mesh của buồng lái (đặt trong nhóm khung xe). */
export function CockpitParts({ ck }: { ck: MotorbikeCockpit }) {
  return (
    <>
      <mesh geometry={ck.geo} material={ck.mats.body} />
      {/* Đồng hồ tốc độ + đèn báo xi nhan trên mặt bảng nghiêng */}
      <group position={[DASH[0], DASH[1] + 0.017, DASH[2] + 0.01]} rotation={[DASH_TILT - Math.PI / 2, 0, 0]}>
        <mesh geometry={ck.arrows.dial} material={ck.mats.dial} />
        <group ref={ck.needle} position={[0, 0, 0.002]}>
          <mesh geometry={ck.arrows.needle} material={ck.mats.needle} position={[0, 0.015, 0]} />
        </group>
        <mesh geometry={ck.arrows.l} material={ck.mats.blinkL} position={[-0.083, 0, 0.001]} />
        <mesh geometry={ck.arrows.r} material={ck.mats.blinkR} position={[0.083, 0, 0.001]} />
      </group>
      {ck.mirrors.map((m) => (
        <mesh key={m.spec.id} geometry={m.geo} material={m.mat} position={m.pos} quaternion={m.quat} />
      ))}
    </>
  );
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
  /** Hiệu năng mỗi giây: FPS và (nếu countCalls) số draw call của cả khung hình kể cả gương. */
  onPerf?: (fps: number, calls: number) => void;
  countCalls?: boolean;
}

const tmpScale = new THREE.Vector3();

export function MotorbikeRig({ sim, player, input, cockpit, quality, paused, reducedMotion, shakeFrom, onHud, onRouteEnd, onPerf, countCalls = false }: RigProps) {
  const { gl, scene, camera, size } = useThree();
  const bike = useRef<THREE.Group>(null);
  const eyeAnchor = useRef<THREE.Object3D>(null);
  const lean = useRef(0);
  const lastHud = useRef(0);
  const routeEnded = useRef(false);
  const nextMirror = useRef(0);
  const prevH = useRef<number | null>(null);
  const { lights, follow } = useDriveLights(quality.shadows);
  const perf = usePerfMeter(onPerf, countCalls);
  const drive = useMemo(() => inputDriver(input, player), [input, player]);
  useSimAdvance(sim, drive, paused);

  const ck = useMotorbikeCockpit(cockpit, quality.mirrorRes, { mirrorLayers: [LAYER_MIRROR, LAYER_MIRROR_LIGHT] });
  const { eye, views } = ck;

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
    updateCockpitDash(ck, v.v * 3.6, v.signal, blinkOn(sim.time, reducedMotion));

    follow(x, y);
    perf.tick();
    nextMirror.current = renderMirrors(gl, scene, g, views, quality.mirrorsPerFrame, nextMirror.current);

    // Hết đường → báo ra ngoài một lần
    const ending = v.lane.next.length === 0 && v.s > v.lane.length - 12;
    if (ending && !routeEnded.current) onRouteEnd();
    routeEnded.current = ending;

    // HUD ~8 lần/giây
    const now = state.clock.elapsedTime;
    if (now - lastHud.current > 0.12) {
      lastHud.current = now;
      onHud(hudOf(sim, v));
    }
  });

  return (
    <>
      {lights}
      <group ref={bike}>
        <object3D ref={eyeAnchor} rotation={[THREE.MathUtils.degToRad(cockpit.pitch), 0, 0]} />
        <CockpitParts ck={ck} />
      </group>
    </>
  );
}
