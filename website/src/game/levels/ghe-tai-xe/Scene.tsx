// Cảnh 3D màn "Ngồi ghế tài xế". Chỉ vẽ + chuyển thao tác thành hành động; logic nằm ở logic.ts.
// Hai cách xem: ngồi ghế tài xế (kéo để nhìn quanh, phóng to vào gương, chạm vào xe máy thấy được) và từ trên cao
// (xem kết quả vòng, kéo xoay 360°). Đổi cách xem bằng một cú bay camera để thấy ghế tài xế nằm ở đâu so với các xe.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { World } from "../../components/World";
import { Truck } from "../../components/Truck";
import { Scooter } from "../../components/Scooter";
import { SceneLights } from "../../components/SafeCanvas";
import { ViewControls } from "../../components/ViewControls";
import { useViewOffset } from "../../components/CameraRig";
import { NumberBadge, TagSprite, type BadgeVariant } from "../../components/Sprites";
import { headingToRotY } from "../../components/three-utils";
import { DriverSeat, LAYER_CAB_INSIDE, type SeatLook } from "../../drive/DriverSeat";
import { LAYER_MIRROR_ONLY } from "../../drive/layers";
import { fullCanvasFov, TRUCK_CABIN } from "../../drive/truckCabin";
import { viewLayout } from "../layout";
import { boxPose, FOV_DEG, keepCameraOut } from "../dung-vi-tri/camera";
import { useTx } from "@/i18n/tx";
import {
  bikeScreenBox,
  blindCells,
  cabinRig,
  clampLook,
  hFov,
  pickBike,
  presetLook,
  topBox,
  type BlindCell,
  type LookPreset,
  type Phase,
  type PickResult,
  type PreparedRound,
} from "./logic";

export type SceneMode = "cab" | "top";

/** Lệnh từ nút bấm / bàn phím cho hướng nhìn trong cabin. `id` tăng mỗi lần bấm. */
export type LookCommand =
  { id: number; kind: "preset"; preset: LookPreset } | { id: number; kind: "zoom"; factor: number } | { id: number; kind: "pan"; yaw: number; pitch: number };

/** Kết quả một lần chạm trong cabin, kèm chỗ chạm (px trên canvas). */
export interface TapOutcome extends PickResult {
  x: number;
  y: number;
}

export type BikeStatus = "found" | "missed" | "hidden" | null;

interface Props {
  prepared: PreparedRound;
  phase: Phase;
  /** Trạng thái hiện của từng xe (null = chưa lộ kết quả). */
  status: Record<string, BikeStatus>;
  mode: SceneMode;
  /** Phần chiều cao bảng dưới chiếm trên điện thoại. */
  sheet: number;
  command: LookCommand | null;
  /** Chạm vào xe máy chỉ có tác dụng khi đang tìm xe. */
  onTap: (t: TapOutcome) => void;
  /** Người chơi tự kéo / chụm / lăn chuột để nhìn quanh. */
  onUserLook: () => void;
  reducedMotion: boolean;
  /** Chạm bằng ngón tay (vùng chạm rộng hơn). */
  touch: boolean;
}

/** Di chuyển chừng này (px) thì là kéo để nhìn quanh, không phải chạm. */
const TAP_PX = 8;
/** Cú bay camera giữa ghế tài xế và trên cao (giây). */
const FLY_SECONDS = 1.5;

const RAD = Math.PI / 180;
const EYE = new THREE.Vector3(...TRUCK_CABIN.eye);

interface Shot {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function GheTaiXeScene({ prepared, phase, status, mode, sheet, command, onTap, onUserLook, reducedMotion, touch }: Props) {
  const tx = useTx("choi");
  const { camera, size, invalidate } = useThree();
  const round = prepared.round;
  const truck = useRef(prepared.state);
  truck.current = prepared.state;
  const rig = useMemo(() => cabinRig(prepared.pose), [prepared]);

  const layout = viewLayout(size.width, size.height, sheet);
  useViewOffset(layout.offset);
  const aspect = (size.width * layout.visibleX) / Math.max(1, size.height * layout.visibleY);
  const visible = useMemo(() => ({ x: layout.visibleX, y: layout.visibleY }), [layout.visibleX, layout.visibleY]);

