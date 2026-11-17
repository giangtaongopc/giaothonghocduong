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
import type { RiderSpec, RiderStyle } from "./riders";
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
const WIRE = "#4A5468";
/** Mặt đồng hồ / bảng đèn báo nghiêng về phía người lái (rad). */
const DASH_TILT = 0.62;
const DASH: V3 = [0, 1.05, 0.45];
/** Màn hình nhỏ giữa tay lái xe đạp điện. */
const EDASH: V3 = [0, 1.03, 0.45];

/** Vỏ gương: đĩa dẹt sau mặt gương, trục theo pháp tuyến gương. */
function housing(m: MirrorSpec, normal: THREE.Vector3): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(m.radius + 0.008, m.radius + 0.004, 0.03, 24);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal));
  const c = new THREE.Vector3(...m.center).addScaledVector(normal, -0.016);
  g.translate(c.x, c.y, c.z);
  return colored(g, RUBBER);
}

/** Rổ xe đạp phía trước tay lái: khung dây (các thanh mảnh). */
function basket(): THREE.BufferGeometry[] {
  const [x, z0, z1, top, bot] = [0.17, 0.12, 0.33, 0.88, 0.7];
  const out: THREE.BufferGeometry[] = [];
  for (const y of [top, bot, (top + bot) / 2]) {
    const r = y === top ? 0.006 : 0.004;
    out.push(rod([-x, y, z0], [x, y, z0], r, WIRE), rod([-x, y, z1], [x, y, z1], r, WIRE));
    out.push(rod([-x, y, z0], [-x, y, z1], r, WIRE), rod([x, y, z0], [x, y, z1], r, WIRE));
  }
  for (const px of [-x, -x / 3, x / 3, x]) out.push(rod([px, bot, z1], [px, top, z1], 0.004, WIRE));
  for (const pz of [z0, (z0 + z1) / 2]) out.push(rod([-x, bot, pz], [-x, top, pz], 0.004, WIRE), rod([x, bot, pz], [x, top, pz], 0.004, WIRE));
  return out;
}

/** Nửa bề rộng tay lái theo kiểu xe (vị trí tay nắm). */
const GRIP_X: Record<RiderStyle, number> = { moped: 0.3, escooter: 0.3, ebike: 0.27, bicycle: 0.26 };

function cockpitGeometry(cfg: CockpitConfig, eye: V3, paint: string, style: RiderStyle): THREE.BufferGeometry {
  const gx = GRIP_X[style];
  const scooter = style === "moped" || style === "escooter";
  const barY = style === "bicycle" ? 1.02 : 1.0;
  const parts: THREE.BufferGeometry[] = [
    // Tay lái, tay nắm cao su, găng tay người lái
    barX([0, barY, 0.47], scooter ? 0.014 : 0.011, gx * 2 + 0.06, style === "ebike" ? DARK : METAL),
    ...[-1, 1].map((s) => barX([s * gx, barY, 0.47], 0.021, 0.12, RUBBER)),
    ...[-1, 1].map((s) => blob([s * gx, barY + 0.02, 0.48], [0.055, 0.035, 0.05], GLOVE)),
  ];
  if (scooter) {
    // Ốp đầu xe (sơn), ốp đèn pha phía trước, bảng đồng hồ nghiêng về người lái
    parts.push(box([0, 0.99, 0.44], [0.44, 0.1, 0.2], paint), box([0, 0.97, 0.33], [0.32, 0.14, 0.08], paint), box(DASH, [0.25, 0.025, 0.12], DARK, DASH_TILT));
  } else {
    // Xe đạp / xe đạp điện: cổ lái mảnh xuống càng trước, rổ phía trước
    parts.push(rod([0, barY, 0.47], [0, 0.66, 0.36], 0.018, paint), box([0, 0.66, 0.34], [0.05, 0.08, 0.05], paint));
    parts.push(...basket());
    if (style === "ebike") {
      parts.push(box([0, 0.93, 0.36], [0.12, 0.07, 0.06], paint)); // ốp đèn trước
      parts.push(box(EDASH, [0.15, 0.02, 0.08], DARK, DASH_TILT)); // màn hình nhỏ giữa tay lái
    } else {
      parts.push(blob([-0.17, barY + 0.03, 0.47], [0.026, 0.016, 0.026], METAL)); // chuông
      parts.push(box([0, 0.9, 0.36], [0.07, 0.05, 0.05], DARK)); // đèn trước
    }
  }
  for (const m of cfg.mirrors) {
    const f = mirrorFrame(m, eye);
    const sx = Math.sign(m.center[0]);
    parts.push(rod([sx * Math.min(0.23, gx - 0.07), barY, 0.47], [m.center[0] - sx * 0.01, m.center[1] - m.radius, m.center[2] + 0.01], 0.0055, DARK));
    parts.push(housing(m, f.normal));
  }
  return mergeParts(parts);
}

