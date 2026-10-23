// Cảnh 3D của một tình huống: thế giới (vòng xoay…) + các xe chạy theo thời gian (đọc thời điểm từ ref mỗi khung hình
// – không render lại React), xi nhan nhấp nháy, nhãn nổi trên xe gây nguy hiểm, vòng cảnh báo khi va chạm / suýt va
// chạm, máy quay bám sau xe em hoặc nhìn từ trên cao.
import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Scooter } from "@/game/components/Scooter";
import { Pedestrian, SimpleCar } from "@/game/components/StreetProps";
import { RigidVehicle } from "@/game/components/BigVehicles";
import { TagSprite } from "@/game/components/Sprites";
import { headingToRotY } from "@/game/components/three-utils";
import type { Pose as FrontPose } from "@/game/logic/geometry";
import { RoundaboutWorld } from "./RoundaboutWorld";
import { SchoolStreetWorld } from "./SchoolStreetWorld";
import { actorsFor, movingPose, type Moving } from "./sim";
import { BODY, type Choice, type Situation } from "./types";

export type CamMode = "follow" | "top";

export interface SceneClock {
  /** Thời điểm đang vẽ (giây). */
  t: number;
}

const to3 = (x: number, y: number, h = 0): [number, number, number] => [x, h, -y];

/** Một xe: nhóm được đặt lại vị trí mỗi khung hình. */
function ActorView({ m, clock, hazard, mark }: { m: Moving; clock: MutableRefObject<SceneClock>; hazard: boolean; mark: MutableRefObject<"none" | "near" | "crash"> }) {
  const g = useRef<THREE.Group>(null);
  const poseRef = useRef<FrontPose>({ x: 0, y: 0, theta: 0 });
  const blinkL = useRef<THREE.Mesh>(null);
  const blinkR = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const k = m.a.kind;
  const body = BODY[k];
  useFrame(({ clock: c }) => {
    const t = clock.current.t;
    const p = movingPose(m, t);
    poseRef.current.x = p.x;
    poseRef.current.y = p.y;
    poseRef.current.theta = p.h;
    if (g.current) {
      g.current.visible = t >= (m.a.from ?? -Infinity);
      // gốc mô hình: xe đạp điện / xe máy ở giữa xe, người ở chân; ô tô ở cản trước
      const back = k === "me" || k === "moto" ? body.length / 2 : 0;
      g.current.position.set(p.x - Math.cos(p.h) * back, 0, -(p.y - Math.sin(p.h) * back));
      g.current.rotation.y = headingToRotY(p.h);
    }
    const on = Math.floor(c.elapsedTime / 0.35) % 2 === 0;
    const sig = m.a.signals?.find((s) => t >= s.from && t < s.to);
    if (blinkL.current) blinkL.current.visible = !!sig && sig.side === "left" && on;
    if (blinkR.current) blinkR.current.visible = !!sig && sig.side === "right" && on;
    if (ring.current) {
      ring.current.visible = hazard && mark.current !== "none";
      (ring.current.material as THREE.MeshBasicMaterial).color.set(mark.current === "crash" ? "#E5383B" : "#FFB000");
    }
  });
  const halfW = body.width / 2 + 0.15;
  const roof = k === "bus" ? 3.2 : k === "truck" ? 3.1 : k === "car" ? 1.6 : k === "door" ? 1.4 : k === "me" ? 1.05 : 1.9;
  // đèn xi nhan to, dễ thấy từ trên cao: đặt trên nóc hai bên (toạ độ của nhóm: −Z là phía trước)
  const zMid = k === "me" || k === "moto" ? 0 : body.length / 2;
  // xe em ở sát máy quay (nhìn sau lưng): đèn nhỏ, thấp ngang tay lái – không che màn hình
  const blinkR0 = k === "me" ? 0.11 : 0.28;
  return (
    <>
      <group ref={g}>
        {k === "me" && <Scooter bodyColor="#21A0C9" helmetColor="#FFC20E" />}
        {k === "moto" && <Scooter bodyColor={m.a.color ?? "#8E44AD"} helmetColor={m.a.helmet ?? "#FFFFFF"} />}
        {k === "car" && <SimpleCar color={m.a.color ?? "#B22222"} />}
        {k === "pedestrian" && (
          <group scale={m.a.look === "child" ? 0.72 : 1}>
            <Pedestrian />
          </group>
        )}
        {m.a.look === "guard" && (
          // bảo vệ: áo phản quang + biển dừng cầm tay giơ cao
          <>
            <mesh position={[0, 1.08, 0]}>
              <cylinderGeometry args={[0.215, 0.215, 0.36, 10]} />
              <meshStandardMaterial color="#F28C28" />
            </mesh>
            <mesh position={[0.32, 1.55, -0.05]}>
              <cylinderGeometry args={[0.025, 0.025, 1.1, 6]} />
              <meshStandardMaterial color="#5B6478" />
            </mesh>
            <mesh position={[0.32, 2.15, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.24, 0.03, 16]} />
              <meshBasicMaterial color="#E5383B" />
            </mesh>
          </>
        )}
        {k === "door" && (
          // cánh cửa ô tô mở ra: tấm sơn cùng màu xe + kính (gốc ở mép ngoài, thân tấm lùi về phía +Z)
          <>
            <mesh position={[0, 0.62, BODY.door.length / 2]}>
              <boxGeometry args={[0.07, 0.7, BODY.door.length]} />
              <meshStandardMaterial color={m.a.color ?? "#B22222"} />
            </mesh>
            <mesh position={[0, 1.15, BODY.door.length / 2 + 0.05]}>
              <boxGeometry args={[0.05, 0.42, BODY.door.length - 0.15]} />
              <meshStandardMaterial color="#22304A" />
            </mesh>
          </>
        )}
        <mesh ref={blinkL} position={[-halfW, roof, zMid]} visible={false}>
          <sphereGeometry args={[blinkR0, 10, 8]} />
          <meshBasicMaterial color="#FF9F1C" />
        </mesh>
        <mesh ref={blinkR} position={[halfW, roof, zMid]} visible={false}>
          <sphereGeometry args={[blinkR0, 10, 8]} />
          <meshBasicMaterial color="#FF9F1C" />
        </mesh>
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, zMid]} visible={false}>
          <ringGeometry args={[Math.max(body.length, 2) * 0.62, Math.max(body.length, 2) * 0.62 + 0.35, 40]} />
          <meshBasicMaterial color="#E5383B" transparent opacity={0.9} />
        </mesh>
        {m.a.label && hazard && <TagSprite text={m.a.label} tone="danger" position={[0, roof + 1.4, zMid]} px={26} />}
        {k === "me" && <TagSprite text="Em" tone="info" position={[0, 2.6, 0]} px={26} />}
      </group>
      {(k === "truck" || k === "bus") && <RigidVehicle id={k === "truck" ? "xe-tai" : "xe-buyt"} poseRef={poseRef} signal="none" />}
    </>
  );
}

