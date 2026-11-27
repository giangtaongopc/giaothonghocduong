// Cảnh 3D của một tình huống động. Chỉ vẽ + chuyển thao tác thành hành động; mô phỏng nằm ở sim.ts (DynGame tiến
// mô phỏng, cảnh đọc `runRef` mỗi khung hình).
//  - Ghế tài xế: camera ở đúng mắt tài xế, 3 gương vẽ bằng camera phụ (drive/DriverSeat) – người đi đường đang chạy hiện
//    trong gương như thật; kéo để nhìn quanh, phóng to vào gương, chạm vào người mình thấy.
//  - Từ trên cao (xem lại): vệt đường đi của từng người, vùng tài xế không thể thấy quanh xe lúc đứng chờ, số thứ tự.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { World, type LightState } from "../../components/World";
import { Truck } from "../../components/Truck";
import { SceneLights } from "../../components/SafeCanvas";
import { ViewControls, type ViewCommand } from "../../components/ViewControls";
import { useViewOffset } from "../../components/CameraRig";
import { NumberBadge, TagSprite, type BadgeVariant } from "../../components/Sprites";
import { headingToRotY } from "../../components/three-utils";
import { DriverSeat, type SeatLook } from "../../drive/DriverSeat";
import { LAYER_MIRROR_ONLY } from "../../drive/layers";
import { tractorFrame, trailerFrame, TRACTOR_RECT, TRAILER_RECT, type TruckState } from "../../logic/truck";
import { toWorld } from "../../logic/geometry";
import type { Vec2 } from "../../logic/geometry";
import { viewLayout } from "../layout";
import { boxPose } from "../dung-vi-tri/camera";
import { bikeScreenBox, cabinRig, clampLook, poseOf, presetLook, type BlindCell } from "../ghe-tai-xe/logic";
import { CabinInput, type LookCommand } from "../ghe-tai-xe/Scene";
import { ActorModel, TrafficModel } from "./ActorModels";
import { SeatRig, type SeatKind, type SeatPose } from "./SeatRig";
import { Rain, RainLights } from "./Weather";
import { Baked } from "./Baked";
import { ACTOR_SIZE } from "./sim";
import type { RigidVehicleId } from "../../components/BigVehicles";
import type { ScenarioInfo } from "./scenarios";
import { crossAt, lightAt, type Run } from "./sim";
import { pickActor, sightsNow, type ActorPick } from "./pick";

export type DynView = "cab" | "top" | "seat" | "walk";

/** Ngồi vào xe nào khi xem lại: người đi đường của tình huống (xe hai bánh) hoặc xe nền. */
export type SeatTarget = { source: "actor"; index: number } | { source: "traffic"; index: number };

export interface DynTap extends ActorPick {
  x: number;
  y: number;
}

export interface ActorLabel {
  n: number;
  variant: BadgeVariant;
  tag?: { text: string; tone: "safe" | "danger" | "info" | "warn" };
}

interface Props {
  runRef: { current: Run };
  sc: ScenarioInfo;
  view: DynView;
  sheet: number;
  command: LookCommand | null;
  /** Đang cho chạm vào người đi đường (lúc theo dõi / xe đang đi). */
  tapEnabled: boolean;
  onTap: (t: DynTap) => void;
  onUserLook: () => void;
  /** Người đã chạm trúng (vẽ vòng xanh + dấu tích trên đầu). */
  spotted: ReadonlySet<string>;
  /** Xem lại từ trên cao: nhãn số / chữ từng người, vệt đường đi, vùng không thể thấy, hộp bao để đặt camera. */
  labels: Record<string, ActorLabel> | null;
  trails: Record<string, Vec2[]> | null;
  blind: BlindCell[] | null;
  blindHeading: number;
  box: { minX: number; maxX: number; minY: number; maxY: number };
  hitId: string | null;
  /** view = "seat": đang ngồi xe nào. */
  seat?: SeatTarget | null;
  /** Nút xoay / ngẩng / lại gần / quay một vòng khi nhìn từ trên cao. */
  viewCommand?: ViewCommand | null;
  /** Bảng giải thích bên phải / phía dưới đang mở (false = đã thu gọn – cảnh dùng cả màn hình). */
  panel?: boolean;
  /** Máy yếu: gương nhỏ hơn, vẽ thay phiên, ẩn xe nền ở xa, ít hạt mưa. */
  lowGfx?: boolean;
  /** Gọi một lần khi khung hình trung bình dưới 30 FPS suốt 2 giây (để chuyển sang đồ hoạ nhẹ). */
  onSlow?: () => void;
  reducedMotion: boolean;
  touch: boolean;
}