  // ---- Hướng nhìn trong cabin: `goal` do người chơi / nút bấm đặt, `look` bám theo cho mượt ----------------------
  const look = useRef<SeatLook>(presetLook("front", aspect));
  const goal = useRef<SeatLook>({ ...look.current });
  useEffect(() => {
    goal.current = presetLook("front", aspect);
    look.current = { ...goal.current };
    invalidate();
    // Vòng mới: nhìn thẳng ra kính chắn gió
  }, [prepared]);
  useEffect(() => {
    goal.current = clampLook(goal.current, aspect);
    look.current = clampLook(look.current, aspect);
    invalidate();
  }, [aspect, invalidate]);

  const done = useRef(command?.id);
  useEffect(() => {
    if (!command || command.id === done.current) return;
    done.current = command.id;
    const g = goal.current;
    if (command.kind === "preset") goal.current = presetLook(command.preset, aspect);
    else if (command.kind === "zoom") goal.current = clampLook({ ...g, fov: g.fov * command.factor }, aspect);
    else goal.current = clampLook({ ...g, yaw: g.yaw + command.yaw, pitch: g.pitch + command.pitch }, aspect);
    if (reducedMotion) look.current = { ...goal.current };
    invalidate();
  }, [command?.id]);

  // Ưu tiên −1: cập nhật hướng nhìn TRƯỚC khi ghế tài xế đặt camera trong cùng khung hình
  useFrame((_, dt) => {
    const L = look.current;
    const G = goal.current;
    const k = 1 - Math.exp(-12 * Math.min(dt, 0.1));
    const dy = G.yaw - L.yaw;
    const dp = G.pitch - L.pitch;
    const df = G.fov - L.fov;
    if (Math.abs(dy) + Math.abs(dp) + Math.abs(df) < 0.01) {
      look.current = { ...G };
      return;
    }
    look.current = { yaw: L.yaw + dy * k, pitch: L.pitch + dp * k, fov: L.fov + df * k };
    invalidate();
  }, -1);

  // ---- Chuyển cách xem: bay camera ---------------------------------------------------------------------------------
  const pose = useMemo(() => boxPose(topBox(prepared), size.width, size.height, layout), [prepared, size.width, size.height, layout]);
  const [shown, setShown] = useState<SceneMode | "fly">(mode);
  // Cú bay tính theo đồng hồ thật (máy chậm, ít khung hình vẫn bay đúng FLY_SECONDS)
  const fly = useRef<{ from: Shot; to: Shot; start: number; t: number; dest: SceneMode } | null>(null);
  // Thân đầu kéo ẩn khi camera ở trong cabin (đang ngồi ghế, hoặc lúc bay vào gần tới / vừa rời cabin)
  const [inCab, setInCab] = useState(mode === "cab");

