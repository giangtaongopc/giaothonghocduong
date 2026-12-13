// CẢNH 3D "ĐOẠN ĐƯỜNG CÓ TÌNH HUỐNG" (GĐ5): đường thẳng hai chiều + vỉa hè, biển QCVN 41 (Signs3D), vạch người đi bộ và
// trường học, rào chắn + cọc tiêu đoạn thi công, toà nhà đang cháy (hình minh hoạ). Xe / học sinh đặt lại mỗi khung hình
// theo đồng hồ và tư thế của roadSim (không dựng lại React). Xe dùng bộ mô hình chung SceneVehicle.
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import * as THREE from "three";
import type { VehicleKind } from "../../../supabase/functions/_shared/algo/yield/scene.ts";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { TagSprite } from "@/game/components/Sprites";
import { Pedestrian } from "@/game/components/StreetProps";
import { BlobShadow, isQuay, ToonLights, ToonSky } from "@/game/components/Toon";
import { colorOfKind } from "@/game/theme";
import { Signs3D } from "@/signs/Signs3D";
import { useTx } from "@/i18n/tx";
import { SceneVehicle } from "../SceneVehicle";
import { Cam, roofOf, SignBillboards, useNoPageWheel } from "../YieldScene3D";
import { layoutOf, poseAt, ROAD_END, ROAD_HALF, SIDEWALK, type RoadActor, type RoadLayout, type RoadResult } from "./roadSim";

const ROAD = "#5B6068";
const LINE = "#F4F4F4";
const WALK = "#D8D2C4";
const GRASS = "#A9CF8C";

function Box({ x, y, w, l, h, z = 0, color }: { x: number; y: number; w: number; l: number; h: number; z?: number; color: string }) {
  // x, y: tâm trên bản đồ; l: dọc trục x (Đông – Tây), w: dọc trục y
  return (
    <mesh position={[x, z + h / 2, -y]}>
      <boxGeometry args={[l, h, w]} />
      <meshLambertMaterial color={color} />
    </mesh>
  );
}

function Road({ lay }: { lay: RoadLayout }) {
  const dashes = useMemo(() => {
    const xs: number[] = [];
    for (let x = -ROAD_END; x < ROAD_END; x += 6) {
      const c = lay.crosswalk;
      if (c && x + 3 > c[0] - 1 && x < c[1] + 1) continue;
      xs.push(x + 1.5);
    }
    return xs;
  }, [lay]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[ROAD_END * 2 + 60, 120]} />
        <meshLambertMaterial color={GRASS} />
      </mesh>
      <Box x={0} y={0} w={ROAD_HALF * 2} l={ROAD_END * 2} h={0.02} color={ROAD} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Box x={0} y={s * ((ROAD_HALF + SIDEWALK) / 2)} w={SIDEWALK - ROAD_HALF} l={ROAD_END * 2} h={0.15} color={WALK} />
          <Box x={0} y={s * (ROAD_HALF - 0.25)} w={0.15} l={ROAD_END * 2} h={0.03} color={LINE} />
        </group>
      ))}
      {dashes.map((x) => (
        <Box key={x} x={x} y={0} w={0.15} l={3} h={0.03} color={LINE} />
      ))}
      {lay.crosswalk &&
        Array.from({ length: 8 }, (_, i) => -ROAD_HALF + 0.55 + i * 0.85).map((y) => (
          <Box key={y} x={(lay.crosswalk![0] + lay.crosswalk![1]) / 2} y={y} w={0.45} l={lay.crosswalk![1] - lay.crosswalk![0]} h={0.035} color={LINE} />
        ))}
    </group>
  );
}

/** Trường học phía Bắc đường (sau đường khi nhìn từ máy quay): dãy lớp + cổng + cột cờ (minh hoạ). */
function School({ x }: { x: number }) {
  const y = SIDEWALK + 9;
  return (
    <group>
      <Box x={x} y={y} w={9} l={34} h={7} color="#F2C14E" />
      <Box x={x} y={y} w={9.6} l={35} h={0.6} z={7} color="#C2412D" />
      {[-12, -6, 0, 6, 12].map((dx) => [1.6, 4.6].map((z) => <Box key={`${dx}${z}`} x={x + dx} y={y - 4.55} w={0.1} l={2.6} h={1.5} z={z} color="#5DA9E9" />))}
      <Box x={x - 3} y={SIDEWALK + 0.2} w={0.4} l={0.4} h={2.6} color="#E8E8E8" />
      <Box x={x + 3} y={SIDEWALK + 0.2} w={0.4} l={0.4} h={2.6} color="#E8E8E8" />
      <Box x={x} y={SIDEWALK + 0.2} w={0.3} l={6.4} h={0.5} z={2.6} color="#1F4E9C" />
      <Box x={x + 14} y={SIDEWALK + 2.5} w={0.12} l={0.12} h={9} color="#CFCFCF" />
      <Box x={x + 14.9} y={SIDEWALK + 2.5} w={0.05} l={1.6} h={1.1} z={7.7} color="#D7262B" />
    </group>
  );
}