const RING = { found: "#2BA84A", hit: "#E5383B" };
/** Độ cao điểm neo vòng số (m) và khoảng cách tối thiểu giữa hai vòng số trên màn hình (px, vòng 30 px + khe). */
const BADGE_Y = 3.0;
const BADGE_PX = 34;
const TAG_PX = 22;
/** Nhãn chữ nằm trên vòng số: nửa vòng (17) + khe 4 + nửa nhãn (11), cùng thang px. */
const TAG_LIFT = 32;
const DECL = new THREE.Vector3();
/** Lề (px) quanh khung nhìn từ trên cao: ngang – nhãn chữ rộng; dọc – vòng số + nhãn nổi cao ~60 px trên người đi đường. */
const FRAME_PAD_X = 56;
const FRAME_PAD_Y = 64;

export function DynScene(props: Props) {
  const { runRef, sc, view, sheet, command, tapEnabled, onTap, onUserLook, spotted, labels, trails, blind, blindHeading, box, hitId, reducedMotion, touch } =
    props;
  const seat = view === "seat" ? (props.seat ?? null) : null;
  const low = !!props.lowGfx;
  // Đo khung hình: 2 giây liền dưới 30 FPS → báo một lần (bỏ qua 2 giây đầu lúc đang dựng cảnh)
  const perf = useRef({ t: 0, n: 0, warm: 0, slow: 0, told: false });
  useFrame((_, dt) => {
    const pf = perf.current;
    if (pf.told || !props.onSlow) return;
    pf.warm += dt;
    if (pf.warm < 2) return;
    pf.t += dt;
    pf.n++;
    if (pf.t < 1) return;
    const fps = pf.n / pf.t;
    pf.t = 0;
    pf.n = 0;
    pf.slow = fps < 30 ? pf.slow + 1 : 0;
    if (pf.slow >= 2) {
      pf.told = true;
      props.onSlow();
    }
  });
  const seatPose = useRef<SeatPose>({ x: 0, y: 0, theta: 0 });
  const { camera, size, invalidate, scene } = useThree();
  // Điện thoại xoay ngang (màn thấp ≤ 500 px): bảng bên phải hẹp hơn (DynGame – SHORT_PANEL_PX)
  const layout = viewLayout(size.width, size.height, sheet, props.panel === false ? false : size.height <= 500 ? SHORT_PANEL_PX : true);
  useViewOffset(layout.offset);
  const aspect = (size.width * layout.visibleX) / Math.max(1, size.height * layout.visibleY);
  const visible = useMemo(() => ({ x: layout.visibleX, y: layout.visibleY }), [layout.visibleX, layout.visibleY]);

  // ---- Tư thế xe lớn, màu đèn, chỗ đứng người đi đường: đọc từ mô phỏng mỗi khung hình (trước ghế lái vẽ gương) ----
  const truckRef = useRef<TruckState>(runRef.current.truck);
  const lightRef = useRef<LightState>("off");
  const crossRef = useRef<LightState>("off");
  const groups = useRef<(THREE.Group | null)[]>([]);
  const tgroups = useRef<(THREE.Group | null)[]>([]);
  const labelShift = useMemo(() => sc.actors.map(() => ({ current: 0 })), [sc]);
  // Vòng số / nhãn có dời theo màn hình luôn đúng px (Sprites.liveScale) → tính chồng lấn bằng px đổi sang toạ độ chuẩn hoá
  const declutter = () => {
    const W = Math.max(1, size.width);
    const H = Math.max(1, size.height);
    const bw = (2 * BADGE_PX * 1.12) / W;
    const bh = (2 * BADGE_PX * 1.12) / H;
    const th = (2 * TAG_PX) / H;
    // Mỗi người: một "cột nhãn" = vòng số (+ nhãn chữ phía trên nếu có); hai cột chồng nhau → đẩy sang hai bên
    const pts: { i: number; x: number; lo: number; hi: number; w: number }[] = [];
    groups.current.forEach((g, i) => {
      const lb = labels?.[sc.actors[i].id];
      if (!g || !lb) return;
      DECL.set(g.position.x, BADGE_Y, g.position.z).project(camera);
      if (DECL.z > 1) return;
      const tagW = lb.tag ? (2 * TAG_PX * (0.55 * lb.tag.text.length + 1.4)) / W : 0;
      const hi = lb.tag ? DECL.y + (TAG_LIFT / TAG_PX) * th + th / 2 : DECL.y + bh / 2;
      pts.push({ i, x: DECL.x, lo: DECL.y - bh / 2, hi, w: Math.max(bw, tagW) });
    });
    const off = pts.map(() => 0);
    for (let it = 0; it < 4; it++)
      for (let a = 0; a < pts.length; a++)
        for (let b = a + 1; b < pts.length; b++) {
          const A = pts[a];
          const B = pts[b];
          if (A.hi <= B.lo || B.hi <= A.lo) continue;
          const need = (A.w + B.w) / 2;
          const dx = B.x + off[b] - (A.x + off[a]);
          if (Math.abs(dx) >= need) continue;
          const push = (need - Math.abs(dx)) / 2;
          const dir = dx > 0 || (dx === 0 && B.i > A.i) ? 1 : -1;
          off[a] -= push * dir;
          off[b] += push * dir;
        }
    labelShift.forEach((r) => (r.current = 0));
    pts.forEach((p, k) => (labelShift[p.i].current = off[k]));
  };
  useFrame(() => {
    const run = runRef.current;
    truckRef.current = run.truck;
    lightRef.current = lightAt(sc.light, run.t).state;
    crossRef.current = crossAt(sc.light, run.t).state;
    run.actors.forEach((st, i) => {
      const g = groups.current[i];
      if (!g) return;
      g.position.set(st.x, 0, -st.y);
      g.rotation.set(0, headingToRotY(st.theta), 0);
      // Xe đang ngồi: ẩn thân xe + người lái (buồng lái / mắt người lái thay thế)
      g.visible = !(seat?.source === "actor" && seat.index === i);
    });
    run.traffic.forEach((st, i) => {
      const g = tgroups.current[i];
      if (!g) return;
      // Máy yếu: không vẽ xe nền ở xa (> 55 m) – mô phỏng vẫn chạy đủ
      const far = low && Math.hypot(st.x - run.truck.x, st.y - run.truck.y) > 55;
      g.visible = st.on && !far && !(seat?.source === "traffic" && seat.index === i);
      g.position.set(st.x, 0, -st.y);
      g.rotation.set(0, headingToRotY(st.theta), 0);
    });
    // Xem lại từ trên cao: vòng số của những người đứng sát nhau (trên màn hình) đẩy sang hai bên cho khỏi chồng lên nhau
    if (labels && view === "top") declutter();
    if (seat) {
      // Tư thế cản trước của xe đang ngồi
      if (seat.source === "actor") {
        const st = run.actors[seat.index];
        const half = ACTOR_SIZE[sc.actors[seat.index].kind].length / 2;
        seatPose.current = { x: st.x + Math.cos(st.theta) * half, y: st.y + Math.sin(st.theta) * half, theta: st.theta };
      } else {
        const st = run.traffic[seat.index];
        const d = sc.traffic![seat.index];
        seatPose.current = { x: st.x + d.dir.x * (d.length / 2), y: st.y + d.dir.y * (d.length / 2), theta: st.theta };
      }
    }
  }, -2);

  // ---- Hướng nhìn trong cabin: `goal` do người chơi / nút đặt, `look` bám theo cho mượt (như màn "Ngồi ghế tài xế") ----
  const look = useRef<SeatLook>(presetLook("front", aspect));
  const goal = useRef<SeatLook>({ ...look.current });
  useEffect(() => {
    goal.current = presetLook("front", aspect);
    look.current = { ...goal.current };
    // Tình huống mới: nhìn thẳng ra kính chắn gió
  }, [sc]);
  useEffect(() => {
    goal.current = clampLook(goal.current, aspect);
    look.current = clampLook(look.current, aspect);
  }, [aspect]);
  const done = useRef(command?.id);
  useEffect(() => {
    if (!command || command.id === done.current) return;
    done.current = command.id;
    const g = goal.current;
    if (command.kind === "preset") goal.current = presetLook(command.preset, aspect);
    else if (command.kind === "zoom") goal.current = clampLook({ ...g, fov: g.fov * command.factor }, aspect);
    else goal.current = clampLook({ ...g, yaw: g.yaw + command.yaw, pitch: g.pitch + command.pitch }, aspect);
    if (reducedMotion) look.current = { ...goal.current };
  }, [command?.id]);
  useFrame((_, dt) => {
    const L = look.current;
    const G = goal.current;
    const k = 1 - Math.exp(-12 * Math.min(dt, 0.1));
    look.current = { yaw: L.yaw + (G.yaw - L.yaw) * k, pitch: L.pitch + (G.pitch - L.pitch) * k, fov: L.fov + (G.fov - L.fov) * k };
  }, -1);

  const handleTap = useCallback(
    (x: number, y: number) => {
      const r = pickActor({ x, y }, runRef.current, camera, size.width, size.height, touch ? 30 : 22);
      onTap({ ...r, x, y });
    },
    [runRef, camera, size.width, size.height, touch, onTap],
  );

  // Kiểm thử trên trình duyệt khi chạy thử trên máy (npm run dev, ?debug=1): ảnh từng người trên màn hình theo từng kênh nhìn
  useEffect(() => {
    if (!import.meta.env.DEV || !new URLSearchParams(window.location.search).has("debug")) return;
    const w = window as unknown as { __gn?: unknown };
    w.__gn = {
      // Đếm khối hình đang hiện theo nhóm cha cấp 1 (kiểm tra hiệu năng)
      meshes: () => {
        const out: Record<string, number> = {};
        let total = 0;
        scene.traverseVisible((o) => {
          if (!(o as THREE.Mesh).isMesh && !(o as THREE.InstancedMesh).isInstancedMesh) return;
          total++;
          let top: THREE.Object3D = o;
          while (top.parent && top.parent !== scene) top = top.parent;
          const k = top.type + ":" + (top.name || top.children.length);
          out[k] = (out[k] ?? 0) + 1;
        });
        return {
          total,
          top: Object.entries(out)
            .sort((x, y) => y[1] - x[1])
            .slice(0, 12),
        };
      },
      boxes: () => {
        const run = runRef.current;
        const rig = cabinRig(poseOf(run.truck));
        const s = sightsNow(run);
        return Object.fromEntries(
          sc.actors.map((a) => [
            a.id,
            Object.fromEntries(
              (["direct", "left", "right", "convex"] as const).map((ch) => [ch, bikeScreenBox(s[a.id], ch, camera, rig, size.width, size.height)]),
            ),
          ]),
        );
      },
    };
    return () => {
      delete w.__gn;
    };
  }, [runRef, sc, camera, scene, size.width, size.height]);

  // Phần cảnh không đổi giữa các lần giao diện cập nhật (4 lần/giây): giữ nguyên phần tử để React bỏ qua, không dựng lại
  const worldEl = useMemo(() => <World lightRef={lightRef} crossRef={crossRef} />, []);
  const trafficEls = useMemo(
    () =>
      (sc.traffic ?? []).map((d, i) => (
        <group
          key={d.id}
          visible={false}
          ref={(g) => {
            tgroups.current[i] = g;
          }}
        >
          <Baked bakeKey={`${d.kind}:${d.heavy ?? ""}:${d.color}:${d.helmet}:${sc.night ? 1 : 0}`}>
            <TrafficModel kind={d.kind} heavy={d.heavy as RigidVehicleId | undefined} length={d.length} body={d.color} helmet={d.helmet} lamp={!!sc.night} />
          </Baked>
        </group>
      )),
    [sc.traffic, sc.night],
  );
  // Chừa lề theo pixel quanh khung (vòng số + nhãn nổi phía trên người đi đường, nút điều khiển): vùng cảnh hẹp như iPad dọc
  // (bảng bên phải chiếm 432 px) hay điện thoại xoay ngang thì camera tự lùi xa hơn, không để nhãn lẹm dưới bảng.
  const pose = useMemo(() => {
    const fit = {
      ...layout,
      visibleX: Math.max(0.2, layout.visibleX - (2 * FRAME_PAD_X) / size.width),
      visibleY: Math.max(0.2, layout.visibleY - (2 * FRAME_PAD_Y) / size.height),
    };
    return boxPose(box, size.width, size.height, fit);
  }, [box, size.width, size.height, layout]);
  useEffect(() => invalidate(), [view, invalidate]);
  const center = useMemo(() => new THREE.Vector3(...pose.target), [pose]);

  return (
    <>
      {sc.night ? (
        <NightLights truckRef={truckRef} top={view === "top"} />
      ) : sc.rain ? (
        <RainLights top={view === "top"} />
      ) : (
        <SceneLights target={[center.x, 0, center.z]} />
      )}
      {sc.rain && view !== "top" && <Rain count={low ? 600 : 1400} />}
      {view === "cab" ? (
        <>
          <DriverSeat stateRef={truckRef} visible={visible} lookRef={look} mirrorRes={low ? 256 : touch ? 512 : 640} mirrorsPerFrame={low ? 1 : undefined} />
          <CabinInput goal={goal} aspect={aspect} visible={visible} tapEnabled={tapEnabled} onTap={handleTap} onUserLook={onUserLook} />
        </>
      ) : view === "walk" ? (
        <WalkAround truckRef={truckRef} />
      ) : seat ? (
        <SeatRig
          key={`${seat.source}:${seat.index}`}
          kind={(seat.source === "actor" ? sc.actors[seat.index].kind : sc.traffic![seat.index].kind) as SeatKind}
          heavy={seat.source === "traffic" ? sc.traffic![seat.index].heavy : undefined}
          poseRef={seatPose}
          layout={layout}
          mirrorRes={low ? 256 : touch ? 384 : 512}
          perFrame={low ? 1 : undefined}
        />
      ) : (
        <ViewControls
          pose={pose}
          poseKey={`dyn:${sc.id}:${size.width}x${size.height}:${sheet}`}
          instant={reducedMotion}
          offset={layout.offset}
          onUserControl={onUserLook}
          command={props.viewCommand ?? null}
        />
      )}
      {worldEl}
      {sc.props?.map((p, i) => (
        <Cone key={i} x={p.x} y={p.y} />
      ))}
      <Truck stateRef={truckRef} signal={sc.signal} insideLayer={view === "cab" ? LAYER_MIRROR_ONLY : undefined} />

      {sc.actors.map((a, i) => {
        const lb = labels?.[a.id];
        const ring = a.id === hitId ? RING.hit : spotted.has(a.id) ? RING.found : null;
        return (
          <group
            key={`${sc.id}:${a.id}`}
            ref={(g) => {
              groups.current[i] = g;
            }}
          >
            <ActorModel kind={a.kind} body={a.color} helmet={a.helmet} speed={() => runRef.current.actors[i]?.v ?? 0} lamp={!!sc.night && a.lamp !== false} />
            {ring && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                <ringGeometry args={[1.0, 1.25, 40]} />
                <meshBasicMaterial color={ring} transparent opacity={0.9} />
              </mesh>
            )}
            {lb && view === "top" && (
              <>
                <NumberBadge text={String(lb.n)} variant={lb.variant} position={[0, BADGE_Y, 0]} px={BADGE_PX} shift={labelShift[i]} />
                {/* Nhãn chữ luôn nằm ngay trên vòng số (dời theo pixel màn hình – nhìn từ trên xuống vẫn không đè) */}
                {lb.tag && <TagSprite text={lb.tag.text} tone={lb.tag.tone} position={[0, BADGE_Y, 0]} px={TAG_PX} shift={labelShift[i]} lift={TAG_LIFT} />}
              </>
            )}
          </group>
        );
      })}

      {trafficEls}

      {trails && view === "top" && sc.actors.map((a) => trails[a.id] && <Trail key={a.id} pts={trails[a.id]} color={a.color} />)}
      {blind && view === "top" && <BlindCellsMesh cells={blind} heading={blindHeading} />}
    </>
  );
}