  const cabShot = useCallback((): Shot => {
    const l = goal.current;
    const pos = EYE.clone().applyMatrix4(rig.group);
    const q = rig.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(l.pitch * RAD, -l.yaw * RAD, 0, "YXZ")));
    const target = new THREE.Vector3(0, 0, -10).applyQuaternion(q).add(pos);
    return { pos, target, fov: fullCanvasFov(l.fov, layout.visibleY) };
  }, [rig, layout.visibleY]);

  const lastRound = useRef(prepared);
  useEffect(() => {
    // Vòng mới: đặt thẳng vào cách xem, không bay
    if (lastRound.current !== prepared) {
      lastRound.current = prepared;
      fly.current = null;
      setShown(mode);
      setInCab(mode === "cab");
      return;
    }
    if (shown === mode && !fly.current) return;
    if (mode === "cab") {
      // Vào lại ghế tài xế: nhìn thẳng ra kính chắn gió (bay tới đúng hướng đó)
      goal.current = presetLook("front", aspect);
      look.current = { ...goal.current };
    }
    if (reducedMotion) {
      fly.current = null;
      if (mode === "cab") look.current = { ...goal.current };
      setShown(mode);
      setInCab(mode === "cab");
      return;
    }
    const cam = camera as THREE.PerspectiveCamera;
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    const from: Shot = { pos: cam.position.clone(), target: cam.position.clone().addScaledVector(dir, 10), fov: cam.fov };
    const to: Shot = mode === "cab" ? cabShot() : { pos: new THREE.Vector3(...pose.position), target: new THREE.Vector3(...pose.target), fov: FOV_DEG };
    fly.current = { from, to, start: performance.now(), t: 0, dest: mode };
    setShown("fly");
    invalidate();
    // Chỉ bay khi đổi cách xem (hoặc đổi vòng)
  }, [mode, prepared]);

  const flyPos = useMemo(() => new THREE.Vector3(), []);
  const flyTarget = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const f = fly.current;
    if (shown !== "fly" || !f) return;
    f.t = Math.min(1, (performance.now() - f.start) / (FLY_SECONDS * 1000));
    const e = easeInOut(f.t);
    flyPos.lerpVectors(f.from.pos, f.to.pos, e);
    flyTarget.lerpVectors(f.from.target, f.to.target, e);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(flyPos);
    cam.lookAt(flyTarget);
    cam.fov = f.from.fov + (f.to.fov - f.from.fov) * e;
    cam.updateProjectionMatrix();
    // Vừa rời cabin thì hiện lại thân xe; sắp vào cabin thì ẩn đi (không thấy mặt trong của vỏ cabin)
    const nowIn = f.dest === "cab" ? f.t > 0.8 : f.t < 0.2;
    if (nowIn !== inCab) setInCab(nowIn);
    invalidate();
    if (f.t >= 1) {
      fly.current = null;
      setShown(f.dest);
      setInCab(f.dest === "cab");
    }
  });

  // Ngoài lúc bay: thân đầu kéo ẩn đúng khi đang ngồi trong cabin
  const hideTractor = shown === "fly" ? inCab : shown === "cab";

  // ---- Chạm trong cabin -------------------------------------------------------------------------------------------
  const tapEnabled = phase === "look" && shown === "cab";
  const handleTap = useCallback(
    (x: number, y: number) => {
      const r = pickBike({ x, y }, prepared, rig, camera, size.width, size.height, touch ? 30 : 22);
      onTap({ ...r, x, y });
    },
    [prepared, rig, camera, size.width, size.height, touch, onTap],
  );

  // Kiểm thử trên trình duyệt (?debug=1): toạ độ ảnh từng xe trên màn hình theo camera hiện tại
  useEffect(() => {
    if (typeof window === "undefined" || !new URLSearchParams(window.location.search).has("debug")) return;
    const w = window as unknown as { __gtx?: unknown };
    w.__gtx = {
      boxes: () =>
        Object.fromEntries(
          round.bikes.map((b) => [
            b.id,
            Object.fromEntries(
              (["direct", "left", "right", "convex"] as const).map((ch) => [
                ch,
                bikeScreenBox(prepared.sights[b.id], ch, camera, rig, size.width, size.height),
              ]),
            ),
          ]),
        ),
    };
    return () => {
      delete w.__gtx;
    };
  }, [round, prepared, camera, rig, size.width, size.height]);

  // ---- Vẽ theo yêu cầu: đứng yên chỉ vẽ lại 2,5 lần/giây cho đèn xi nhan nhấp nháy --------------------------------
  useEffect(() => {
    invalidate();
  }, [phase, status, mode, shown, invalidate]);
  useEffect(() => {
    const id = window.setInterval(() => invalidate(), 400);
    return () => window.clearInterval(id);
  }, [invalidate]);

  // ---- Kết quả vòng: lưới chỗ tài xế không thấy (tính một lần mỗi vòng, khi cần) ---------------------------------
  const reveal = phase !== "look";
  const cells = useMemo(() => (reveal ? blindCells(prepared) : null), [reveal, prepared]);

  const constrain = useCallback((cam: THREE.Vector3, tgt: THREE.Vector3) => {
    const fixed = keepCameraOut({ x: cam.x, y: -cam.z, h: cam.y }, { x: tgt.x, y: -tgt.z, h: tgt.y }, truck.current);
    if (!fixed) return false;
    cam.set(fixed.x, fixed.h, -fixed.y);
    return true;
  }, []);

  const center = useMemo(() => new THREE.Vector3(...pose.target), [pose]);

  return (
    <>
      <SceneLights target={[center.x, 0, center.z]} />
      {shown === "cab" && (
        <>
          <DriverSeat stateRef={truck} visible={visible} lookRef={look} mirrorRes={touch ? 512 : 640} />
          <CabinInput goal={goal} aspect={aspect} visible={visible} tapEnabled={tapEnabled} onTap={handleTap} onUserLook={onUserLook} />
        </>
      )}
      {shown === "top" && (
        <ViewControls
          pose={pose}
          poseKey={`tren-cao:${round.id}:${size.width}x${size.height}:${sheet}`}
          instant={reducedMotion}
          offset={layout.offset}
          onUserControl={onUserLook}
          constrain={constrain}
        />
      )}
      <World light={round.light} />
      <Truck stateRef={truck} signal={round.signal} insideLayer={hideTractor ? LAYER_MIRROR_ONLY : undefined} />

      {round.bikes.map((b, i) => {
        const st = status[b.id];
        return (
          <group key={`${round.id}:${b.id}`} position={[b.x, 0, -b.y]}>
            <Scooter rotationY={headingToRotY(b.theta)} bodyColor={b.color} helmetColor={b.helmet} />
            {st && <StatusRing status={st} />}
            {/* Xe không thể thấy: không vẽ huy hiệu nổi trong cabin (sát kính, rất to) – đã có hình "nhìn xuyên" */}
            {st && st !== "hidden" && shown !== "top" && <StatusMark status={st} />}
            {/* Xem lại từ ghế tài xế: xe không thể thấy hiện "nhìn xuyên" màu đỏ (chỉ camera chính) */}
            {st === "hidden" && shown === "cab" && <Scooter rotationY={headingToRotY(b.theta)} ghost layer={LAYER_CAB_INSIDE} />}
            {st && shown === "top" && (
              <>
                <NumberBadge text={String(i + 1)} variant={BADGE[st]} position={[0, 3.0, 0]} px={30} />
                {st === "hidden" && <TagSprite text={tx("Không thể thấy")} tone="danger" position={[0, 5.4, 0]} px={20} />}
              </>
            )}
          </group>
        );
      })}

      {cells && shown !== "cab" && <BlindCellsMesh cells={cells} heading={prepared.pose.h} />}
    </>
  );
}

