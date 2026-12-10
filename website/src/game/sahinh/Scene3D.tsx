// Cảnh 3D sân sa hình – camera bám SAU LƯNG XE như game đua (người dùng chốt 19/10). Mô phỏng chạy ở trang (bước cố
// định); cảnh này chỉ ĐỌC trạng thái xe mỗi khung hình để vẽ. Hệ toạ độ: sân (x đông, y bắc) → three (x, z = −y).
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { easing } from "maath";
import * as THREE from "three";
import { AIDS, COCKPIT_LEAN, STEP_DT, VISUAL_LEAN } from "./config";
import type { Course, Pt } from "./course";
import { predictPath } from "./physics";
import { RIDER_LAYER, WHEEL_RADIUS, buildMotorbike } from "./bikeModel";
import { useSkin } from "../skins/store";
import { CockpitParts, updateCockpitDash, useMotorbikeCockpit, type MotorbikeCockpit } from "../drive/MotorbikeRig";
import { MOTORBIKE_COCKPIT } from "../drive/cockpit";
import { renderMirrors } from "../drive/rigShared";
import type { SaSession } from "./session";
import { SceneLights } from "../components/SafeCanvas";
import { buildCenterLayout } from "./centerLayout";
import { CenterScene } from "./CenterScene";
import { trailerDuration, trailerPose, trailerShots, type Shot } from "./trailer";
import type { SaQuality } from "./quality";
import { useTx } from "@/i18n/tx";

const Y = { lane: 0.004, line: 0.008, arrow: 0.01 };