/** Vệt đường đi (nét liền trên mặt đường). */
function Trail({ pts, color }: { pts: Vec2[]; color: string }) {
  const obj = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, 0.08, -p.y)));
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 2 });
    return new THREE.Line(geo, mat);
  }, [pts, color]);
  useEffect(
    () => () => {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    },
    [obj],
  );
  return <primitive object={obj} />;
}

const CELL_COLOR = { hidden: new THREE.Color("#E5383B"), convex: new THREE.Color("#F28C28") };

/** Ô vuông 1 m: chỗ tài xế không thể thấy (đỏ) / chỉ thấy rất nhỏ trong gương cầu lồi (cam) – lúc xe đứng chờ. */
function BlindCellsMesh({ cells, heading }: { cells: BlindCell[]; heading: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false }), []);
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

/** Cọc tiêu công trường (cam, vạch trắng phản quang). */
function Cone({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, 0, -y]}>
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.42, 0.06, 0.42]} />
        <meshStandardMaterial color="#1F2A44" />
      </mesh>
      <mesh position={[0, 0.4, 0]} castShadow>
        <coneGeometry args={[0.17, 0.72, 16]} />
        <meshStandardMaterial color="#F28C28" />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.105, 0.125, 0.12, 16, 1, true]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

/** 4 cột đèn đường ở 4 góc ngã tư (toạ độ thế giới x, y). */
const STREET_LAMPS: readonly [number, number][] = [
  [9.5, -14],
  [-9.5, 14],
  [14, 9.5],
  [-14, -9.5],
];

