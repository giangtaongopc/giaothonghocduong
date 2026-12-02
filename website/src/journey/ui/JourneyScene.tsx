// Cảnh 3D "Hành trình đến trường": bản đồ từ OSM, dòng xe kiểu đồ chơi (ToyTraffic), đèn tín hiệu (SignalsView), người đi bộ,
// học sinh (đi bộ / xe đạp / xe đạp điện / ngồi trên xe máy, ô tô, xe buýt), camera góc nhìn thứ ba / thứ nhất. Cảnh tự tiến mô phỏng mỗi khung hình (useFrame).

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { headingToRotY } from "@/game/components/three-utils";
import { prefersReducedMotion } from "@/lib/webgl";
import { SignalsView } from "@/game/drive/SignalsView";
import { angleDiff } from "@/game/logic/geometry";
import { HEAVY } from "@/game/logic/heavy";
import { SeatRig, type SeatPose } from "@/game/levels/goc-nhin-da-tinh-huong/SeatRig";
import type { ViewLayout } from "@/game/levels/layout";
import { STANDARD_SETUP, visionTable, zonesForFile } from "@/game/vision/visionData";
import { MODE_SPECS, personOf } from "../vehicles";
import type { ShellEntry, ShellMode } from "../shells";
import { rampHeightAt, rampPolygon, type StreetKit } from "../kit/frontage";
import { asphaltTexture, concreteTexture, pavingTexture } from "../kit/textures";
import type { MapLayout, Tris } from "../layout";
import { heavyOf } from "../mistakes";
import { runBlend, type PlayerInput, type TravelMode } from "../player";
import type { JourneyRun } from "../world";
import { ToyCrowd } from "./ToyCrowd";
import { ToyTraffic } from "./ToyTraffic";
import { makeBlobMesh, setBlob } from "./blobShadow";
import { CarrierToy, PlayerBike } from "./ToyRiders";
import { makeToy } from "../chars/toy";
import { studentLook } from "../chars/looks";
import { SchoolGate } from "./SchoolGate";
import { LandmarkLabels, StreetKitView } from "./StreetKitView";
import { PodiumView } from "./PodiumView";
import { BusStopsView } from "./BusStopsView";
import { GuideRibbon, HomeMarker } from "./GuideView";
import { createWarmup, type Warmup } from "./warmup";

export type CameraView = "third" | "first";

interface Props {
  run: JourneyRun;
  layout: MapLayout;
  kit: StreetKit;
  /** Bóng đổ (máy đủ mạnh). */
  shadows: boolean;
  view: CameraView;
  input: { current: PlayerInput };
  /** Xe lớn cần tô vùng mù (lỗi vùng mù vừa xảy ra) – id xe và hạn hiển thị (giây thật, performance.now()/1000). */
  highlight: { current: { vehicle: number; until: number } | null };
  paused: boolean;
  /** Đồ họa nhẹ (máy yếu): tầm vẽ ngắn, sương gần hơn. */
  low?: boolean;
  /** Gọi một lần khi FPS dưới 30 kéo dài 2 giây – trang tự chuyển đồ họa nhẹ. */
  onSlow?: () => void;
  /** Cách đi hiện tại (đổi khi lên / xuống xe) – để dựng lại mô hình học sinh. */
  mode: TravelMode;
  /** Đang ngồi ở ghế lái xe lớn này (id xe mô phỏng) – camera ở mắt tài xế, gương chiếu hậu của xe đó. */
  cab?: number | null;
  /** Xe lớn đang ngồi không còn trong cảnh (đã đi xa / bị gỡ). */
  onCabGone?: () => void;
  /** Vỏ .glb của xe học sinh (models.json) – không có thì dùng xe đồ chơi. */
  shells?: Partial<Record<ShellMode, ShellEntry>>;
  /** Cảnh đã biên dịch xong shader và bắt đầu vẽ (trang ẩn màn chờ). */
  onReady?: () => void;
}

/** Vùng mù xe lớn vẽ thường trực trên mặt đường: tối đa bấy nhiêu xe gần học sinh nhất, trong bán kính (m). */
const ZONE_POOL = 4;
const ZONE_RANGE = 50;
/** Mỗi xe một lưới (gộp mọi mảnh vùng mù) → 1 lệnh vẽ / xe. */
const ZONE_PARTS = 1;
/** Toàn màn hình nhìn thấy (trò chơi không có bảng che) – khung gương cabin đặt ở mép dưới. */
const FULL_VIEW: ViewLayout = { wide: true, visibleX: 1, visibleY: 1, offset: { x: 0, y: 0 } };

/** Camera theo cách đi: độ cao mắt (góc nhìn 1), lùi sau / cao (góc nhìn 3), mắt lệch khỏi tâm xe (m, dọc xe – sang phải). */
/** Đáp xuống điểm xuất phát: tổng thời gian camera hạ xuống (s), lúc nhân vật bắt đầu rơi (s). */
const LAND_TIME = 2.6;
const LAND_DROP = 1.3;