/** Dải phẳng (vạch sơn) dọc đường gấp khúc. */
function ribbon(lines: Pt[][], width: number, y: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const h = width / 2;
  for (const pl of lines)
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1];
      const b = pl[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = (-dy / len) * h;
      const ny = (dx / len) * h;
      // kéo dài nhẹ hai đầu để các đoạn nối liền
      const ex = (dx / len) * h;
      const ey = (dy / len) * h;
      const p = [
        [a.x - ex + nx, a.y - ey + ny],
        [a.x - ex - nx, a.y - ey - ny],
        [b.x + ex + nx, b.y + ey + ny],
        [b.x + ex - nx, b.y + ey - ny],
      ].map(([x, yy]) => [x, y, -yy]);
      pos.push(...p[0], ...p[1], ...p[2], ...p[2], ...p[1], ...p[3]);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function rectOutline(r: { minX: number; minY: number; maxX: number; maxY: number }): Pt[][] {
  return [
    [
      { x: r.minX, y: r.minY },
      { x: r.maxX, y: r.minY },
      { x: r.maxX, y: r.maxY },
      { x: r.minX, y: r.maxY },
      { x: r.minX, y: r.minY },
    ],
  ];
}

/** Mũi tên phẳng chỉ hướng dọc lộ trình. */
function routeArrows(route: Pt[], every = 2.2): THREE.BufferGeometry {
  const pos: number[] = [];
  let acc = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    acc += d;
    if (acc < every || d < 1e-6) continue;
    acc = 0;
    const ux = (b.x - a.x) / d;
    const uy = (b.y - a.y) / d;
    const tip = [b.x + ux * 0.3, b.y + uy * 0.3];
    const l = [b.x - ux * 0.2 - uy * 0.22, b.y - uy * 0.2 + ux * 0.22];
    const r = [b.x - ux * 0.2 + uy * 0.22, b.y - uy * 0.2 - ux * 0.22];
    for (const p of [tip, r, l]) pos.push(p[0], Y.arrow, -p[1]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Biển chữ dạng sprite (vẽ bằng canvas, không chèn phần tử trang web – gỡ cảnh an toàn). */
function labelSprite(text: string): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.font = "bold 56px 'Be Vietnam Pro', Arial, sans-serif";
  const w = Math.min(500, ctx.measureText(text).width + 48);
  ctx.fillStyle = "rgba(31,42,68,0.9)";
  ctx.beginPath();
  ctx.roundRect((512 - w) / 2, 14, w, 100, 28);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
  sp.scale.set(2.6, 0.65, 1);
  return sp;
}

function CourseMeshes({ course, camMode }: { course: Course; camMode: MutableRefObject<CamMode> }) {
  const tx = useTx("saHinh");
  const geo = useMemo(() => {
    const p = course.pavement;
    const surfaces = course.surfaces.map((s) => {
      if (s.kind === "rect") {
        const g = new THREE.PlaneGeometry(s.rect.maxX - s.rect.minX, s.rect.maxY - s.rect.minY);
        g.rotateX(-Math.PI / 2);
        g.translate((s.rect.minX + s.rect.maxX) / 2, Y.lane, -(s.rect.minY + s.rect.maxY) / 2);
        return { g, bumps: !!s.bumps };
      }
      const g = new THREE.RingGeometry(s.r0, s.r1, 180);
      g.rotateX(-Math.PI / 2);
      g.translate(s.cx, Y.lane, -s.cy);
      return { g, bumps: false };
    });
    const pave = new THREE.PlaneGeometry(p.maxX - p.minX, p.maxY - p.minY);
    pave.rotateX(-Math.PI / 2);
    pave.translate((p.minX + p.maxX) / 2, 0, -(p.minY + p.maxY) / 2);
    const strips = course.bumpStrips.map((r) => {
      const g = new THREE.BoxGeometry(r.maxX - r.minX, 0.05, r.maxY - r.minY);
      g.translate((r.minX + r.maxX) / 2, 0.025, -(r.minY + r.maxY) / 2);
      return g;
    });
    return {
      pave,
      surfaces,
      strips,
      lines: ribbon(course.lines, course.lineHalf * 2, Y.line),
      obstacles: ribbon(course.obstacles, 0.16, Y.line + 0.001),
      marks: ribbon(course.marks, 0.25, Y.line),
      startBox: ribbon(rectOutline(course.start), 0.1, Y.line),
      finishBox: ribbon(rectOutline(course.finish), 0.1, Y.line),
      arrows: routeArrows(course.route),
      labels: course.labels.map((l) => {
        const sp = labelSprite(tx(l.text));
        sp.position.set(l.x, 2.3, -l.y);
        return sp;
      }),
    };
  }, [course, tx]);

  // biển tên bài mờ dần rồi ẩn khi camera tới gần (đi sát qua biển không bị che kín màn hình); ngồi trong phòng giám
  // khảo thì ẩn hết (biển gợi ý chỉ cho thí sinh)
  useFrame(({ camera }) => {
    const hideAll = camMode.current === "giamkhao" || camMode.current === "intro";
    for (const sp of geo.labels) {
      if (hideAll) {
        sp.visible = false;
        continue;
      }
      const d = camera.position.distanceTo(sp.position);
      const o = Math.max(0, Math.min(1, (d - 3) / 4));
      sp.material.opacity = o;
      sp.visible = o > 0.02;
    }
  });

  useEffect(
    () => () => {
      geo.pave.dispose();
      for (const s of geo.surfaces) s.g.dispose();
      for (const s of geo.strips) s.dispose();
      for (const k of ["lines", "obstacles", "marks", "startBox", "finishBox", "arrows"] as const) geo[k].dispose();
      for (const sp of geo.labels) {
        sp.material.map?.dispose();
        sp.material.dispose();
      }
    },
    [geo],
  );

  return (
    <group>
      {/* sân bê tông sáng, làn chạy sẫm hơn chút, vạch giới hạn vàng – như ảnh trung tâm người dùng gửi 22/10 */}
      <mesh geometry={geo.pave} receiveShadow>
        <meshStandardMaterial color="#B4B1A9" />
      </mesh>
      {geo.surfaces.map((s, i) => (
        <mesh key={i} geometry={s.g} receiveShadow>
          <meshStandardMaterial color={s.bumps ? "#9A958B" : "#A6A299"} />
        </mesh>
      ))}
      {geo.strips.map((g, i) => (
        <mesh key={i} geometry={g} castShadow receiveShadow>
          <meshStandardMaterial color="#8A6A3A" />
        </mesh>
      ))}
      <mesh geometry={geo.lines}>
        <meshStandardMaterial color="#F2B705" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.obstacles}>
        <meshStandardMaterial color="#E63946" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.marks}>
        <meshStandardMaterial color="#2BA84A" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.startBox}>
        <meshStandardMaterial color="#FFFFFF" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.finishBox}>
        <meshStandardMaterial color="#2BA84A" side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geo.arrows}>
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      {geo.labels.map((sp) => (
        <primitive key={sp.uuid} object={sp} />
      ))}
    </group>
  );
}

/**
 * Góc nhìn 3D: "pov" = góc nhìn thứ nhất (mắt người lái) + màn thu nhỏ góc thứ ba; "sau" = sau lưng xe;
 * "giamkhao" = ngồi trong chốt giám khảo nhìn ra sân, mắt dõi theo xe (ảnh 1–2 người dùng gửi)
 */