/**
 * Ánh sáng ban đêm: trời tối, sương mờ xa, ánh trăng yếu, đèn đường ở 4 góc ngã tư và đèn pha xe lớn (bám theo đầu xe
 * mỗi khung hình). Gương vẽ lại cùng cảnh này nên trong gương cũng tối – người không có đèn rất khó nhận ra.
 */
function NightLights({ truckRef, top }: { truckRef: { current: TruckState }; top?: boolean }) {
  const spotL = useRef<THREE.SpotLight>(null);
  const spotR = useRef<THREE.SpotLight>(null);
  const [tgtL] = useState(() => new THREE.Object3D());
  const [tgtR] = useState(() => new THREE.Object3D());
  useFrame(() => {
    const f = tractorFrame(truckRef.current);
    const fx = Math.cos(f.theta);
    const fy = Math.sin(f.theta);
    for (const [ref, tgt, side] of [
      [spotL, tgtL, -0.85],
      [spotR, tgtR, 0.85],
    ] as const) {
      // bên trái/phải xe: vuông góc hướng đi (x, y) → (fy, −fx) là bên phải
      const sx = f.x + fy * side;
      const sy = f.y - fx * side;
      ref.current?.position.set(sx + fx * 0.1, 1.0, -(sy + fy * 0.1));
      tgt.position.set(sx + fx * 18, 0, -(sy + fy * 18));
      tgt.updateMatrixWorld();
    }
  }, -2);
  return (
    <>
      <color attach="background" args={["#18233D"]} />
      <fog attach="fog" args={["#18233D", top ? 140 : 35, top ? 420 : 120]} />
      <hemisphereLight args={["#9AAEDB", "#2A3244", 0.95]} />
      <directionalLight position={[-30, 40, 20]} intensity={0.45} color="#A9BEEB" />
      {STREET_LAMPS.map(([x, y]) => (
        <group key={`${x}:${y}`}>
          <mesh position={[x, 3.4, -y]}>
            <cylinderGeometry args={[0.07, 0.09, 6.8, 8]} />
            <meshStandardMaterial color="#3A4150" />
          </mesh>
          <mesh position={[x, 6.85, -y]}>
            <sphereGeometry args={[0.22, 12, 8]} />
            <meshBasicMaterial color="#FFE7A8" />
          </mesh>
          <pointLight position={[x, 6.6, -y]} color="#FFD98A" intensity={70} distance={26} decay={1.5} />
        </group>
      ))}
      <primitive object={tgtL} />
      <primitive object={tgtR} />
      <spotLight ref={spotL} target={tgtL} color="#FFF4D8" intensity={110} distance={45} angle={0.45} penumbra={0.6} decay={1.3} />
      <spotLight ref={spotR} target={tgtR} color="#FFF4D8" intensity={110} distance={45} angle={0.45} penumbra={0.6} decay={1.3} />
    </>
  );
}