const CAM: Record<string, { eye: number; back: number; up: number; seat: [number, number] }> = {
  // tự đi: tầm mắt, camera góc nhìn 3 theo bảng thông số phương tiện (vehicles.ts)
  ...Object.fromEntries(Object.values(MODE_SPECS).map((m) => [m.mode, { eye: m.eye, back: m.back, up: m.up, seat: [0, 0] as [number, number] }])),
  motorbike: { eye: 1.62, back: 6, up: 3, seat: [-0.66, 0.24] },
  car: { eye: 1.28, back: 8, up: 3.4, seat: [-0.6, 0.38] },
  bus: { eye: 2.35, back: 15, up: 6, seat: [0.5, 0.6] },
};

/** Mặt phẳng từ tam giác; uv = toạ độ thế giới / uvScale (ảnh vật liệu lặp theo mét). */
function flatGeometry(tris: Tris, y: number, uvScale = 0): THREE.BufferGeometry {
  const n = tris.length / 2;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = tris[i * 2];
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = -tris[i * 2 + 1];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  // tam giác có thể lật mặt (quạt, dải lệch) → tính pháp tuyến hướng lên cho mọi đỉnh
  const nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) nor[i * 3 + 1] = 1;
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  if (uvScale > 0) {
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      uv[i * 2] = tris[i * 2] / uvScale;
      uv[i * 2 + 1] = tris[i * 2 + 1] / uvScale;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  }
  return g;
}

/**
 * memo: giao diện (đồng hồ, khoảng cách) cập nhật 4 lần/giây không được kéo cảnh 3D dựng lại cây React – cảnh tự đọc mô phỏng
 * mỗi khung hình trong useFrame.
 */