/** Đoạn thi công: rào chắn sọc cam – trắng chắn làn đi Đông, cọc tiêu vát, máy đào + đống đất (minh hoạ). */
function Works({ w }: { w: NonNullable<RoadLayout["works"]> }) {
  const cones = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    for (let i = 0; i <= 7; i++) {
      const u = i / 7;
      out.push({ x: w.from - w.taper + u * w.taper, y: -ROAD_HALF + 0.4 + u * (ROAD_HALF - 0.65) });
    }
    for (let i = 0; i <= 4; i++) out.push({ x: w.to + (i / 4) * 4, y: -0.25 - (i / 4) * (ROAD_HALF - 0.65) });
    return out;
  }, [w]);
  const bars = useMemo(() => {
    const out: number[] = [];
    for (let x = w.from; x < w.to; x += 2) out.push(x + 1);
    return out;
  }, [w]);
  return (
    <group>
      <Box x={(w.from + w.to) / 2} y={-ROAD_HALF / 2} w={ROAD_HALF - 0.6} l={w.to - w.from} h={0.04} color="#8B6B4A" />
      {bars.map((x, i) => (
        <group key={x}>
          <Box x={x} y={-0.3} w={0.15} l={1.9} h={0.35} z={0.55} color={i % 2 ? "#F4F4F4" : "#F36C21"} />
          <Box x={x - 0.85} y={-0.3} w={0.12} l={0.12} h={1} color="#444" />
        </group>
      ))}
      {cones.map((c) => (
        <mesh key={`${c.x}:${c.y}`} position={[c.x, 0.38, -c.y]}>
          <coneGeometry args={[0.22, 0.75, 10]} />
          <meshLambertMaterial color="#F36C21" />
        </mesh>
      ))}
      {/* máy đào */}
      <Box x={2} y={-1.9} w={2.2} l={3.4} h={1.4} z={0.4} color="#F2B705" />
      <Box x={1.4} y={-1.9} w={1.6} l={1.6} h={1.3} z={1.8} color="#F2B705" />
      <mesh position={[4.3, 2.3, 1.9]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[3.2, 0.35, 0.35]} />
        <meshLambertMaterial color="#D99A00" />
      </mesh>
      <mesh position={[-3, 0.5, 1.8]}>
        <sphereGeometry args={[1.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshLambertMaterial color="#9C7A54" />
      </mesh>
    </group>
  );
}

/** Toà nhà đang cháy (minh hoạ): lửa nhấp nháy + khói. */
function Fire({ f }: { f: NonNullable<RoadLayout["fire"]> }) {
  const flames = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const g = flames.current;
    if (!g) return;
    g.children.forEach((c, i) => {
      const s = 0.8 + 0.25 * Math.sin(clock.elapsedTime * 7 + i * 1.7);
      c.scale.set(s, 0.85 + 0.3 * Math.sin(clock.elapsedTime * 5 + i), s);
    });
  });
  return (
    <group>
      <Box x={f.x} y={f.y - 3} w={10} l={14} h={9} color="#B8A58E" />
      <Box x={f.x} y={f.y - 3} w={10.4} l={14.4} h={0.5} z={9} color="#6D5D4B" />
      <Box x={f.x - 3} y={-(SIDEWALK - 0.3)} w={1.2} l={10} h={0.02} z={0.15} color="#8A8A8A" />
      <group ref={flames}>
        {[
          [-4, 2, 9.4],
          [0, 1.5, 9.4],
          [4, 2.5, 9.4],
          [-2, 2.1, 5],
          [3, 2.1, 4.2],
        ].map(([dx, dy, z], i) => (
          <mesh key={i} position={[f.x + dx, z + 1.2, -(f.y + dy - 3)]}>
            <coneGeometry args={[1.1, 3.2, 8]} />
            <meshBasicMaterial color={i % 2 ? "#FF7B1C" : "#FFB400"} />
          </mesh>
        ))}
      </group>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[f.x - 1 + i * 1.2, 13 + i * 2.6, -(f.y - 3 - i * 1.5)]}>
          <sphereGeometry args={[2 + i * 0.7, 10, 8]} />
          <meshLambertMaterial color="#5A5A5A" transparent opacity={0.55 - i * 0.1} />
        </mesh>
      ))}
    </group>
  );
}

/** Đèn ưu tiên đỏ nhấp nháy trên nóc xe chữa cháy (gốc toạ độ: cản trước, xe hướng +X). */
function Beacon() {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const on = Math.floor(clock.elapsedTime * 4) % 2 === 0;
    if (a.current) a.current.visible = on;
    if (b.current) b.current.visible = !on;
  });
  return (
    <group position={[-1.1, 3.25, 0]}>
      <mesh ref={a} position={[0, 0, 0.55]}>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshBasicMaterial color="#FF1A1A" />
      </mesh>
      <mesh ref={b} position={[0, 0, -0.55]}>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshBasicMaterial color="#FF1A1A" />
      </mesh>
    </group>
  );
}