/** Thời gian "xuống xe kiểm tra phía sau" (giây) – DynGame giữ chế độ xem này đúng chừng ấy. */
export const WALK_SEC = 4;
/** Bảng bên phải trên màn thấp (điện thoại xoay ngang, cao ≤ 500 px): rộng 296 px + lề phải 12 + khe 8. */
export const SHORT_PANEL_PX = 316;

/**
 * "Xuống xe kiểm tra phía sau" ở cảnh 3D: camera ở tầm mắt người đứng (1,6 m), đi dọc hông trái (phía cửa tài xế) ra
 * tới góc sau rồi quay nhìn vào khoảng ngay sau đuôi xe – chỗ không gương nào thấy. Mô phỏng vẫn chạy (em nhỏ vẫn đi).
 */
function WalkAround({ truckRef }: { truckRef: { current: TruckState } }) {
  const { camera } = useThree();
  const t0 = useRef<number | null>(null);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const prev = cam.fov;
    cam.fov = 72;
    cam.updateProjectionMatrix();
    return () => {
      cam.fov = prev;
      cam.updateProjectionMatrix();
    };
  }, [camera]);
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), l: new THREE.Vector3() }), []);
  useFrame(({ clock }) => {
    if (t0.current === null) t0.current = clock.elapsedTime;
    const k = Math.min(1, (clock.elapsedTime - t0.current) / WALK_SEC);
    const st = truckRef.current;
    const tf = tractorFrame(st);
    const rf = trailerFrame(st);
    const u = TRACTOR_RECT.uMin - 0.75; // bên trái thân xe, cách ~0,75 m
    // Điểm trong khung đầu xe (cửa tài xế) và khung thùng xe (đuôi)
    const door = toWorld({ u, v: -1.3 }, tf);
    const rearSide = toWorld({ u, v: TRAILER_RECT.vMin + 0.9 }, rf);
    const corner = toWorld({ u: u + 0.15, v: TRAILER_RECT.vMin - 1.1 }, rf);
    const behind = toWorld({ u: 0.4, v: TRAILER_RECT.vMin - 3.0 }, rf);
    const alongBack = toWorld({ u, v: TRAILER_RECT.vMin - 2 }, rf);
    const ease = (x: number) => x * x * (3 - 2 * x);
    let pos: { x: number; y: number };
    let look: { x: number; y: number };
    let lookY = 1.3;
    if (k < 0.6) {
      // Đi dọc hông xe về phía sau, mắt nhìn dọc theo thân xe
      const a = ease(k / 0.6);
      pos = { x: door.x + (rearSide.x - door.x) * a, y: door.y + (rearSide.y - door.y) * a };
      look = alongBack;
    } else {
      // Bước ra góc sau, quay nhìn vào khoảng ngay sau đuôi xe (thấp xuống – trẻ nhỏ)
      const a = ease((k - 0.6) / 0.4);
      pos = { x: rearSide.x + (corner.x - rearSide.x) * a, y: rearSide.y + (corner.y - rearSide.y) * a };
      look = { x: alongBack.x + (behind.x - alongBack.x) * a, y: alongBack.y + (behind.y - alongBack.y) * a };
      lookY = 1.3 - 0.9 * a;
    }
    tmp.p.set(pos.x, 1.6, -pos.y);
    tmp.l.set(look.x, lookY, -look.y);
    camera.position.copy(tmp.p);
    camera.lookAt(tmp.l);
    camera.updateMatrixWorld(true);
  });
  return null;
}