export const JourneyScene = memo(function JourneyScene({
  run,
  layout,
  kit,
  shadows,
  view,
  input,
  highlight,
  paused,
  low = false,
  onSlow,
  mode,
  cab = null,
  onCabGone,
  shells,
  onReady,
}: Props) {
  const slow = useRef({ acc: 0, frames: 0, bad: 0, fired: false });
  const { camera, gl, scene } = useThree();
  // Khởi động không đứng hình (cảnh ẩn, trang hiện màn chờ – onReady): (1) dựng dần bộ đồ họa phố (StreetKitView, nhiều
  // khung hình); (2) vẽ nháp dần từng nhóm khối vào ảnh ẩn (warmup.ts) – shader được biên dịch, hình được tải lên GPU từng ít
  // một; (3) xong mới hiện cảnh, cho mô phỏng chạy và camera sà xuống.
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  const sceneReady = useRef(false);
  const alive = useRef(true);
  useLayoutEffect(() => {
    alive.current = true;
    sceneReady.current = false;
    scene.visible = false;
    return () => {
      alive.current = false;
      scene.visible = true;
    };
  }, [scene]);
  const warm = useRef<{ w: Warmup; t0: number } | null>(null);
  const onKitBuilt = useCallback(() => {
    warm.current = { w: createWarmup(scene), t0: performance.now() };
  }, [scene]);
  useEffect(() => () => warm.current?.w.dispose(), []);
  useFrame(() => {
    const q = warm.current;
    if (!q || sceneReady.current) return;
    // cảnh đang ẩn: bật tạm để vẽ nháp (đèn, sương mù, môi trường của cảnh), rồi ẩn lại
    scene.visible = true;
    const finished = q.w.step(gl, scene, camera);
    if (!finished || !alive.current) {
      scene.visible = false;
      return;
    }
    if (import.meta.env.DEV) console.info(`journey: vẽ nháp ${q.w.total} khối trong ${Math.round(performance.now() - q.t0)} ms`);
    sceneReady.current = true;
    readyRef.current?.();
  });
  // Bản dev: script đo hiệu năng đọc số lệnh vẽ / tam giác mỗi khung hình
  useEffect(() => {
    if (import.meta.env.DEV || import.meta.env.VITE_JOURNEY_DEBUG === "1") Object.assign(window, { __journeyGl: gl, __journeyScene: scene });
  }, [gl, scene]);
  const geo = useMemo(
    () => ({
      asphalt: flatGeometry(layout.asphalt, 0.02, 8),
      sidewalk: flatGeometry(layout.sidewalk, 0.16, 2),
      footway: flatGeometry(layout.footway, 0.165, 2),
      white: flatGeometry(layout.white, 0.035),
      yellow: flatGeometry(layout.yellow, 0.035),
      zebra: flatGeometry(layout.zebra, 0.04),
      park: flatGeometry(layout.park, 0.06),
      yard: flatGeometry(layout.schoolYard, 0.07),
      residential: flatGeometry(layout.residential, 0.006),
      civic: flatGeometry(layout.civic, 0.006),
      green: flatGeometry(layout.green, 0.01),
      water: flatGeometry(layout.water, 0.014),
    }),
    [layout],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);

  const tex = useMemo(() => {
    const ground = concreteTexture();
    // mặt đất là hình phẳng toạ độ mét (có khoét lỗ dốc hầm) → ảnh lặp mỗi 4 m
    ground.repeat.set(0.25, 0.25);
    const out = { asphalt: asphaltTexture(), paving: pavingTexture(), ground };
    // lọc bất đẳng hướng: mặt đường, vạch, gạch vỉa hè không nhoè ở tầm xa (máy yếu: 4)
    const aniso = Math.min(low ? 4 : 16, gl.capabilities.getMaxAnisotropy());
    for (const t of Object.values(out)) t.anisotropy = aniso;
    return out;
  }, [gl, low]);
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex]);
  const sun = useRef<THREE.DirectionalLight>(null);
  // Mặt đất: hình vuông 1,4 km, khoét lỗ ở dốc xuống hầm (để thấy dốc đi xuống dưới mặt đất)
  const groundGeo = useMemo(() => {
    const sq = new THREE.Shape([new THREE.Vector2(-700, -700), new THREE.Vector2(700, -700), new THREE.Vector2(700, 700), new THREE.Vector2(-700, 700)]);
    for (const r of kit.ramps) sq.holes.push(new THREE.Path(rampPolygon(r).map((q) => new THREE.Vector2(q.x, q.y))));
    return new THREE.ShapeGeometry(sq);
  }, [kit]);
  useEffect(() => () => groundGeo.dispose(), [groundGeo]);

  // Cổng trường: vòng sáng + biển chữ
  const gate = run.gate;

  const playerRef = useRef<THREE.Group>(null);
  const pillion = useRef<THREE.Group>(null);
  const zones = useRef<THREE.Group>(null);
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const ring = useRef<THREE.Mesh>(null);
  const camPos = useRef(new THREE.Vector3());
  const camLook = useRef(new THREE.Vector3());
  // Codex — bắt đầu: bộ nhớ raycast camera dùng lại mỗi khung hình.
  const cameraRay = useRef(new THREE.Raycaster());
  const cameraRayOrigin = useRef(new THREE.Vector3());
  const cameraRayDirection = useRef(new THREE.Vector3());
  // Codex — kết thúc: bộ nhớ raycast camera.
  const first = useRef(true);
  const fovBase = useRef<number | null>(null);
  // Đáp xuống điểm xuất phát (chỉ khi lượt vừa bắt đầu – đổi đoạn bản đồ giữa đường thì không): camera từ trên cao sà
  // xuống sau lưng nhân vật, nhân vật rơi từ trên xuống đứng vào chỗ
  const land = useRef({ t: 0, on: false });
  useEffect(() => {
    land.current = { t: 0, on: run.time < 0.5 && !prefersReducedMotion() };
    // Codex — bắt đầu: JourneyRun mới dùng gốc tọa độ cửa sổ bản đồ mới; không nội suy từ vị trí camera của cửa sổ cũ.
    first.current = true;
    // Codex — kết thúc: reset camera khi chuyển cửa sổ bản đồ.
  }, [run]);

  // vùng mù vẽ theo đúng loại người của cách đi (trẻ đi bộ / xe đạp / xe máy) khi bảng tính sẵn đã tải – khớp phép tra
  // world.playerHidden; container (thân khớp nối) và lúc chưa tải bảng: đa giác chung của heavy.ts
  const person = personOf(mode);
  const blindGeo = useMemo(() => {
    const out = new Map<string, THREE.ShapeGeometry[]>();
    for (const id of ["xe-tai", "xe-buyt", "container"] as const) {
      const table = person && !HEAVY[id].articulated ? visionTable(id) : null;
      if (table) {
        const loops = zonesForFile(table, person!, STANDARD_SETUP, 0.12).flatMap((z) => z.outer);
        out.set(id, [new THREE.ShapeGeometry(loops.map((l) => new THREE.Shape(l.map((q) => new THREE.Vector2(q.u, q.v)))))]);
        continue;
      }
      // đa giác cục bộ (u phải, v trước) → mặt phẳng x/y của Shape: x = u, y = v; xoay khi đặt theo xe – gộp mọi mảnh vào một lưới
      const shapes = HEAVY[id].blindParts
        .filter((p) => p.body === "tractor" && !p.hole)
        .map((p) => new THREE.Shape(p.polygon.map((q) => new THREE.Vector2(q.u, q.v))));
      out.set(id, [new THREE.ShapeGeometry(shapes)]);
    }
    return out;
  }, [person]);
  useEffect(() => () => blindGeo.forEach((list) => list.forEach((g) => g.dispose())), [blindGeo]);
  // mỗi xe trong bể một vật liệu (màu riêng: vàng = vùng mù, đỏ nhấp nháy = em đang ở trong)
  const zoneMats = useMemo(
    () =>
      Array.from(
        { length: ZONE_POOL },
        () => new THREE.MeshBasicMaterial({ color: "#F2B705", transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
      ),
    [],
  );
  useEffect(() => () => zoneMats.forEach((m) => m.dispose()), [zoneMats]);
  const zoneList = useMemo(() => [] as { v: JourneyRun["sim"]["vehicles"][number]; d: number }[], []);
  // ghế lái xe lớn: tư thế cản trước (nội suy như hình xe) cập nhật trước khi SeatRig đặt camera
  const cabPose = useRef<SeatPose>({ x: 0, y: 0, theta: 0 });
  const cabV = cab !== null ? run.sim.vehicles.find((x) => x.id === cab) : undefined;
  const cabHeavy = cabV ? heavyOf(cabV.type) : null;
  const wasCab = useRef(false);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    // theo dõi FPS: dưới 30 suốt 2 giây → báo trang chuyển đồ họa nhẹ (một lần)
    const sm = slow.current;
    if (!sm.fired && !low && onSlow) {
      sm.acc += dtRaw;
      sm.frames++;
      if (sm.acc >= 0.5) {
        const fps = sm.frames / sm.acc;
        sm.bad = fps < 30 ? sm.bad + sm.acc : 0;
        sm.acc = 0;
        sm.frames = 0;
        if (sm.bad >= 2) {
          sm.fired = true;
          onSlow();
        }
      }
    }
    if (!paused && sceneReady.current) run.advance(dt, input.current);
    // ngồi trên xe: lấy tư thế xe đã nội suy (khớp với hình xe của ToyTraffic) thay cho vị trí theo bước mô phỏng
    const cv = run.player.mode === "ride" ? run.carrierVehicle() : null;
    const cam = CAM[cv ? cv.type : run.player.mode] ?? CAM.walk;
    // Codex — bắt đầu: người chơi dùng cùng alpha với dòng xe; luật, va chạm và điểm vẫn dùng state mô phỏng hiện tại.
    const playerAlpha = run.sim.alpha;
    let p: { x: number; y: number; h: number } = {
      x: run.player.prev.x + (run.player.x - run.player.prev.x) * playerAlpha,
      y: run.player.prev.y + (run.player.y - run.player.prev.y) * playerAlpha,
      h: run.player.prev.h + angleDiff(run.player.h, run.player.prev.h) * playerAlpha,
    };
    // Codex — kết thúc.
    if (cv) {
      const a = run.sim.alpha;
      const h = cv.prev.h + angleDiff(cv.pose.h, cv.prev.h) * a;
      const fx = Math.cos(h);
      const fy = Math.sin(h);
      const cx = cv.prev.x + (cv.pose.x - cv.prev.x) * a - fx * cv.spec.length * 0.5;
      const cy = cv.prev.y + (cv.pose.y - cv.prev.y) * a - fy * cv.spec.length * 0.5;
      // xe buýt, góc nhìn 1: mắt ngay sau kính chắn gió (khối kính của mô hình che nếu ngồi lùi trong xe)
      const fwd = cv.type === "bus" && view === "first" ? cv.spec.length * 0.5 + 0.15 : cam.seat[0];
      const side = cv.type === "bus" && view === "first" ? 0 : cam.seat[1];
      p = { x: cx + fx * fwd + fy * side, y: cy + fy * fwd - fx * side, h };
    }
    // xe chở (xe máy / ô tô của người thân, xe công nghệ): luôn vẽ theo xe mô phỏng; học sinh chỉ hiện khi đã lên xe, góc nhìn 3
    const pg = pillion.current;
    const carV = run.carrier && run.carrier.type !== "bus" ? (cv ?? run.carrierVehicle()) : null;
    if (pg) {
      pg.visible = !!carV;
      if (carV) {
        const a = run.sim.alpha;
        const h = carV.prev.h + angleDiff(carV.pose.h, carV.prev.h) * a;
        const half = carV.spec.length * 0.5;
        pg.position.set(
          carV.prev.x + (carV.pose.x - carV.prev.x) * a - Math.cos(h) * half,
          0.02,
          -(carV.prev.y + (carV.pose.y - carV.prev.y) * a - Math.sin(h) * half),
        );
        pg.rotation.y = headingToRotY(h);
        const show = !!cv && view === "third";
        pg.traverse((o) => o.userData.student && (o.visible = show));
      }
    }
    // người chơi
    const g = playerRef.current;
    if (g) {
      // trên vỉa hè (cao hơn lòng đường 16 cm) / dưới lòng đường
      const ramp = rampHeightAt(kit, p);
      g.position.set(p.x, ramp !== null ? ramp : run.map.where.roadAt(p) ? 0.02 : 0.16, -p.y);
      g.rotation.y = headingToRotY(p.h);
      g.visible = view === "third" && run.player.mode !== "ride";
      if (land.current.on) {
        // rơi từ 9 m xuống (giây 1,3 → 2,1), trước đó chưa hiện
        const u = Math.min(1, Math.max(0, (land.current.t - LAND_DROP) / 0.8));
        g.visible = g.visible && land.current.t >= LAND_DROP;
        g.position.y += 9 * (1 - u) * (1 - u);
      }
    }
    // vùng mù xe lớn – thường trực quanh các xe lớn gần học sinh (không vẽ khi em đang ngồi trên xe); xe em đang ở trong vùng
    // mù / xe vừa bắt lỗi vùng mù: đỏ nhấp nháy (nhanh hơn khi xe đang rẽ)
    const zg = zones.current;
    if (zg) {
      const list = zoneList;
      list.length = 0;
      if (run.player.mode !== "ride") {
        for (const v of run.sim.vehicles) {
          if (!heavyOf(v.type)) continue;
          const d = Math.hypot(v.pose.x - run.player.x, v.pose.y - run.player.y);
          if (d < ZONE_RANGE) list.push({ v, d });
        }
        list.sort((x, y) => x.d - y.d);
      }
      const hl = highlight.current;
      const now = performance.now() / 1000;
      const hlId = hl && now < hl.until ? hl.vehicle : -1;
      const al = run.sim.alpha;
      zg.children.forEach((child, k) => {
        const it = list[k];
        const hid = it ? heavyOf(it.v.type) : null;
        child.visible = !!(it && hid);
        if (!it || !hid) return;
        const v = it.v;
        const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * al;
        child.position.set(v.prev.x + (v.pose.x - v.prev.x) * al, 0.07, -(v.prev.y + (v.pose.y - v.prev.y) * al));
        // hệ cục bộ (u phải, v trước) → thế giới: quay theo hướng xe
        child.rotation.set(-Math.PI / 2, 0, h - Math.PI / 2);
        const geos = blindGeo.get(hid)!;
        child.children.forEach((c, i) => {
          c.visible = i < geos.length;
          if (i < geos.length) (c as THREE.Mesh).geometry = geos[i];
        });
        const mat = zoneMats[k];
        const inside = run.blind?.vid === v.id;
        if (inside || v.id === hlId) {
          const fast = inside && run.blind!.danger;
          const pulse = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(now * (fast ? 16 : 8));
          mat.color.set("#E5383B");
          mat.opacity = 0.35 + 0.25 * pulse;
        } else {
          mat.color.set("#F2B705");
          mat.opacity = 0.22;
        }
      });
    }
    if (ring.current) ring.current.rotation.z += dt * 0.8;
    // nắng sáng sớm từ phía Đông – khung bóng đổ đi theo học sinh
    const L = sun.current;
    if (L) {
      L.position.set(p.x + 45, 70, -p.y + 25);
      L.target.position.set(p.x, 0, -p.y);
      L.target.updateMatrixWorld();
    }
    // ghế lái xe lớn: SeatRig đặt camera ở mắt tài xế (tư thế xe cập nhật ở useFrame ưu tiên trước) – học sinh vẫn hiện
    if (cabV && cabHeavy) {
      if (g) g.visible = run.player.mode !== "ride";
      wasCab.current = true;
      return;
    }
    if (wasCab.current) {
      wasCab.current = false;
      first.current = true;
    }
    // camera
    const eye = cam.eye;
    const fx = Math.cos(p.h);
    const fy = Math.sin(p.h);
    const wantPos = new THREE.Vector3();
    const wantLook = new THREE.Vector3();
    if (view === "first") {
      wantPos.set(p.x + fx * 0.15, eye, -(p.y + fy * 0.15));
      wantLook.set(p.x + fx * 10, eye - 0.6, -(p.y + fy * 10));
    } else {
      // chạy: camera lùi xa + nâng nhẹ để thấy rõ đang lao đi
      const rb = run.player.mode === "walk" ? runBlend(run.player.v) : 0;
      let back = cam.back + rb * 1.4;
      let up = cam.up + rb * 0.3;
      // tường nhà chắn giữa nhân vật và camera → kéo camera lại gần (không chui vào tường)
      // Codex — bắt đầu: lấy mẫu dày để không lọt qua nhà mỏng/biển hiệu nằm giữa hai mẫu cũ.
      const cameraSamples = Math.max(12, Math.ceil(back / 0.2));
      for (let i = 1; i <= cameraSamples; i++) {
        const d = (back * i) / cameraSamples;
        if (run.map.colliders.inside({ x: p.x - fx * d, y: p.y - fy * d })) {
          const nb = Math.max(1.2, d - 0.6);
          up += (back - nb) * 0.25;
          back = nb;
          break;
        }
      }
      // Codex — kết thúc: lấy mẫu dày trên tia camera.
      wantPos.set(p.x - fx * back, up, -(p.y - fy * back));
      wantLook.set(p.x + fx * 3, 1.2, -(p.y + fy * 3));
      // Codex — bắt đầu: dò mesh 3D thật (mặt tiền, mái hiên, cây, cột), không chỉ footprint tòa nhà 2D.
      const streetKit = scene.getObjectByName("journey-street-kit");
      if (streetKit) {
        const origin3 = cameraRayOrigin.current.set(p.x, Math.max(1.15, eye * 0.75), -p.y);
        const direction3 = cameraRayDirection.current.subVectors(wantPos, origin3);
        const desiredDistance = direction3.length();
        if (desiredDistance > 0.1) {
          direction3.multiplyScalar(1 / desiredDistance);
          const ray = cameraRay.current;
          ray.set(origin3, direction3);
          ray.near = 0.35;
          ray.far = desiredDistance;
          const hit = ray.intersectObject(streetKit, true).find((x) => x.object.visible);
          if (hit) {
            const safeDistance = Math.max(0.45, hit.distance - 0.45);
            wantPos.copy(origin3).addScaledVector(direction3, safeDistance);
            wantPos.y += Math.min(1.2, (desiredDistance - safeDistance) * 0.22);
          }
        }
      }
      // Codex — kết thúc: kéo camera lên trước vật thể 3D đang che nhân vật.
    }
    // Bản dev: camera nhìn từ trên cao để kiểm hình học (window.__journeyTop = { x, y, height })
    const top = import.meta.env.DEV ? (window as unknown as { __journeyTop?: { x: number; y: number; height: number } }).__journeyTop : undefined;
    if (top) {
      camera.position.set(top.x, top.height, -top.y + 0.01);
      camera.lookAt(top.x, 0, -top.y);
      return;
    }
    const k = first.current ? 1 : 1 - Math.exp(-(view === "first" ? 18 : 6) * dt);
    camPos.current.lerp(wantPos, k);
    camLook.current.lerp(wantLook, k);
    if (land.current.on) {
      if (sceneReady.current) land.current.t += dt;
      const lt = land.current.t;
      if (lt >= LAND_TIME) land.current.on = false;
      else {
        // từ độ cao 180 m nhìn thẳng xuống nhà → hạ dần về chỗ camera bình thường
        const e = lt / LAND_TIME;
        const kk = e * e * (3 - 2 * e);
        const high = new THREE.Vector3(p.x - fx * 20, 180, -(p.y - fy * 20));
        camPos.current.copy(high.lerp(wantPos, kk));
        camLook.current.set(p.x, 0.8, -p.y).lerp(wantLook, kk);
      }
    }
    // Codex — bắt đầu: vị trí nội suy cũng phải nằm ngoài công trình, nhất là ngay sau khi map đổi gốc tọa độ.
    if (view === "third" && run.map.colliders.inside({ x: camPos.current.x, y: -camPos.current.z })) {
      if (!run.map.colliders.inside({ x: wantPos.x, y: -wantPos.z })) camPos.current.copy(wantPos);
      else camPos.current.set(p.x - fx * 0.45, Math.max(wantPos.y, eye + 1.8), -(p.y - fy * 0.45));
    }
    // Codex — bắt đầu: giữ một bán kính an toàn quanh camera để mặt phẳng gần không cắt vào tường.
    if (view === "third") {
      const cameraFootprint = { x: camPos.current.x, y: -camPos.current.z };
      if (run.map.colliders.resolve(cameraFootprint, 0.55)) {
        camPos.current.x = cameraFootprint.x;
        camPos.current.z = -cameraFootprint.y;
      }
    }
    // Codex — kết thúc: khoảng hở camera–tường.
    // Codex — kết thúc: không để camera nội suy xuyên vào mesh công trình.
    first.current = false;
    camera.position.copy(camPos.current);
    camera.lookAt(camLook.current);
    // rung camera khi em ở trong vùng mù xe lớn (mạnh hơn khi xe đang rẽ); tắt nếu máy đặt giảm chuyển động
    const bl = run.blind;
    if (bl && !reduced && !paused) {
      const amp = bl.danger ? 0.08 : 0.025;
      const t = performance.now() / 1000;
      camera.position.x += Math.sin(t * 41) * amp;
      camera.position.y += Math.sin(t * 53 + 1.3) * amp * 0.7;
      camera.position.z += Math.sin(t * 37 + 2.1) * amp;
    }
    // góc nhìn mở rộng nhẹ khi chạy (cảm giác tốc độ), trở lại từ từ khi đi chậm
    const pc = camera as THREE.PerspectiveCamera;
    if (pc.isPerspectiveCamera) {
      const baseFov = fovBase.current ?? (fovBase.current = pc.fov);
      const wantFov = baseFov + (run.player.mode === "walk" ? runBlend(run.player.v) * 7 : 0);
      if (Math.abs(pc.fov - wantFov) > 0.05) {
        pc.fov += (wantFov - pc.fov) * (1 - Math.exp(-4 * dt));
        pc.updateProjectionMatrix();
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#BCD9EE"]} />
      <fog attach="fog" args={["#D8E4E8", low ? 50 : 70, low ? 170 : 300]} />
      {/* ánh sáng môi trường tự tạo (không tải ảnh HDR từ mạng): trời xanh nhạt phía trên, đất ấm phía dưới – kính, kim loại
          có phản chiếu tự nhiên hơn */}
      <Environment resolution={32} frames={1}>
        <Lightformer form="rect" intensity={1.2} color="#DCEBFF" scale={[60, 60, 1]} position={[0, 30, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#B49A76" scale={[60, 60, 1]} position={[0, -10, 0]} rotation={[-Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#FFE7C4" scale={[20, 20, 1]} position={[40, 20, 20]} rotation={[0, -Math.PI / 2, 0]} />
      </Environment>
      <hemisphereLight args={["#DCEBFF", "#9A8466", 0.85]} />
      <ambientLight intensity={0.18} color="#FFE8C8" />
      <directionalLight
        ref={sun}
        intensity={2.1}
        color="#FFE7C4"
        castShadow={shadows}
        // bóng đổ chỉ tính trong ±30 m quanh học sinh (đèn mặt trời bám theo) – bản đồ bóng 1024 vẫn sắc; nhà, cây, xe ở xa
        // không tự đổ bóng (dùng bóng mờ giả dưới gầm xe / chân người)
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={10}
        shadow-camera-far={160}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {/* nền */}
      {/* Mặt đất vẽ theo THỨ TỰ như sơn từng lớp (renderOrder âm – trước mọi khối khác), các lớp phẳng không ghi chiều sâu:
          nền → khu dân cư / công trình công cộng → cỏ, công viên, sân trường → nước → mặt nhựa → vạch kẻ. Không dựa vào chênh cao
          vài cm hay polygonOffset (điện thoại có bộ đệm chiều sâu kém chính xác: lớp cỏ từng đè lên mặt đường). Vỉa hè (cao
          16 cm) vẫn ghi chiều sâu như khối thường. */}
      <mesh geometry={groundGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow renderOrder={-10}>
        <meshStandardMaterial map={tex.ground} roughness={1} />
      </mesh>
      <mesh geometry={geo.residential} receiveShadow renderOrder={-9}>
        <meshStandardMaterial color="#E7DECC" roughness={1} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.civic} receiveShadow renderOrder={-9}>
        <meshStandardMaterial color="#E3DCD2" roughness={1} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.green} receiveShadow renderOrder={-8}>
        <meshStandardMaterial color="#92C871" roughness={1} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.park} renderOrder={-8}>
        <meshStandardMaterial color="#8DBF6A" roughness={1} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.yard} renderOrder={-8}>
        <meshStandardMaterial color="#E8D7B0" roughness={1} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.water} renderOrder={-7}>
        <meshStandardMaterial color="#56BFD6" roughness={0.18} metalness={0.05} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.asphalt} receiveShadow renderOrder={-6}>
        <meshStandardMaterial map={tex.asphalt} roughness={0.92} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.white} receiveShadow renderOrder={-5}>
        <meshStandardMaterial color="#EDEDE8" roughness={0.7} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.yellow} receiveShadow renderOrder={-5}>
        <meshStandardMaterial color="#E8BE3E" roughness={0.7} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.zebra} receiveShadow renderOrder={-5}>
        <meshStandardMaterial color="#F2F2EE" roughness={0.7} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.sidewalk} receiveShadow>
        <meshStandardMaterial map={tex.paving} roughness={0.95} />
      </mesh>
      <mesh geometry={geo.footway} receiveShadow>
        <meshStandardMaterial map={tex.paving} roughness={0.95} />
      </mesh>
      <StreetKitView kit={kit} layout={layout} rn={run.map.rn} shadows={false} low={low} onBuilt={onKitBuilt} />
      <LandmarkLabels kit={kit} player={run.player} />
      <PodiumView kit={kit} shadows={false} />
      <BusStopsView stops={run.map.busStops} player={run.player} shadows={false} />

      <ToyTraffic
        sim={run.sim}
        player={run.player}
        capacity={60}
        shadows={false}
        hide={() => (run.carrier && run.carrier.type !== "bus" ? run.carrierVehicle() : null)}
      />
      <SignalsView sim={run.sim} spots={run.map.rn.signals} />

      <ToyCrowd peds={run.peds.peds} player={run.player} timing={run.sim} shadows={false} />

      <group ref={playerRef}>
        <BlobUnder width={mode === "walk" || mode === "ride" ? 0.75 : 0.8} length={mode === "walk" || mode === "ride" ? 0.75 : 1.9} />
        {mode === "walk" || mode === "ride" ? (
          <ToyStudent player={run.player} timing={run.sim} shadows={shadows} />
        ) : (
          <PlayerBike
            mode={mode === "ebike" ? "ebike" : mode === "moto" ? "moto" : "bike"}
            helmet={mode === "ebike" || mode === "moto" ? (run.trip?.helmet ?? "ok") : "ok"}
            player={run.player}
            shadows={shadows}
            shell={shells?.[mode === "ebike" ? "ebike" : mode === "moto" ? "moto" : "bike"]}
          />
        )}
      </group>
      {/* xe chở học sinh (xe máy / ô tô của người thân, xe công nghệ) – vẽ riêng để đúng người lái đã chọn */}
      <group ref={pillion} visible={false}>
        {run.carrier && run.carrier.type !== "bus" && (
          <BlobUnder width={run.carrier.type === "car" ? 2.2 : 0.9} length={run.carrier.type === "car" ? 5 : 2.1} />
        )}
        {run.carrier && run.carrier.type !== "bus" && (
          <CarrierToy type={run.carrier.type} driver={run.carrier.driver} helmet={run.carrier.helmet} shadows={shadows} />
        )}
      </group>

      <group ref={zones}>
        {zoneMats.map((mat, k) => (
          <group key={k} visible={false}>
            {Array.from({ length: ZONE_PARTS }, (_, i) => (
              <mesh key={i} material={mat} renderOrder={2} />
            ))}
          </group>
        ))}
      </group>
      {cabV && cabHeavy && (
        <>
          <CabPose run={run} vid={cabV.id} pose={cabPose} onGone={onCabGone} />
          <SeatRig
            key={cabV.id}
            kind="xe-lon"
            heavy={cabHeavy}
            poseRef={cabPose}
            layout={FULL_VIEW}
            mirrorRes={low ? 256 : 384}
            perFrame={low ? 1 : undefined}
          />
        </>
      )}

      <GuideRibbon run={run} kit={kit} />
      <HomeMarker run={run} kit={kit} />
      {run.map.school && <SchoolGate polygon={run.map.school.polygon} gate={run.map.school.gate} name={run.map.school.name} shadows={shadows} />}
      {gate && (
        <mesh ref={ring} position={[gate.x, 0.2, -gate.y]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.2, 0.16, 8, 40]} />
          <meshBasicMaterial color="#FFC20E" />
        </mesh>
      )}
    </>
  );
});