/** Máy quay: bám sau lưng xe em (nhìn về phía trước) hoặc nhìn từ trên cao xuống quanh xe em. */
function Camera({ me, clock, mode }: { me: Moving; clock: MutableRefObject<SceneClock>; mode: MutableRefObject<CamMode> }) {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3(0, 30, 30));
  const look = useRef(new THREE.Vector3());
  const ready = useRef(false);
  /** Hướng máy quay: bám hướng xe nhưng trễ một chút (mượt khi xe đổi hướng / lách) */
  const head = useRef<number | null>(null);
  useFrame((_, dt) => {
    const p = movingPose(me, clock.current.t);
    if (head.current === null || !ready.current) head.current = p.h;
    else {
      const diff = Math.atan2(Math.sin(p.h - head.current), Math.cos(p.h - head.current));
      head.current += diff * (1 - Math.exp(-dt * 3));
    }
    const fx = Math.cos(head.current);
    const fy = Math.sin(head.current);
    const wantPos =
      mode.current === "top" ? new THREE.Vector3(p.x - fx * 6, 34, -(p.y - fy * 6) + 10) : new THREE.Vector3(p.x - fx * 7.5, 4.2, -(p.y - fy * 7.5));
    const wantLook = mode.current === "top" ? new THREE.Vector3(p.x + fx * 4, 0, -(p.y + fy * 4)) : new THREE.Vector3(p.x + fx * 7, 1.2, -(p.y + fy * 7));
    const k = ready.current ? 1 - Math.exp(-dt * 5) : 1;
    ready.current = true;
    pos.current.lerp(wantPos, k);
    look.current.lerp(wantLook, k);
    camera.position.copy(pos.current);
    camera.lookAt(look.current);
  });
  return null;
}

export function SituationScene({
  situation,
  choice,
  clock,
  camMode,
  mark,
}: {
  situation: Situation;
  choice: Choice | null;
  clock: MutableRefObject<SceneClock>;
  camMode: MutableRefObject<CamMode>;
  /** Đánh dấu xe gây nguy hiểm lúc xem hậu quả: vòng vàng (suýt va chạm) / đỏ (va chạm). */
  mark: MutableRefObject<"none" | "near" | "crash">;
}) {
  const moving = useMemo(() => actorsFor(situation, choice), [situation, choice]);
  const me = moving.find((x) => x.a.kind === "me")!;
  // trạm xe buýt: đúng chỗ xe buýt dừng (nếu tình huống có xe buýt dừng hẳn), lệch sang vỉa hè bên phải
  const busStop = useMemo(() => {
    const bus = moving.find((x) => x.a.kind === "bus");
    if (!bus) return undefined;
    const p = movingPose(bus, situation.duration);
    const back = BODY.bus.length / 2;
    return { x: p.x - Math.cos(p.h) * back + Math.sin(p.h) * 3.2, y: p.y - Math.sin(p.h) * back - Math.cos(p.h) * 3.2 };
  }, [moving, situation.duration]);
  return (
    <>
      <color attach="background" args={["#CFE8F5"]} />
      <fog attach="fog" args={["#CFE8F5", 70, 190]} />
      <hemisphereLight args={["#FFFFFF", "#7A8C6A", 0.9]} />
      <directionalLight position={to3(30, -20, 60)} intensity={1.6} />
      {situation.scene === "vong-xoay" && <RoundaboutWorld busStop={busStop} />}
      {situation.scene === "truong-hoc" && <SchoolStreetWorld opts={situation.street ?? { school: "tieu-hoc" }} />}
      {moving.map((m) => (
        <ActorView key={m.a.id} m={m} clock={clock} hazard={m.a.id === situation.hazard} mark={mark} />
      ))}
      <Camera me={me} clock={clock} mode={camMode} />
    </>
  );
}