const BADGE: Record<Exclude<BikeStatus, null>, BadgeVariant> = { found: "safe", missed: "selected", hidden: "danger" };

// ---------------------------------------------------------------------------
// Điều khiển nhìn quanh trong cabin: kéo, chụm hai ngón, lăn chuột; chạm
// ---------------------------------------------------------------------------

export function CabinInput({
  goal,
  aspect,
  visible,
  tapEnabled,
  onTap,
  onUserLook,
}: {
  goal: { current: SeatLook };
  aspect: number;
  visible: { x: number; y: number };
  tapEnabled: boolean;
  onTap: (x: number, y: number) => void;
  onUserLook: () => void;
}) {
  const { gl, size, invalidate } = useThree();
  // Dùng ref để không phải gỡ / gắn lại sự kiện mỗi lần đổi props
  const latest = useRef({ aspect, visible, tapEnabled, onTap, onUserLook, size });
  latest.current = { aspect, visible, tapEnabled, onTap, onUserLook, size };

  useEffect(() => {
    const el = gl.domElement;
    const prevTouch = el.style.touchAction;
    const prevCursor = el.style.cursor;
    el.style.touchAction = "none";
    el.style.cursor = "grab";
    const pointers = new Map<number, { x: number; y: number }>();
    let start: { x: number; y: number; t: number; moved: number } | null = null;
    let pinch: { d: number; fov: number } | null = null;
    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const spread = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };
    const set = (l: SeatLook) => {
      goal.current = clampLook(l, latest.current.aspect);
      latest.current.onUserLook();
      invalidate();
    };
    function down(e: PointerEvent) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      el.setPointerCapture?.(e.pointerId);
      const p = local(e);
      pointers.set(e.pointerId, p);
      if (pointers.size === 1) start = { ...p, t: performance.now(), moved: 0 };
      else {
        start = null;
        if (pointers.size === 2) pinch = { d: Math.max(1, spread()), fov: goal.current.fov };
      }
      el.style.cursor = "grabbing";
    }
    function move(e: PointerEvent) {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const p = local(e);
      pointers.set(e.pointerId, p);
      if (pointers.size === 1) {
        const dx = p.x - prev.x;
        const dy = p.y - prev.y;
        if (start) {
          start.moved += Math.hypot(dx, dy);
          if (start.moved <= TAP_PX) return;
        }
        // Kéo như cầm cảnh vật: kéo sang phải → nhìn sang trái. Số độ mỗi px theo góc nhìn đang dùng.
        const { aspect: a, visible: v, size: s } = latest.current;
        const g = goal.current;
        const perPx = hFov(g.fov, a) / Math.max(1, s.width * v.x);
        set({ ...g, yaw: g.yaw - dx * perPx, pitch: g.pitch + dy * perPx });
      } else if (pointers.size === 2 && pinch) {
        set({ ...goal.current, fov: (pinch.fov * pinch.d) / Math.max(1, spread()) });
      }
    }
    function up(e: PointerEvent) {
      const p = pointers.get(e.pointerId);
      const tap = pointers.size === 1 && start !== null && start.moved <= TAP_PX && performance.now() - start.t < 700;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 0) {
        start = null;
        el.style.cursor = "grab";
      }
      if (tap && p && e.type === "pointerup" && latest.current.tapEnabled) latest.current.onTap(p.x, p.y);
    }
    function wheel(e: WheelEvent) {
      e.preventDefault();
      set({ ...goal.current, fov: goal.current.fov * Math.exp(e.deltaY * 0.0012) });
    }
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
      el.style.touchAction = prevTouch;
      el.style.cursor = prevCursor;
    };
  }, [gl, goal, invalidate]);
  return null;
}