/** Tư thế cản trước của xe lớn đang ngồi (nội suy giữa hai bước mô phỏng như hình xe) – chạy trước SeatRig (ưu tiên −1). */
function CabPose({ run, vid, pose, onGone }: { run: JourneyRun; vid: number; pose: { current: SeatPose }; onGone?: () => void }) {
  const gone = useRef(false);
  // mô hình đồ chơi có tài xế ngồi ngay trước mắt camera: cắt bỏ mọi thứ gần hơn 0,7 m (đầu tài xế đồ chơi), kính chắn
  // gió, cột A, cửa – xa hơn – vẫn vẽ nên vẫn thấy phần thân xe che tầm nhìn như ngoài đời
  const camera = useThree((st) => st.camera);
  useLayoutEffect(() => {
    const prev = camera.near;
    camera.near = 0.7;
    camera.updateProjectionMatrix();
    return () => {
      camera.near = prev;
      camera.updateProjectionMatrix();
    };
  }, [camera]);
  useFrame(() => {
    const v = run.sim.vehicles.find((x) => x.id === vid);
    if (!v || Math.hypot(v.pose.x - run.player.x, v.pose.y - run.player.y) > 120) {
      if (!gone.current) {
        gone.current = true;
        onGone?.();
      }
      return;
    }
    const a = run.sim.alpha;
    pose.current = {
      x: v.prev.x + (v.pose.x - v.prev.x) * a,
      y: v.prev.y + (v.pose.y - v.prev.y) * a,
      theta: v.prev.h + angleDiff(v.pose.h, v.prev.h) * a,
    };
  }, -1);
  return null;
}