export type CamMode = "pov" | "sau" | "giamkhao" | "intro";

/** Trạng thái trailer mở đầu: trang đặt playing (cảnh đã vẽ xong), cảnh đẩy t và báo done khi hết */
/** Trang bị của thí sinh (bước chuẩn bị) – hoạt ảnh trên người lái / gương ở góc nhìn thứ ba */
export interface RiderKit {
  helmet: boolean;
  strap: boolean;
  mirrorL: boolean;
  mirrorR: boolean;
}

export interface IntroState {
  t: number;
  playing: boolean;
  done: boolean;
}

/** Khung màn thu nhỏ góc nhìn thứ ba (px CSS) – trang vẽ viền DOM đúng chỗ này */
export const pipRect = (w: number, h: number) => {
  const pw = Math.round(Math.min(280, w * 0.24));
  const ph = Math.round(pw * 0.58);
  return { x: w - pw - 8, top: 64, w: pw, h: ph, glY: h - 64 - ph };
};

const lerpAngle = (a: number, b: number, t: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

/** Tư thế xe để VẼ: nội suy giữa bước mô phỏng trước và bước cuối (hết giật khi màn hình vẽ nhanh / chậm hơn 60 bước/giây). */
function renderPose(s: SaSession) {
  const k = Math.max(0, Math.min(1, s.renderAlpha));
  const p = s.prevPose;
  const b = s.bike;
  return {
    x: p.x + (b.x - p.x) * k,
    y: p.y + (b.y - p.y) * k,
    heading: lerpAngle(p.heading, b.heading, k),
    lean: p.lean + (b.lean - p.lean) * k,
  };
}

function Bike({
  session,
  reducedMotion,
  camMode,
  pip,
  mirrorsRef,
  bikeNo,
  examEye,
  mirrorRes,
  kit,
}: {
  session: MutableRefObject<SaSession | null>;
  reducedMotion: boolean;
  camMode: MutableRefObject<CamMode>;
  pip: MutableRefObject<THREE.PerspectiveCamera | null>;
  mirrorsRef: MutableRefObject<MirrorSet | null>;
  /** Số xe sát hạch (vòng số trên thân, biển số) */
  bikeNo: number;
  /** Mắt giám khảo trong chốt (góc nhìn "Phòng giám khảo") */
  examEye: { x: number; y: number; h: number };
  /** Độ phân giải mỗi gương (theo chất lượng hình) */
  mirrorRes: number;
  /** Trang bị (mũ, quai, gương đã chỉnh) */
  kit: MutableRefObject<RiderKit>;
}) {
  // xe thi trắng có vòng số xanh, thí sinh đội mũ trắng – như ảnh trung tâm người dùng gửi 22/10
  // màu xe + mũ theo giao diện xe "xe-thi-a1" (quản trị đổi được; mặc định xe trắng, mũ trắng)
  const skin = useSkin("xe-thi-a1");
  const rig = useMemo(() => buildMotorbike({ paint: skin.colors.paint, helmet: skin.colors.helmet, number: bikeNo }), [bikeNo, skin]);
  const { camera, size } = useThree();
  // Góc nhìn thứ nhất: dùng lại buồng lái + gương chiếu hậu thật của chế độ Lái xe máy (người dùng góp ý 19/10)
  const ck = useMotorbikeCockpit(MOTORBIKE_COCKPIT, mirrorRes, { paint: "#F2F3EF" });
  const ckRoot = useRef<THREE.Group>(null);
  const ckLean = useRef<THREE.Group>(null);
  const ckFrame = useRef<THREE.Group>(null);
  const eyeAnchor = useRef<THREE.Object3D>(null);
  const portrait = size.width < size.height;
  const povFov = useMemo(() => {
    const c = MOTORBIKE_COCKPIT;
    const aspect = size.width / Math.max(size.height, 1);
    const needV = (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(c.minHFov) / 2) / aspect) * 180) / Math.PI;
    return Math.min(Math.max(c.fov, needV), 100);
  }, [size.width, size.height]);
  useEffect(() => {
    mirrorsRef.current = { group: ckFrame.current, views: ck.views };
    return () => {
      mirrorsRef.current = null;
    };
  }, [ck.views, mirrorsRef]);
  useLayoutEffect(() => {
    // buồng lái chỉ camera chính góc nhìn thứ nhất thấy (màn thu nhỏ và gương không vẽ)
    ckRoot.current?.traverse((o) => o.layers.set(COCKPIT_LAYER));
  });
  const spin = useRef(0);
  const yaw = useRef(0);
  const steerVis = useRef(0);
  const chase = useRef({ pos: new THREE.Vector3(), look: new THREE.Vector3(), init: false });
  const examLook = useRef({ v: new THREE.Vector3(), init: false });
  const headYaw = useRef(0);
  const orbit = useRef(0);
  const mirrorAdj = useRef({ l: 0, r: 0 });
  const pipCam = useMemo(() => {
    const c = new THREE.PerspectiveCamera(55, 1.7, 0.3, 300);
    c.layers.enable(RIDER_LAYER);
    return c;
  }, []);
  const tmp = useMemo(() => ({ look: new THREE.Vector3(), pos: new THREE.Vector3(), scale: new THREE.Vector3() }), []);

  useEffect(() => {
    pip.current = pipCam;
    return () => {
      pip.current = null;
      rig.dispose();
    };
  }, [rig, pip, pipCam]);

  useFrame((_, dt) => {
    const s = session.current;
    if (!s) return;
    const b = s.bike;
    const pose = renderPose(s);
    rig.root.position.set(pose.x, 0, -pose.y);
    rig.root.rotation.y = -pose.heading;
    // xe nghiêng khi vào cua (theo mô hình chuyển động); chòng chành khi gần mất thăng bằng; đổ xe nằm nghiêng
    const wob = reducedMotion ? 0 : b.risk * 0.06 * Math.sin(s.t * 9);
    rig.lean.rotation.z = b.fallen ? -1.25 : -pose.lean * VISUAL_LEAN + wob;
    // bánh xe quay theo tốc độ; tay lái quay theo lệnh lái (minh hoạ)
    spin.current -= (b.v / WHEEL_RADIUS) * dt;
    rig.rearWheel.rotation.x = spin.current;
    rig.frontWheel.rotation.x = 0.45 + spin.current;
    steerVis.current += ((s.last?.steer ?? 0) * 0.28 - steerVis.current) * Math.min(1, dt * 8);
    rig.steer.rotation.y = -steerVis.current;
    // đèn: pha sáng khi nổ máy, phanh sáng khi phanh, xi nhan nhấp nháy (cả lúc chờ hiệu lệnh – mô phỏng chưa chạy)
    const started = s.steps > 0;
    const blink = (started ? s.t : performance.now() / 1000) % 0.66 < 0.33;
    const sigNow = started ? s.signal : s.previewSignal;
    rig.head.emissiveIntensity = s.engineOn ? 1.6 : 0;
    rig.brake.emissiveIntensity = (s.last?.frontBrake ?? 0) > 0 || (s.last?.rearBrake ?? 0) > 0 ? 2.2 : s.engineOn ? 0.35 : 0;
    rig.signalL.emissiveIntensity = sigNow === "left" && blink ? 2.5 : 0;
    rig.signalR.emissiveIntensity = sigNow === "right" && blink ? 2.5 : 0;
    // trang bị: chưa đội mũ thì thấy tóc; cài quai; gương lệch cho tới khi chỉnh
    const k = kit.current;
    if (rig.helmet) rig.helmet.visible = k.helmet;
    if (rig.hair) rig.hair.visible = !k.helmet;
    if (rig.strap) rig.strap.visible = k.helmet && k.strap;
    const ma = mirrorAdj.current;
    ma.l += ((k.mirrorL ? 1 : 0) - ma.l) * Math.min(1, dt * 4);
    ma.r += ((k.mirrorR ? 1 : 0) - ma.r) * Math.min(1, dt * 4);
    rig.mirrorL.rotation.set(-0.35 * (1 - ma.l), 0.7 * (1 - ma.l), 0);
    rig.mirrorR.rotation.set(-0.35 * (1 - ma.r), -0.7 * (1 - ma.r), 0);
    // ngoái đầu: người lái quay đầu sang bên (thấy ở góc nhìn thứ ba)
    const lookSide = s.looking;
    const wantYaw = lookSide === "left" ? 1.25 : lookSide === "right" ? -1.25 : 0;
    headYaw.current += (wantYaw - headYaw.current) * Math.min(1, dt * 9);
    if (rig.riderHead) rig.riderHead.rotation.y = headYaw.current;

    const dirX = Math.sin(pose.heading);
    const dirZ = -Math.cos(pose.heading);
    const look = s.looking;
    rig.root.updateMatrixWorld(true);

    // ---- GÓC NHÌN THỨ NHẤT: buồng lái của chế độ Lái xe (tay lái, đồng hồ, 2 gương thật) gắn chặt vào xe ----
    const kr = ckRoot.current;
    const kl = ckLean.current;
    const anchor = eyeAnchor.current;
    if (kr && kl) {
      kr.position.copy(rig.root.position);
      kr.rotation.y = rig.root.rotation.y;
      // buồng lái nghiêng theo xe nhưng nhẹ hơn (nghiêng đủ thì chóng mặt) – config.ts COCKPIT_LEAN
      kl.rotation.z = reducedMotion ? 0 : b.fallen ? -0.6 : -pose.lean * COCKPIT_LEAN + wob * 0.3;
      updateCockpitDash(ck, b.v * 3.6, sigNow, blink);
    }
    // trailer mở đầu / màn chuẩn bị: máy quay do IntroCam điều khiển – thấy cả xe + thí sinh
    if (camMode.current === "intro") {
      camera.layers.enable(RIDER_LAYER);
      camera.layers.disable(COCKPIT_LAYER);
      return;
    }
    if (camMode.current === "pov" && kr && anchor) {
      if (camera instanceof THREE.PerspectiveCamera && (camera.near !== 0.05 || camera.fov !== povFov)) {
        camera.near = 0.05;
        camera.fov = povFov;
        camera.updateProjectionMatrix();
      }
      // quay đầu: ngoái trái / phải ~145° khi đứng yên; bình thường hơi nhìn theo khúc cua sắp tới (mượt, tối đa ±12°)
      const ahead = s.tracker.pointAhead(5);
      const ax = ahead.x - pose.x;
      const ay = ahead.y - pose.y;
      const want = Math.atan2(ax, ay) - pose.heading;
      const toward = Math.max(-0.35, Math.min(0.35, Math.atan2(Math.sin(want), Math.cos(want)))) * Math.min(1, Math.hypot(ax, ay) / 3);
      const target = look ? (look === "left" ? -2.5 : 2.5) : toward * 0.6;
      if (reducedMotion) yaw.current = target;
      else easing.dampAngle(yaw, "current", target, look ? 0.12 : 0.35, dt);
      const e = MOTORBIKE_COCKPIT.eye;
      anchor.position.set(e[0], e[1], e[2] + (portrait ? MOTORBIKE_COCKPIT.portraitBack : 0));
      anchor.rotation.set(THREE.MathUtils.degToRad(MOTORBIKE_COCKPIT.pitch), -yaw.current, 0, "YXZ");
      kr.updateMatrixWorld(true);
      anchor.matrixWorld.decompose(camera.position, camera.quaternion, tmp.scale);
      camera.updateMatrixWorld(true);
      camera.layers.enable(COCKPIT_LAYER);
    } else if (camMode.current === "giamkhao") {
      // ngồi sau bàn trong chốt giám khảo, mắt dõi theo xe (mượt)
      if (camera instanceof THREE.PerspectiveCamera && (camera.near !== 0.1 || camera.fov !== 55)) {
        camera.near = 0.1;
        camera.fov = 55;
        camera.updateProjectionMatrix();
      }
      camera.up.set(0, 1, 0);
      camera.layers.disable(COCKPIT_LAYER);
      camera.position.set(examEye.x, examEye.h, -examEye.y);
      tmp.look.set(pose.x, 0.8, -pose.y);
      const el = examLook.current;
      if (!el.init || reducedMotion) {
        el.v.copy(tmp.look);
        el.init = true;
      } else easing.damp3(el.v, tmp.look, 0.35, dt);
      camera.lookAt(el.v);
    } else {
      if (camera instanceof THREE.PerspectiveCamera && camera.near !== 0.3) {
        camera.near = 0.3;
        camera.fov = 60;
        camera.updateProjectionMatrix();
      }
      camera.up.set(0, 1, 0);
      camera.layers.disable(COCKPIT_LAYER);
    }

    // ---- GÓC NHÌN THỨ BA (màn thu nhỏ khi "pov"; màn chính khi "sau"): sau lưng xe, mượt ----
    const c = chase.current;
    // màn thu nhỏ: gần hơn để thấy rõ xe + người lái; màn chính "sau lưng": xa hơn để thấy đường
    const back = camMode.current === "sau" ? 4.6 : 3.0;
    // ngoái đầu: máy quay lượn sang bên đang ngoái để thấy mặt người lái
    const wantOrbit = look === "left" ? 1.0 : look === "right" ? -1.0 : 0;
    orbit.current += (wantOrbit - orbit.current) * Math.min(1, dt * 5);
    const oc = Math.cos(orbit.current);
    const os = Math.sin(orbit.current);
    const bx = dirX * oc - dirZ * os;
    const bz = dirX * os + dirZ * oc;
    tmp.pos.set(pose.x - bx * back, camMode.current === "sau" ? 2.5 : 1.9, -pose.y - bz * back);
    tmp.look.set(pose.x + dirX * 2.5, 0.6, -pose.y + dirZ * 2.5);
    if (!c.init || reducedMotion) {
      c.pos.copy(tmp.pos);
      c.look.copy(tmp.look);
      c.init = true;
    } else {
      easing.damp3(c.pos, tmp.pos, 0.2, dt);
      easing.damp3(c.look, tmp.look, 0.2, dt);
    }
    const third = camMode.current === "sau" ? camera : pipCam;
    third.position.copy(c.pos);
    third.lookAt(c.look);
    // màn chính "sau lưng" / "phòng giám khảo" cũng thấy xe + người lái
    if (camMode.current !== "pov") camera.layers.enable(RIDER_LAYER);
    else camera.layers.disable(RIDER_LAYER);
  });

  return (
    <>
      <primitive object={rig.root} />
      <group ref={ckRoot}>
        <group ref={ckLean}>
          <group ref={ckFrame} position={[0, 0, rig.eye.z - MOTORBIKE_COCKPIT.eye[2]]}>
            <object3D ref={eyeAnchor} />
            <CockpitParts ck={ck} />
          </group>
        </group>
      </group>
    </>
  );
}

