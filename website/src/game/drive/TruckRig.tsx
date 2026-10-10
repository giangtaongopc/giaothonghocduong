// Vai tài xế container – góc nhìn từ ghế lái (đặc tả mục 4, 5).
//
// Cabin là MÔ HÌNH 3D gắn cùng nhóm với camera: táp-lô (mép trên chính là mép dưới kính chắn gió – che khuất
// xe máy sát đầu xe), 2 cột A, khung kính, cửa hai bên, vô lăng xoay theo góc lái thật của động học đầu kéo,
// đồng hồ tốc độ, đèn báo xi nhan. Hình học lấy đúng từ truckCabin.ts – cùng dữ liệu với isVisibleToDriver.
//
// 3 gương (2 gương lớn + 1 gương cầu lồi nhỏ bên phải) là 3 camera phụ vẽ vào render target, dán lên mặt gương
// đã lật ngang. Thân đầu kéo và rơ-moóc của chính xe nằm ở lớp chỉ-gương: từ ghế lái không thấy, trong gương
// thì thấy thành thùng xe – rơ-moóc cắt vào trong khi rẽ hiện rõ trong gương phải.
// Máy yếu: mỗi khung hình chỉ vẽ lại vài gương (thay phiên), gương nhỏ hơn (quality.ts).

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { angleDiff } from "../logic/geometry";
import { headingToRotY } from "../components/three-utils";
import type { PlayerState } from "../traffic/player";
import type { TrafficSim } from "../traffic/sim";
import { LAYER_MIRROR, LAYER_MIRROR_LIGHT, LAYER_MIRROR_ONLY } from "./layers";
import { flipHorizontally, makeMirrorCamera, mirrorAspect, mirrorFrame } from "./mirrorRig";
import type { QualitySettings } from "./quality";
import { cabinFov, type TruckCabinConfig } from "./truckCabin";
import { createModel } from "./vehicleModels";
import {
  arrowShape,
  BLINK_OFF,
  BLINK_ON,
  blinkOn,
  dialTexture,
  hudOf,
  needleAngleOf,
  renderMirrors,
  useDriveLights,
  usePerfMeter,
  useSimAdvance,
  type HudState,
  type MirrorView,
} from "./rigShared";
import { cabinGeometry, CLUSTER_TILT, clusterPos, STEERING_RATIO, WHEEL_TILT, wheelCenter, wheelGeometry } from "./cabinModel";

export interface TruckRigProps {
  sim: TrafficSim;
  player: PlayerState;
  /** Chép lệnh điều khiển vào mô phỏng mỗi khung hình (chế độ tự lái: không làm gì – lái hộ chạy theo bước). */
  drive: () => void;
  cabin: TruckCabinConfig;
  quality: QualitySettings;
  paused: boolean;
  reducedMotion: boolean;
  shakeFrom: number;
  onHud: (h: HudState) => void;
  onRouteEnd: () => void;
  onPerf?: (fps: number, calls: number) => void;
  countCalls?: boolean;
}

const tmpScale = new THREE.Vector3();
const TRACTOR_PAINT = "#FFC20E";
const TRAILER_PAINT = "#2D6CDF";