/** Học sinh đi bộ (người chơi) – nhân vật đồ chơi bản chi tiết, bước chân theo tốc độ. */
function ToyStudent({
  player,
  timing,
  shadows,
}: {
  player: { v: number; phase: number; prev: { phase: number } };
  timing: { alpha: number };
  shadows: boolean;
}) {
  const toy = useMemo(() => {
    const t = makeToy(studentLook(), "high");
    t.root.rotation.y = Math.PI; // dựng hướng +z → quy ước −z của game
    t.root.traverse((o) => ((o as THREE.Mesh).castShadow = shadows));
    return t;
  }, [shadows]);
  // Codex — bắt đầu: blend đứng–đi–chạy ở lớp hình ảnh; không làm thay đổi vận tốc hay pha mô phỏng.
  const blend = useRef({ motion: 0, run: 0, idleTime: 0 });
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const b = blend.current;
    const targetMotion = Math.min(1, Math.abs(player.v) / 1.1);
    const targetRun = runBlend(player.v);
    b.motion += (targetMotion - b.motion) * (1 - Math.exp(-(targetMotion > b.motion ? 12 : 8) * dt));
    b.run += (targetRun - b.run) * (1 - Math.exp(-7 * dt));
    b.idleTime += dt;
    const phase = player.prev.phase + (player.phase - player.prev.phase) * timing.alpha;
    toy.pose(phase, b.motion, 0, b.run);
    const idle = 1 - b.motion;
    toy.joints.body.position.y += Math.sin(b.idleTime * 2.2) * 0.006 * idle;
    toy.joints.head.rotation.y = Math.sin(b.idleTime * 0.65) * 0.12 * idle;
  });
  // Codex — kết thúc.
  return <primitive object={toy.root} />;
}

/** Bóng mờ giả dưới chân / gầm xe của học sinh (máy không bật đổ bóng thật vẫn thấy nhân vật đứng trên mặt đường). */
function BlobUnder({ width, length }: { width: number; length: number }) {
  const mesh = useMemo(() => {
    const m = makeBlobMesh(1, 0.5);
    setBlob(m, 0, 0, 0, 0, width, length, 0.03);
    m.count = 1;
    m.instanceMatrix.needsUpdate = true;
    return m;
  }, [width, length]);
  useEffect(() => () => mesh.geometry.dispose(), [mesh]);
  return <primitive object={mesh} />;
}