/** Lớp chỉ camera chính góc nhìn thứ nhất thấy: buồng lái (tay lái, đồng hồ, gương). */
const COCKPIT_LAYER = 2;

interface MirrorSet {
  group: THREE.Object3D | null;
  views: MotorbikeCockpit["views"];
}

/** Vẽ màn chính + màn thu nhỏ góc nhìn thứ ba (cắt khung bằng scissor) – thay vòng vẽ mặc định của R3F. */
function Renderer({
  pip,
  camMode,
  showPip,
  mirrorsRef,
  mirrorsPerFrame,
}: {
  pip: MutableRefObject<THREE.PerspectiveCamera | null>;
  camMode: MutableRefObject<CamMode>;
  showPip: boolean;
  mirrorsRef: MutableRefObject<MirrorSet | null>;
  /** Số gương vẽ lại mỗi khung hình (máy yếu: 1 – hai gương thay phiên) */
  mirrorsPerFrame: number;
}) {
  const mirrorTurn = useRef(0);
  useFrame(({ gl, scene, camera, size }) => {
    const ms = mirrorsRef.current;
    if (camMode.current === "pov" && ms?.group) {
      // gương chiếu hậu: vẽ cảnh phía sau bằng camera gương (không tính lại bóng đổ)
      const shadowAuto = gl.shadowMap.autoUpdate;
      gl.shadowMap.autoUpdate = false;
      mirrorTurn.current = renderMirrors(gl, scene, ms.group, ms.views, mirrorsPerFrame, mirrorTurn.current);
      gl.shadowMap.autoUpdate = shadowAuto;
    }
    gl.setScissorTest(false);
    gl.setViewport(0, 0, size.width, size.height);
    gl.autoClear = true;
    gl.render(scene, camera);
    const pc = pip.current;
    if (!showPip || !pc || camMode.current !== "pov") return;
    const r = pipRect(size.width, size.height);
    pc.aspect = r.w / r.h;
    pc.updateProjectionMatrix();
    const shadowAuto = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false; // bóng đổ đã tính cho màn chính – không tính lại
    gl.setScissorTest(true);
    gl.setScissor(r.x, r.glY, r.w, r.h);
    gl.setViewport(r.x, r.glY, r.w, r.h);
    gl.autoClear = false;
    gl.clear(true, true, false);
    gl.render(scene, pc);
    gl.setScissorTest(false);
    gl.setViewport(0, 0, size.width, size.height);
    gl.autoClear = true;
    gl.shadowMap.autoUpdate = shadowAuto;
  }, 1);
  return null;
}