// ---------------------------------------------------------------------------
// Dấu trạng thái từng xe
// ---------------------------------------------------------------------------

const RING_COLOR: Record<Exclude<BikeStatus, null>, string> = { found: "#2BA84A", missed: "#FFC20E", hidden: "#E5383B" };

function StatusRing({ status }: { status: Exclude<BikeStatus, null> }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
      <ringGeometry args={[1.05, 1.3, 40]} />
      <meshBasicMaterial color={RING_COLOR[status]} transparent opacity={0.9} />
    </mesh>
  );
}

const markCache = new Map<string, THREE.CanvasTexture>();

/** Huy hiệu tròn vẽ bằng canvas: dấu tích xanh (đã thấy), chấm than vàng (bỏ sót), dấu nhân đỏ (không thể thấy). */
function markTexture(status: Exclude<BikeStatus, null>): THREE.CanvasTexture {
  const hit = markCache.get(status);
  if (hit) return hit;
  const s = 128;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s / 2 - 5, 0, Math.PI * 2);
    ctx.fillStyle = status === "found" ? "#1B7A35" : status === "missed" ? "#FFC20E" : "#B42318";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#FFFFFF";
    ctx.stroke();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = status === "missed" ? "#1F2A44" : "#FFFFFF";
    ctx.beginPath();
    if (status === "found") {
      ctx.moveTo(s * 0.28, s * 0.52);
      ctx.lineTo(s * 0.44, s * 0.68);
      ctx.lineTo(s * 0.73, s * 0.36);
    } else if (status === "hidden") {
      ctx.moveTo(s * 0.33, s * 0.33);
      ctx.lineTo(s * 0.67, s * 0.67);
      ctx.moveTo(s * 0.67, s * 0.33);
      ctx.lineTo(s * 0.33, s * 0.67);
    } else {
      ctx.moveTo(s / 2, s * 0.26);
      ctx.lineTo(s / 2, s * 0.58);
      ctx.moveTo(s / 2, s * 0.75);
      ctx.lineTo(s / 2, s * 0.76);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  markCache.set(status, tex);
  return tex;
}

/** Huy hiệu nổi trên đầu bạn (to theo mét – hiện cả qua kính lẫn trong gương). */
function StatusMark({ status }: { status: Exclude<BikeStatus, null> }) {
  const map = useMemo(() => markTexture(status), [status]);
  return (
    <sprite position={[0, 2.55, 0]} scale={[0.9, 0.9, 1]} renderOrder={5}>
      <spriteMaterial map={map} transparent depthWrite={false} />
    </sprite>
  );
}

// ---------------------------------------------------------------------------
// Lưới chỗ tài xế không thấy (từ trên cao)
// ---------------------------------------------------------------------------

const CELL_COLOR = { hidden: new THREE.Color("#E5383B"), convex: new THREE.Color("#F28C28") };

function BlindCellsMesh({ cells, heading }: { cells: BlindCell[]; heading: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.42, depthWrite: false }), []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), headingToRotY(heading));
    const one = new THREE.Vector3(1, 1, 1);
    const mtx = new THREE.Matrix4();
    cells.forEach((c, i) => {
      m.setMatrixAt(i, mtx.compose(new THREE.Vector3(c.x, 0.035, -c.y), q, one));
      m.setColorAt(i, CELL_COLOR[c.vis]);
    });
    m.count = cells.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [cells, heading]);
  return <instancedMesh ref={ref} args={[geo, mat, Math.max(1, cells.length)]} frustumCulled={false} />;
}