export function TruckRig({ sim, player, drive, cabin, quality, paused, reducedMotion, shakeFrom, onHud, onRouteEnd, onPerf, countCalls = false }: TruckRigProps) {
  const { gl, scene, camera, size } = useThree();
  const cab = useRef<THREE.Group>(null);
  const trailer = useRef<THREE.Group>(null);
  const eyeAnchor = useRef<THREE.Object3D>(null);
  const wheel = useRef<THREE.Group>(null);
  const needle = useRef<THREE.Group>(null);
  const lastHud = useRef(0);
  const routeEnded = useRef(false);
  const nextMirror = useRef(0);
  const { lights, follow } = useDriveLights(quality.shadows);
  const perf = usePerfMeter(onPerf, countCalls);
  useSimAdvance(sim, drive, paused);

  const cabinGeo = useMemo(() => cabinGeometry(cabin), [cabin]);
  const wheelGeo = useMemo(() => wheelGeometry(), []);
  const dial = useMemo(() => dialTexture(), []);
  const body = useMemo(() => ({ tractor: createModel("container"), trailer: createModel("trailer") }), []);
  const mats = useMemo(
    () => ({
      cabin: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 }),
      dial: new THREE.MeshBasicMaterial({ map: dial, toneMapped: false }),
      needle: new THREE.MeshBasicMaterial({ color: "#FF3B30", toneMapped: false }),
      blinkL: new THREE.MeshBasicMaterial({ color: BLINK_OFF, toneMapped: false }),
      blinkR: new THREE.MeshBasicMaterial({ color: BLINK_OFF, toneMapped: false }),
      tractorPaint: new THREE.MeshStandardMaterial({ vertexColors: true, color: TRACTOR_PAINT, roughness: 0.6 }),
      trailerPaint: new THREE.MeshStandardMaterial({ vertexColors: true, color: TRAILER_PAINT, roughness: 0.6 }),
      fixed: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }),
    }),
    [dial],
  );
  const small = useMemo(
    () => ({ l: arrowShape(-1, 0.018), r: arrowShape(1, 0.018), dial: new THREE.CircleGeometry(0.075, 40), needle: new THREE.BoxGeometry(0.006, 0.06, 0.002) }),
    [],
  );
  useEffect(
    () => () => {
      cabinGeo.dispose();
      wheelGeo.dispose();
      dial.dispose();
      for (const pair of Object.values(body)) {
        pair.paint.dispose();
        pair.fixed.dispose();
      }
      Object.values(mats).forEach((m) => m.dispose());
      Object.values(small).forEach((g) => g.dispose());
    },
    [cabinGeo, wheelGeo, dial, body, mats, small],
  );

  // 3 gương: render target theo tỉ lệ mặt gương; gương cầu lồi nhỏ hơn
  const res = quality.mirrorRes;
  const dims = cabin.mirrors.map((m, i) => {
    const a = mirrorAspect(m);
    const long = i === 2 ? Math.round(res * 0.75) : res;
    return a >= 1 ? [long, Math.round(long / a)] : [Math.round(long * a), long];
  });
  const fbo0 = useFBO(dims[0][0], dims[0][1], { samples: 0 });
  const fbo1 = useFBO(dims[1][0], dims[1][1], { samples: 0 });
  const fbo2 = useFBO(dims[2][0], dims[2][1], { samples: 0 });
  const mirrors = useMemo(() => {
    const fbos = [fbo0, fbo1, fbo2];
    return cabin.mirrors.map((m, i) => {
      const cam = makeMirrorCamera(m, cabin.eye);
      cam.layers.set(LAYER_MIRROR);
      cam.layers.enable(LAYER_MIRROR_LIGHT);
      cam.layers.enable(LAYER_MIRROR_ONLY);
      const f = mirrorFrame(m, cabin.eye);
      const fbo = fbos[i];
      flipHorizontally(fbo.texture);
      // Gương cầu lồi tối hơn một chút (phản xạ kém hơn gương phẳng)
      const mat = new THREE.MeshBasicMaterial({ map: fbo.texture, color: m.id === "convex" ? "#C9CDD4" : "#D9DDE3" });
      const [w, h] = m.size ?? [0.2, 0.3];
      const pos = new THREE.Vector3(...m.center).addScaledVector(f.normal, 0.002);
      const view: MirrorView = { cam, fbo, center: m.center, camQuat: f.camera };
      return { spec: m, view, mat, pos, quat: f.surface, geo: new THREE.PlaneGeometry(w, h) };
    });
  }, [cabin, fbo0, fbo1, fbo2]);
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

  useLayoutEffect(() => {
    camera.layers.enable(LAYER_MIRROR);
    camera.near = 0.05;
    camera.far = 320;
  }, [camera]);

  const portrait = size.width < size.height;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = cabinFov(cabin, size.width / Math.max(size.height, 1));
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, cabin]);

  useFrame((state) => {
    const g = cab.current;
    const anchor = eyeAnchor.current;
    const tr = trailer.current;
    if (!g || !anchor || !tr) return;
    const v = player.vehicle;
    const a = sim.alpha;
    const x = v.prev.x + (v.pose.x - v.prev.x) * a;
    const y = v.prev.y + (v.pose.y - v.prev.y) * a;
    const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * a;
    g.position.set(x, 0, -y);
    g.rotation.set(0, headingToRotY(h), 0);
    const kx = v.prev.kx + (v.pose.kx - v.prev.kx) * a;
    const ky = v.prev.ky + (v.pose.ky - v.prev.ky) * a;
    const th = v.prev.th + angleDiff(v.pose.th, v.prev.th) * a;
    tr.position.set(kx, 0, -ky);
    tr.rotation.set(0, headingToRotY(th), 0);

    // Mắt tài xế (rung nhẹ khi va chạm, trừ khi giảm chuyển động)
    const back = portrait ? cabin.portraitBack : 0;
    anchor.position.set(cabin.eye[0], cabin.eye[1], cabin.eye[2] + back);
    anchor.rotation.set(THREE.MathUtils.degToRad(cabin.pitch), -THREE.MathUtils.degToRad(portrait ? cabin.portraitYaw : cabin.yaw), 0, "YXZ");
    if (shakeFrom > 0 && !reducedMotion) {
      const k = Math.max(0, 1 - (performance.now() - shakeFrom) / 450);
      anchor.position.x += (Math.random() - 0.5) * 0.05 * k;
      anchor.position.y += (Math.random() - 0.5) * 0.04 * k;
    }
    g.updateMatrixWorld(true);
    tr.updateMatrixWorld(true);
    anchor.matrixWorld.decompose(camera.position, camera.quaternion, tmpScale);
    camera.updateMatrixWorld(true);

    // Vô lăng quay theo góc lái thật của bánh trước, kim đồng hồ, đèn báo xi nhan
    if (wheel.current && player.truck) wheel.current.rotation.z = player.truck.steer * STEERING_RATIO;
    if (needle.current) needle.current.rotation.z = -needleAngleOf(v.v * 3.6);
    const on = blinkOn(sim.time, reducedMotion);
    mats.blinkL.color.set(v.signal === "left" && on ? BLINK_ON : BLINK_OFF);
    mats.blinkR.color.set(v.signal === "right" && on ? BLINK_ON : BLINK_OFF);

    follow(x, y);
    perf.tick();
    nextMirror.current = renderMirrors(gl, scene, g, views, quality.mirrorsPerFrame, nextMirror.current);

    const ending = v.lane.next.length === 0 && v.s > v.lane.length - 18;
    if (ending && !routeEnded.current) onRouteEnd();
    routeEnded.current = ending;

    const now = state.clock.elapsedTime;
    if (now - lastHud.current > 0.12) {
      lastHud.current = now;
      onHud(hudOf(sim, v));
    }
  });

  const mirrorOnly = (o: THREE.Object3D | null) => o?.layers.set(LAYER_MIRROR_ONLY);
  const wc = wheelCenter(cabin);
  const cp = clusterPos(cabin);

  return (
    <>
      {lights}
      <group ref={cab}>
        <object3D ref={eyeAnchor} />
        <mesh geometry={cabinGeo} material={mats.cabin} />
        {/* Vô lăng: nghiêng về phía tài xế, quay quanh trục của chính nó */}
        <group position={wc} rotation={[WHEEL_TILT, 0, 0]}>
          <group ref={wheel}>
            <mesh geometry={wheelGeo} material={mats.cabin} />
          </group>
        </group>
        {/* Đồng hồ tốc độ + đèn báo xi nhan trên cụm đồng hồ */}
        <group position={[cp[0], cp[1], cp[2] + 0.035]} rotation={[CLUSTER_TILT, 0, 0]}>
          <mesh geometry={small.dial} material={mats.dial} />
          <group ref={needle} position={[0, 0, 0.002]}>
            <mesh geometry={small.needle} material={mats.needle} position={[0, 0.026, 0]} />
          </group>
          <mesh geometry={small.l} material={mats.blinkL} position={[-0.16, 0, 0.001]} />
          <mesh geometry={small.r} material={mats.blinkR} position={[0.16, 0, 0.001]} />
        </group>
        {mirrors.map((m) => (
          <mesh key={m.spec.id} geometry={m.geo} material={m.mat} position={m.pos} quaternion={m.quat} />
        ))}
        {/* Thân đầu kéo của chính xe: chỉ hiện trong gương */}
        <mesh ref={mirrorOnly} geometry={body.tractor.paint} material={mats.tractorPaint} />
        <mesh ref={mirrorOnly} geometry={body.tractor.fixed} material={mats.fixed} />
      </group>
      {/* Rơ-moóc của chính xe (gốc tại chốt kéo): chỉ hiện trong gương – thấy rõ đuôi xe cắt vào trong khi rẽ */}
      <group ref={trailer}>
        <mesh ref={mirrorOnly} geometry={body.trailer.paint} material={mats.trailerPaint} />
        <mesh ref={mirrorOnly} geometry={body.trailer.fixed} material={mats.fixed} />
      </group>
    </>
  );
}