export interface AidFlags {
  /** Vệt chỉ hướng trắng mờ trên mặt sân: đoạn lộ trình ~15 m phía trước xe (cả khi đứng yên) */
  guide: boolean;
  predict: boolean;
  ideal: boolean;
  nearLine: boolean;
}

const PRED_N = Math.round(AIDS.predictSec / AIDS.predictStep) + 1;
/** Số điểm lộ trình của vệt chỉ hướng (lộ trình lấy mẫu 0,5 m → ~15 m) */
const GUIDE_N = 31;

/** Ghi dải phẳng rộng 2h dọc các điểm vào bộ đệm vị trí (n điểm → n − 1 đoạn × 6 đỉnh). */
function fillRibbon(arr: THREE.BufferAttribute, at: (i: number) => Pt, n: number, h: number, y: number) {
  let o = 0;
  for (let i = 1; i < n; i++) {
    const a = at(i - 1);
    const c = at(i);
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * h;
    const ny = (dx / len) * h;
    const q = [
      [a.x + nx, a.y + ny],
      [a.x - nx, a.y - ny],
      [c.x + nx, c.y + ny],
      [c.x - nx, c.y - ny],
    ];
    for (const k of [0, 1, 2, 2, 1, 3]) arr.setXYZ(o++, q[k][0], y, -q[k][1]);
  }
  arr.needsUpdate = true;
}