/** Màn hình số của xe điện: tốc độ to ở giữa, mức pin bên dưới. */
function drawDigital(ctx: CanvasRenderingContext2D, kmh: number): void {
  const [W, H] = [256, 128];
  ctx.fillStyle = "#0B1220";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#5AA9E6";
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, W - 6, H - 6);
  ctx.fillStyle = "#EAF6FF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 64px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.fillText(String(Math.round(kmh)), W / 2 - 24, 50);
  ctx.font = `700 22px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.fillText("km/h", W / 2 + 64, 62);
  // Pin: 5 vạch, sáng 4 (hình minh hoạ – trò chơi không tính hao pin)
  ctx.font = `700 18px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.fillText("PIN", 44, 104);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < 4 ? "#3DFF6E" : "#1E3326";
    ctx.fillRect(72 + i * 34, 94, 28, 20);
  }
}

/** Mặt màn hình số – chỉ vẽ lại khi tốc độ đổi sang số nguyên khác. */
function digitalTexture(): { tex: THREE.CanvasTexture; draw: (kmh: number) => void } {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  let last = -1;
  const draw = (kmh: number) => {
    const k = Math.round(kmh);
    if (!ctx || k === last) return;
    last = k;
    drawDigital(ctx, k);
    tex.needsUpdate = true;
  };
  draw(0);
  return { tex, draw };
}

export interface CockpitLook {
  /** Kiểu buồng lái (mặc định: xe gắn máy – như Sa hình A1). */
  style?: RiderStyle;
  /** Đồng hồ kim / màn hình số / không có (mặc định: kim). */
  dash?: RiderSpec["dash"];
  paint?: string;
  mirrorLayers?: readonly number[];
}

/**
 * Buồng lái xe hai bánh góc nhìn thứ nhất: mô hình tay lái / đầu xe, đồng hồ + đèn báo xi nhan, gương chiếu hậu
 * THẬT (camera phụ vẽ cảnh phía sau vào render target). Dùng chung cho chế độ Lái xe và Sa hình A1.
 * Toạ độ theo khung xe của `cockpit` (gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z).
 */
export function useMotorbikeCockpit(cockpit: CockpitConfig, mirrorRes: number, opts: CockpitLook = {}) {
  const eye = cockpit.eye as V3;
  const paint = opts.paint ?? PAINT;
  const style = opts.style ?? "moped";
  const dashKind = opts.dash ?? "analog";
  const layersKey = (opts.mirrorLayers ?? [0]).join(",");
  const geo = useMemo(() => cockpitGeometry(cockpit, eye, paint, style), [cockpit, eye, paint, style]);
  const dial = useMemo(() => dialTexture(), []);
  const digital = useMemo(() => (dashKind === "digital" ? digitalTexture() : null), [dashKind]);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }),
      dial: new THREE.MeshBasicMaterial({ map: digital ? digital.tex : dial, toneMapped: false }),
      needle: new THREE.MeshBasicMaterial({ color: "#FF3B30", toneMapped: false }),
      blinkL: new THREE.MeshBasicMaterial({ color: BLINK_OFF, toneMapped: false }),
      blinkR: new THREE.MeshBasicMaterial({ color: BLINK_OFF, toneMapped: false }),
    }),
    [dial, digital],
  );
  const arrows = useMemo(
    () => ({
      l: arrowShape(-1),
      r: arrowShape(1),
      dial: new THREE.CircleGeometry(0.043, 40),
      screen: new THREE.PlaneGeometry(style === "ebike" ? 0.11 : 0.13, style === "ebike" ? 0.055 : 0.065),
      needle: new THREE.BoxGeometry(0.004, 0.035, 0.002),
    }),
    [style],
  );
  useEffect(
    () => () => {
      geo.dispose();
      dial.dispose();
      digital?.tex.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      Object.values(arrows).forEach((g) => g.dispose());
    },
    [geo, dial, digital, mats, arrows],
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
  return { eye, geo, mats, arrows, mirrors, views, needle, style, dashKind, digital };
}

export type MotorbikeCockpit = ReturnType<typeof useMotorbikeCockpit>;