function Mover({
  a,
  r,
  clock,
  tag,
  tone,
  beacon,
}: {
  a: RoadActor;
  r: RoadResult;
  clock: { current: number };
  tag: string;
  tone: "info" | "warn" | "danger" | "safe";
  beacon: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const frames = r.frames[a.id];
  const ped = a.kind === "hoc-sinh";
  const place = () => {
    const g = ref.current;
    if (!g) return;
    const p = poseAt(frames, r.dt, clock.current);
    g.position.set(p.x, ped ? 0.15 : 0, -p.y);
    g.rotation.set(0, ped ? p.h - Math.PI / 2 : p.h, 0);
  };
  useLayoutEffect(place);
  useFrame(place);
  if (ped)
    return (
      <group ref={ref}>
        <group scale={0.82}>
          <Pedestrian />
        </group>
        <TagSprite text={tag} tone={tone} position={[0, 1.7, 0]} px={26} bubble />
      </group>
    );
  const kind = a.kind as VehicleKind;
  return (
    <group ref={ref}>
      <SceneVehicle kind={kind} color={colorOfKind(kind)} front={{ x: 0, y: 0 }} center={{ x: -a.len / 2, y: 0 }} heading={0} />
      <group position={[-a.len / 2, 0, 0]}>
        <BlobShadow w={a.width} l={a.len} />
      </group>
      {beacon && <Beacon />}
      <TagSprite text={tag} tone={tone} position={[a.len < 3 ? -a.len / 2 : -1.5, roofOf(kind), 0]} px={30} bubble />
    </group>
  );
}

/** Máy quay bám theo một xe (phía sau, trên cao). */
function Chase({ frames, dt, clock }: { frames: RoadResult["frames"][string]; dt: number; clock: { current: number } }) {
  const { camera } = useThree();
  useFrame(() => {
    const p = poseAt(frames, dt, clock.current);
    const c = Math.cos(p.h);
    const s = Math.sin(p.h);
    camera.position.set(p.x - c * 20, 11, -(p.y - s * 20) + 10);
    camera.lookAt(p.x + c * 12, 0, -(p.y + s * 12));
  });
  return null;
}

export function RoadScene3D({
  r,
  clock,
  t,
  tags,
  tones,
  follow,
  className = "",
}: {
  r: RoadResult;
  clock: { current: number };
  /** Thời điểm (cập nhật thưa) – để đổi màu nhãn. */
  t: number;
  tags: Readonly<Record<string, string>>;
  tones: Readonly<Record<string, "info" | "warn" | "danger" | "safe">>;
  /** Máy quay bám theo xe này (không có: toàn cảnh, kéo / xoay được). */
  follow: string | null;
  className?: string;
}) {
  const tx = useTx("nhuongDuong");
  const lay = useMemo(() => layoutOf(r.case), [r.case]);
  const [quay] = useState(isQuay);
  const root = useRef<HTMLDivElement>(null);
  useNoPageWheel(root);
  const wide = r.case === "dam-chay";
  // nhìn từ phía Nam, hơi cao: đường nằm ngang khung, trường học / toà nhà phía sau đường không che xe
  const cam = wide
    ? { pos: [6, quay ? 76 : 56, quay ? 74 : 52] as const, target: [6, 0, -2] as const }
    : { pos: [0, quay ? 50 : 30, quay ? 52 : 30] as const, target: [0, 0, -2] as const };
  const signals = r.case === "dam-chay" && !r.contrast;
  void t;
  return (
    <div ref={root} className={`relative overscroll-contain ${className}`}>
      <SafeCanvas
        className="absolute inset-0"
        fov={45}
        allowShadows={false}
        label={tx("Cảnh 3D đoạn đường: các xe, người đi bộ, biển báo và tình huống trên đường")}
        fallback={
          <p className="grid h-full place-items-center p-4 text-center text-sm text-muted">{tx("Máy không vẽ được cảnh 3D – xem lời giải thích bên cạnh.")}</p>
        }
      >
        <ToonSky fog={[120, 300]} />
        <ToonLights />
        <Cam pos={cam.pos} target={cam.target} />
        <MapControls
          makeDefault
          enabled={!follow}
          target={cam.target as unknown as [number, number, number]}
          maxPolarAngle={1.4}
          minDistance={8}
          maxDistance={180}
          enableDamping
        />
        {follow && r.frames[follow] && <Chase frames={r.frames[follow]} dt={r.dt} clock={clock} />}
        <Road lay={lay} />
        {lay.schoolX != null && <School x={lay.schoolX} />}
        {lay.works && <Works w={lay.works} />}
        {lay.fire && <Fire f={lay.fire} />}
        <Signs3D spots={lay.signs} />
        <SignBillboards spots={lay.signs} />
        {r.actors.map((a) => (
          <Mover key={a.id} a={a} r={r} clock={clock} tag={tags[a.id] ?? a.tag} tone={tones[a.id] ?? "info"} beacon={signals && a.kind === "xe-chua-chay"} />
        ))}
      </SafeCanvas>
    </div>
  );
}