/** Hỗ trợ canh vạch trong cảnh 3D: đường dự đoán, vệt đường lý tưởng, mép vạch sáng khi bánh xe tới gần. */
function Aids({ session, course, flags }: { session: MutableRefObject<SaSession | null>; course: Course; flags: AidFlags }) {
  const ideal = useMemo(() => ribbon([course.route], 0.32, Y.line - 0.001), [course]);
  const pred = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((PRED_N - 1) * 6 * 3), 3));
    return g;
  }, []);
  const guide = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((GUIDE_N - 1) * 6 * 3), 3));
    return g;
  }, []);
  const glowL = useRef<THREE.Mesh>(null);
  const glowR = useRef<THREE.Mesh>(null);
  useEffect(
    () => () => {
      ideal.dispose();
      pred.dispose();
      guide.dispose();
    },
    [ideal, pred, guide],
  );

  useFrame(() => {
    const s = session.current;
    if (!s) return;
    const b = s.bike;
    if (flags.guide) {
      const r = course.route;
      const i0 = s.tracker.idx;
      fillRibbon(guide.getAttribute("position") as THREE.BufferAttribute, (i) => r[Math.min(r.length - 1, i0 + i)], GUIDE_N, 0.16, Y.arrow + 0.001);
    }
    if (flags.predict && s.last) {
      const pts = predictPath(b, s.last, AIDS.predictSec, AIDS.predictStep, STEP_DT, s.params);
      fillRibbon(pred.getAttribute("position") as THREE.BufferAttribute, (i) => pts[Math.min(i, pts.length - 1)], PRED_N, 0.18, Y.arrow + 0.002);
      pred.computeBoundingSphere();
    }
    if (flags.nearLine && s.clearance) {
      const c = s.clearance;
      for (const [ref, gap, at] of [
        [glowL, c.left, c.leftAt],
        [glowR, c.right, c.rightAt],
      ] as const) {
        const m = ref.current;
        if (!m) continue;
        const show = at !== null && gap < AIDS.nearLineWarn;
        m.visible = show;
        if (show && at) {
          m.position.set(at.x, Y.line + 0.003, -at.y);
          (m.material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.6 * (1 - gap / AIDS.nearLineWarn);
        }
      }
    }
  });

  return (
    <group>
      {flags.ideal && (
        <mesh geometry={ideal}>
          <meshBasicMaterial color="#2BA84A" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {flags.guide && (
        <mesh geometry={guide} frustumCulled={false}>
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {flags.predict && (
        <mesh geometry={pred} frustumCulled={false}>
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {flags.nearLine &&
        [glowL, glowR].map((r, i) => (
          <mesh key={i} ref={r} rotation-x={-Math.PI / 2} visible={false}>
            <circleGeometry args={[0.35, 24]} />
            <meshBasicMaterial color="#E5383B" transparent opacity={0.8} depthWrite={false} />
          </mesh>
        ))}
    </group>
  );
}

/** Máy quay trailer: bay theo các cảnh (trailer.ts); sương mù kéo xa ra khi bay cao, trả lại khi hết trailer. */
function IntroCam({ camMode, shots, intro, speed }: { camMode: MutableRefObject<CamMode>; shots: Shot[]; intro: MutableRefObject<IntroState>; speed: number }) {
  const { camera, scene } = useThree();
  const saved = useRef<{ near: number; far: number } | null>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  const dur = trailerDuration(shots);
  useFrame((_, dt) => {
    const fog = scene.fog instanceof THREE.Fog ? scene.fog : null;
    if (camMode.current !== "intro") {
      if (saved.current && fog) {
        fog.near = saved.current.near;
        fog.far = saved.current.far;
      }
      saved.current = null;
      return;
    }
    if (fog && !saved.current) {
      saved.current = { near: fog.near, far: fog.far };
      fog.near = 140;
      fog.far = 460;
    }
    const st = intro.current;
    if (st.playing && !st.done) st.t = Math.min(dur, st.t + Math.min(dt, 0.1) * speed);
    if (st.t >= dur) st.done = true;
    if (st.done) st.t = dur; // bỏ qua trailer: nhảy tới cảnh cuối (thí sinh trước chốt giám khảo)
    const p = trailerPose(shots, st.t);
    if (camera instanceof THREE.PerspectiveCamera && (camera.fov !== 55 || camera.near !== 0.3)) {
      camera.fov = 55;
      camera.near = 0.3;
      camera.updateProjectionMatrix();
    }
    camera.up.set(0, 1, 0);
    camera.position.set(p.pos[0], p.pos[2], -p.pos[1]);
    look.set(p.look[0], p.look[2], -p.look[1]);
    camera.lookAt(look);
  });
  return null;
}

/** Dựng sẵn shader một lần rồi báo "sẵn sàng" sau khi đã vẽ được vài khung hình – trang chờ tới đó mới đếm ngược. */
function ReadySignal({ onReady }: { onReady?: () => void }) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const done = useRef(false);
  useEffect(() => {
    try {
      gl.compile(scene, camera);
    } catch {
      /* không bắt buộc */
    }
  }, [gl, scene, camera]);
  useFrame(() => {
    frames.current += 1;
    if (!done.current && frames.current >= 3) {
      done.current = true;
      onReady?.();
    }
  });
  return null;
}

export function SaScene3D({
  session,
  course,
  reducedMotion,
  onReady,
  camMode,
  aids,
  showPip,
  bib,
  lite,
  intro,
  quality,
  kit,
}: {
  session: MutableRefObject<SaSession | null>;
  course: Course;
  reducedMotion: boolean;
  onReady?: () => void;
  camMode: MutableRefObject<CamMode>;
  aids: AidFlags;
  showPip: boolean;
  /** Số báo danh + số xe của lượt thi */
  bib: { so: string; xe: number };
  /** Máy yếu: khu sát hạch bỏ bớt chi tiết */
  lite: boolean;
  /** Trạng thái trailer mở đầu (camMode "intro") */
  intro: MutableRefObject<IntroState>;
  /** Chất lượng hình (gương, trailer) */
  quality: SaQuality;
  /** Trang bị của thí sinh (hoạt ảnh bước chuẩn bị) */
  kit: MutableRefObject<RiderKit>;
}) {
  const pip = useRef<THREE.PerspectiveCamera | null>(null);
  const mirrorsRef = useRef<MirrorSet | null>(null);
  const layout = useMemo(() => buildCenterLayout(course), [course]);
  const shots = useMemo(() => trailerShots(course, layout), [course, layout]);
  const cx = (course.pavement.minX + course.pavement.maxX) / 2;
  const cy = (course.pavement.minY + course.pavement.maxY) / 2;
  return (
    <>
      <SceneLights target={[cx, 0, -cy]} />
      <CenterScene layout={layout} session={session} bib={bib} lite={lite} />
      <CourseMeshes course={course} camMode={camMode} />
      <Aids session={session} course={course} flags={aids} />
      <Bike
        session={session}
        reducedMotion={reducedMotion}
        camMode={camMode}
        pip={pip}
        mirrorsRef={mirrorsRef}
        bikeNo={bib.xe}
        examEye={layout.examinerEye}
        mirrorRes={quality.mirrorRes}
        kit={kit}
      />
      <IntroCam camMode={camMode} shots={shots} intro={intro} speed={quality.introSpeed} />
      <Renderer pip={pip} camMode={camMode} showPip={showPip} mirrorsRef={mirrorsRef} mirrorsPerFrame={quality.mirrorsPerFrame} />
      <ReadySignal onReady={onReady} />
    </>
  );
}