/** Kim đồng hồ (hoặc số trên màn hình) + đèn báo xi nhan trên bảng đồng hồ. */
export function updateCockpitDash(ck: MotorbikeCockpit, kmh: number, signal: "left" | "right" | "off" | string, on: boolean): void {
  if (ck.needle.current) ck.needle.current.rotation.z = -needleAngleOf(kmh);
  ck.digital?.draw(kmh);
  ck.mats.blinkL.color.set(signal === "left" && on ? BLINK_ON : BLINK_OFF);
  ck.mats.blinkR.color.set(signal === "right" && on ? BLINK_ON : BLINK_OFF);
}

/** Các mesh của buồng lái (đặt trong nhóm khung xe). */
export function CockpitParts({ ck }: { ck: MotorbikeCockpit }) {
  const small = ck.style === "ebike";
  const at = small ? EDASH : DASH;
  const arrowX = small ? 0.066 : 0.083;
  return (
    <>
      <mesh geometry={ck.geo} material={ck.mats.body} />
      {/* Đồng hồ tốc độ (kim hoặc màn hình số) + đèn báo xi nhan trên mặt bảng nghiêng; xe đạp không có */}
      {ck.dashKind !== "none" && (
        <group position={[at[0], at[1] + (small ? 0.012 : 0.017), at[2] + 0.01]} rotation={[DASH_TILT - Math.PI / 2, 0, 0]}>
          {ck.dashKind === "digital" ? (
            <mesh geometry={ck.arrows.screen} material={ck.mats.dial} />
          ) : (
            <>
              <mesh geometry={ck.arrows.dial} material={ck.mats.dial} />
              <group ref={ck.needle} position={[0, 0, 0.002]}>
                <mesh geometry={ck.arrows.needle} material={ck.mats.needle} position={[0, 0.015, 0]} />
              </group>
            </>
          )}
          <mesh geometry={ck.arrows.l} material={ck.mats.blinkL} position={[-arrowX, 0, 0.001]} />
          <mesh geometry={ck.arrows.r} material={ck.mats.blinkR} position={[arrowX, 0, 0.001]} />
        </group>
      )}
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
  /** Kiểu buồng lái theo loại xe (mặc định: xe gắn máy). */
  look?: CockpitLook;
}

/** Ngoái lại nhìn phía sau qua vai trái (rad) – xe đạp không có gương phải ngoái lại; xe khác cũng ngoái được. */
const LOOK_BACK_YAW = 2.35;

const tmpScale = new THREE.Vector3();

export function MotorbikeRig({
  sim,
  player,
  input,
  cockpit,
  quality,
  paused,
  reducedMotion,
  shakeFrom,
  onHud,
  onRouteEnd,
  onPerf,
  countCalls = false,
  look,
}: RigProps) {
  const { gl, scene, camera, size } = useThree();
  const bike = useRef<THREE.Group>(null);
  const eyeAnchor = useRef<THREE.Object3D>(null);
  const lean = useRef(0);
  const lastHud = useRef(0);
  const routeEnded = useRef(false);
  const nextMirror = useRef(0);
  const prevH = useRef<number | null>(null);
  const headYaw = useRef(0);
  const { lights, follow } = useDriveLights(quality.shadows);
  const perf = usePerfMeter(onPerf, countCalls);
  const drive = useMemo(() => inputDriver(input, player), [input, player]);
  useSimAdvance(sim, drive, paused);

  const ck = useMotorbikeCockpit(cockpit, quality.mirrorRes, { ...look, mirrorLayers: [LAYER_MIRROR, LAYER_MIRROR_LIGHT] });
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
    // Ngoái lại: quay đầu qua vai trái (giữ phím R / nút "Nhìn sau"); giảm chuyển động → quay ngay
    const yawTarget = !paused && input.isHeld("look") ? LOOK_BACK_YAW : 0;
    headYaw.current = reducedMotion ? yawTarget : THREE.MathUtils.damp(headYaw.current, yawTarget, 9, dt);
    const turn = headYaw.current / LOOK_BACK_YAW;
    anchor.position.set(eye[0] - 0.12 * turn, eye[1], eye[2] + back + 0.1 * turn);
    anchor.rotation.set(THREE.MathUtils.degToRad(cockpit.pitch) * (1 - turn), headYaw.current, 0, "YXZ");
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
        <object3D ref={eyeAnchor} rotation={[THREE.MathUtils.degToRad(cockpit.pitch), 0, 0, "YXZ"]} />
        <CockpitParts ck={ck} />
      </group>
    </>
  );
}
