// Cảnh 3D của một tình huống: thế giới (vòng xoay…) + các xe chạy theo thời gian (đọc thời điểm từ ref mỗi khung hình
// – không render lại React), xi nhan nhấp nháy, nhãn nổi trên xe gây nguy hiểm, vòng cảnh báo khi va chạm / suýt va
// chạm, máy quay bám sau xe em hoặc nhìn từ trên cao.
import { useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Scooter, type Blink } from "@/game/components/Scooter";
import { Pedestrian, SimpleCar } from "@/game/components/StreetProps";
import { RigidVehicle } from "@/game/components/BigVehicles";
import { TagSprite } from "@/game/components/Sprites";
import { BlobShadow, InkOutline, isQuay, ToonLights, ToonSky } from "@/game/components/Toon";
import { headingToRotY } from "@/game/components/three-utils";
import type { Pose as FrontPose } from "@/game/logic/geometry";
import { World, type LightState } from "@/game/components/World";
import { HemWorld } from "./HemWorld";
import { OverpassWorld } from "./OverpassWorld";
import { RailWorld } from "./RailWorld";
import { RoundaboutWorld } from "./RoundaboutWorld";
import { SchoolStreetWorld } from "./SchoolStreetWorld";
import { KhucCuaWorld, NgaBaWorld } from "./RoadWorlds";
import { Signs3D } from "@/signs/Signs3D";
import { signsOf } from "./variants";
import { groundAt } from "./street";
import { useSkin } from "@/game/skins/store";
import { actorsFor, movingPose, type Moving } from "./sim";
import { BODY, type Choice, type Situation } from "./types";
import { useTx } from "@/i18n/tx";

export type CamMode = "follow" | "top";

export interface SceneClock {
  /** Thời điểm đang vẽ (giây). */
  t: number;
}

const to3 = (x: number, y: number, h = 0): [number, number, number] => [x, h, -y];

/** Xe đạp điện của em – màu theo giao diện xe "xe-em" (quản trị đổi được). */
/** Xe hai bánh: xi nhan là bóng trước + sau trên chính mô hình xe (Scooter), không dùng quả cầu trên nóc. */
const TWO_WHEEL = new Set<string>(["me", "moto", "cargo"]);

/** Vật có bóng tròn mờ dưới thân (xe và người). */
const BLOB_KINDS = new Set<string>(["me", "moto", "car", "truck", "bus", "pedestrian", "ambulance", "firetruck", "cargo"]);

function MyScooter({ blink }: { blink: { current: Blink } }) {
  const skin = useSkin("xe-em");
  return <Scooter bodyColor={skin.colors.body} helmetColor={skin.colors.helmet} blink={blink} />;
}

/** Một xe: nhóm được đặt lại vị trí mỗi khung hình. */
function ActorView({
  m,
  clock,
  hazard,
  mark,
  scene,
  camMode,
}: {
  m: Moving;
  clock: MutableRefObject<SceneClock>;
  hazard: boolean;
  mark: MutableRefObject<"none" | "near" | "crash">;
  scene: string;
  camMode: MutableRefObject<CamMode>;
}) {
  const tx = useTx("tinhHuong");
  const g = useRef<THREE.Group>(null);
  const poseRef = useRef<FrontPose>({ x: 0, y: 0, theta: 0 });
  const blinkL = useRef<THREE.Mesh>(null);
  const blinkR = useRef<THREE.Mesh>(null);
  const blink = useRef<Blink>({ left: false, right: false });
  const ring = useRef<THREE.Mesh>(null);
  const rider = useRef<THREE.Group>(null);
  const held = useRef<THREE.Mesh>(null);
  const meTag = useRef<THREE.Group>(null);
  const lights = useRef<[THREE.Mesh | null, THREE.Mesh | null]>([null, null]);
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
      const gx = p.x - Math.cos(p.h) * back;
      const gy = p.y - Math.sin(p.h) * back;
      g.current.position.set(gx, groundAt(scene, gx, gy), -gy);
      g.current.rotation.y = headingToRotY(p.h);
    }
    const on = Math.floor(c.elapsedTime / 0.35) % 2 === 0;
    const sig = m.a.signals?.find((s) => t >= s.from && t < s.to);
    if (blinkL.current) blinkL.current.visible = !!sig && sig.side === "left" && on;
    if (blinkR.current) blinkR.current.visible = !!sig && sig.side === "right" && on;
    blink.current.left = !!sig && sig.side === "left" && on;
    blink.current.right = !!sig && sig.side === "right" && on;
    if (rider.current && m.a.passenger) rider.current.visible = t < m.a.passenger.until;
    if (held.current && m.a.passenger) held.current.visible = t < (m.a.passenger.dropAt ?? Infinity);
    // máy quay bám sau lưng: không cần nhãn "Em" (dễ lẫn sang xe phía trước); nhìn trên cao thì hiện
    if (meTag.current) meTag.current.visible = camMode.current === "top";
    // đèn ưu tiên nhấp nháy màu đỏ, hai bóng thay nhau (Luật 36 Điều 27 khoản 3 điểm a)
    const f = Math.floor(c.elapsedTime / 0.18) % 2;
    if (lights.current[0]) lights.current[0].visible = f === 0;
    if (lights.current[1]) lights.current[1].visible = f === 1;
    if (k === "helmet" && g.current) {
      // mũ rơi từ tay em nhỏ (cao ~1 m) xuống mặt đường trong 0,35 s
      const f = Math.min(1, Math.max(0, (t - (m.a.from ?? 0)) / 0.35));
      g.current.position.y += 1.0 * (1 - f * f);
    }
    if (ring.current) {
      ring.current.visible = hazard && mark.current !== "none";
      (ring.current.material as THREE.MeshBasicMaterial).color.set(mark.current === "crash" ? "#E5383B" : "#FFB000");
    }
  });
  const halfW = body.width / 2 + 0.15;
  const roof =
    k === "bus"
      ? 3.2
      : k === "truck"
        ? 3.1
        : k === "car"
          ? 1.6
          : k === "door"
            ? 1.4
            : k === "me"
              ? 1.05
              : k === "ambulance"
                ? 2.6
                : k === "firetruck"
                  ? 3.2
                  : k === "train"
                    ? 4.4
                    : k === "ball" || k === "obstacle"
                      ? 0.6
                      : 1.9;
  // đèn xi nhan to, dễ thấy từ trên cao: đặt trên nóc hai bên (toạ độ của nhóm: −Z là phía trước)
  const zMid = k === "me" || k === "moto" ? 0 : body.length / 2;
  // xe em ở sát máy quay (nhìn sau lưng): đèn nhỏ, thấp ngang tay lái – không che màn hình
  const blinkR0 = k === "me" ? 0.11 : 0.28;
  return (
    <>
      <group ref={g}>
        {BLOB_KINDS.has(k) && <BlobShadow w={Math.max(0.6, body.width)} l={Math.max(0.6, body.length)} z={zMid} />}
        <InkOutline deps={[k]}>
          {k === "me" && <MyScooter blink={blink} />}
          {k === "moto" && <Scooter ride={m.a.ride ?? "xe-may"} bodyColor={m.a.color ?? "#8E44AD"} helmetColor={m.a.helmet ?? "#FFFFFF"} blink={blink} />}
          {k === "car" && <SimpleCar color={m.a.color ?? "#B22222"} />}
          {k === "pedestrian" && (
            <group scale={m.a.look === "child" ? 0.72 : 1}>
              <Pedestrian />
            </group>
          )}
          {(m.a.look === "guard" || m.a.look === "worker") && (
            // áo phản quang (bảo vệ, công nhân vệ sinh)
            <mesh position={[0, 1.08, 0]}>
              <cylinderGeometry args={[0.215, 0.215, 0.36, 10]} />
              <meshLambertMaterial color={m.a.look === "worker" ? "#FF8C1A" : "#F28C28"} />
            </mesh>
          )}
          {m.a.passenger && (
            // em nhỏ ngồi sau người lái, tay trái cầm mũ bảo hiểm chìa ra ngoài
            <group ref={rider}>
              <mesh position={[0, 1.08, 0.66]}>
                <capsuleGeometry args={[0.13, 0.24, 4, 8]} />
                <meshLambertMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[0, 1.4, 0.68]}>
                <sphereGeometry args={[0.11, 12, 10]} />
                <meshLambertMaterial color="#F2C49B" />
              </mesh>
              <mesh position={[0, 1.44, 0.69]}>
                <sphereGeometry args={[0.115, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshLambertMaterial color="#2B2B2B" />
              </mesh>
              <mesh position={[-0.2, 1.1, 0.6]} rotation={[0, 0, -1.1]}>
                <capsuleGeometry args={[0.04, 0.26, 3, 6]} />
                <meshLambertMaterial color="#FFFFFF" />
              </mesh>
              <mesh ref={held} position={[-0.36, 1.0, 0.58]}>
                <sphereGeometry args={[0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshLambertMaterial color={m.a.passenger.helmet ?? "#E5383B"} />
              </mesh>
            </group>
          )}
          {k === "helmet" && (
            <mesh position={[0, 0.02, 0]} rotation={[0.4, 0, 0.3]}>
              <sphereGeometry args={[0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshLambertMaterial color={m.a.color ?? "#E5383B"} />
            </mesh>
          )}
          {k === "ball" && (
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.12, 14, 10]} />
              <meshLambertMaterial color={m.a.color ?? "#FFC20E"} />
            </mesh>
          )}
          {k === "obstacle" && (
            // nắp hố ga trồi lên khỏi mặt đường
            <>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.45, 0.5, 0.12, 20]} />
                <meshLambertMaterial color="#3B3F46" />
              </mesh>
              <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.2, 0.32, 20]} />
                <meshLambertMaterial color="#5C626C" />
              </mesh>
            </>
          )}
          {k === "cargo" && (
            // xe máy thồ bó ống nước dài: hàng chìa ra trước và sau xe
            <>
              <group position={[0, 0, BODY.cargo.length / 2]}>
                <Scooter ride={m.a.ride ?? "xe-may"} bodyColor={m.a.color ?? "#7F8C8D"} helmetColor={m.a.helmet ?? "#FFFFFF"} blink={blink} />
              </group>
              <mesh position={[0.15, 1.05, BODY.cargo.length / 2]}>
                <boxGeometry args={[0.3, 0.22, BODY.cargo.length]} />
                <meshLambertMaterial color="#D9DDE3" />
              </mesh>
              <mesh position={[0.15, 1.05, BODY.cargo.length - 0.1]}>
                <boxGeometry args={[0.32, 0.24, 0.2]} />
                <meshBasicMaterial color="#E5383B" />
              </mesh>
            </>
          )}
          {(k === "ambulance" || k === "firetruck") && <Emergency kind={k} lights={lights} />}
          {k === "train" && (
            // đầu máy + 2 toa (gốc ở mũi đầu máy, thân lùi về phía +Z)
            <>
              <mesh position={[0, 2.15, 8]}>
                <boxGeometry args={[3.1, 3.9, 16]} />
                <meshLambertMaterial color="#1F4E9C" />
              </mesh>
              <mesh position={[0, 1.4, 8]}>
                <boxGeometry args={[3.14, 0.4, 16.05]} />
                <meshLambertMaterial color="#FFC20E" />
              </mesh>
              {[24.4, 40.2].map((z) => (
                <mesh key={z} position={[0, 2.1, z]}>
                  <boxGeometry args={[3.0, 3.6, 15.2]} />
                  <meshLambertMaterial color="#2E7D4F" />
                </mesh>
              ))}
            </>
          )}
          {m.a.look === "guard" && (
            // bảo vệ: áo phản quang + biển dừng cầm tay giơ cao
            <>
              <mesh position={[0.32, 1.55, -0.05]}>
                <cylinderGeometry args={[0.025, 0.025, 1.1, 6]} />
                <meshLambertMaterial color="#5B6478" />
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
                <meshLambertMaterial color={m.a.color ?? "#B22222"} />
              </mesh>
              <mesh position={[0, 1.15, BODY.door.length / 2 + 0.05]}>
                <boxGeometry args={[0.05, 0.42, BODY.door.length - 0.15]} />
                <meshLambertMaterial color="#22304A" />
              </mesh>
            </>
          )}
        </InkOutline>
        {!TWO_WHEEL.has(k) && (
          <>
            <mesh ref={blinkL} position={[-halfW, roof, zMid]} visible={false}>
              <sphereGeometry args={[blinkR0, 10, 8]} />
              <meshBasicMaterial color="#FF9F1C" />
            </mesh>
            <mesh ref={blinkR} position={[halfW, roof, zMid]} visible={false}>
              <sphereGeometry args={[blinkR0, 10, 8]} />
              <meshBasicMaterial color="#FF9F1C" />
            </mesh>
          </>
        )}
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, zMid]} visible={false}>
          <ringGeometry args={[Math.max(body.length, 2) * 0.62, Math.max(body.length, 2) * 0.62 + 0.35, 40]} />
          <meshBasicMaterial color="#E5383B" transparent opacity={0.9} />
        </mesh>
        {m.a.label && hazard && <TagSprite text={tx(m.a.label)} tone="danger" position={[0, roof + 0.5, Math.min(zMid, 1.2)]} px={26} bubble />}
        {k === "me" && (
          <group ref={meTag}>
            <TagSprite text={tx("Em")} tone="info" position={[0, 2.2, 0]} px={26} bubble />
          </group>
        )}
      </group>
      {(k === "truck" || k === "bus") && (
        <InkOutline>
          <RigidVehicle id={k === "truck" ? "xe-tai" : "xe-buyt"} poseRef={poseRef} signal="none" />
        </InkOutline>
      )}
    </>
  );
}

/** Xe cứu thương (trắng, sọc đỏ) / xe chữa cháy (đỏ): thân hộp + cabin + giàn đèn nóc 2 bóng đỏ thay nhau nhấp nháy. */
export function Emergency({ kind, lights }: { kind: "ambulance" | "firetruck"; lights: MutableRefObject<[THREE.Mesh | null, THREE.Mesh | null]> }) {
  const b = BODY[kind];
  const fire = kind === "firetruck";
  const h = fire ? 2.9 : 2.4;
  const body = fire ? "#C62828" : "#F5F6F8";
  return (
    // gốc ở cản trước, thân lùi về phía +Z
    <group>
      <mesh position={[0, 0.45, b.length / 2]}>
        <boxGeometry args={[b.width, 0.5, b.length]} />
        <meshLambertMaterial color="#2B2B2B" />
      </mesh>
      <mesh position={[0, 0.7 + (h - 0.7) / 2, b.length / 2 + (fire ? 0.6 : 0.4)]}>
        <boxGeometry args={[b.width, h - 0.7, b.length - (fire ? 1.2 : 0.8)]} />
        <meshLambertMaterial color={body} />
      </mesh>
      <mesh position={[0, 0.7 + (h - 1.1) / 2, fire ? 0.55 : 0.4]}>
        <boxGeometry args={[b.width - 0.05, h - 1.1, fire ? 1.1 : 0.8]} />
        <meshLambertMaterial color={body} />
      </mesh>
      {/* kính lái */}
      <mesh position={[0, h - 0.75, 0.02]}>
        <boxGeometry args={[b.width - 0.3, 0.55, 0.06]} />
        <meshLambertMaterial color="#22304A" />
      </mesh>
      {fire ? (
        // thang trên nóc
        <mesh position={[0, h + 0.15, b.length / 2 + 0.4]}>
          <boxGeometry args={[0.8, 0.15, b.length - 1.8]} />
          <meshLambertMaterial color="#CFD3D8" />
        </mesh>
      ) : (
        <>
          <mesh position={[b.width / 2 + 0.01, 1.35, b.length / 2 + 0.4]}>
            <boxGeometry args={[0.02, 0.28, b.length - 0.9]} />
            <meshBasicMaterial color="#D7262B" />
          </mesh>
          <mesh position={[-b.width / 2 - 0.01, 1.35, b.length / 2 + 0.4]}>
            <boxGeometry args={[0.02, 0.28, b.length - 0.9]} />
            <meshBasicMaterial color="#D7262B" />
          </mesh>
        </>
      )}
      {/* giàn đèn ưu tiên */}
      <mesh position={[0, h + 0.05, fire ? 0.6 : 0.45]}>
        <boxGeometry args={[1.2, 0.12, 0.3]} />
        <meshLambertMaterial color="#3A3F48" />
      </mesh>
      {[-0.35, 0.35].map((x, i) => (
        <mesh
          key={x}
          ref={(el) => {
            lights.current[i] = el;
          }}
          position={[x, h + 0.2, fire ? 0.6 : 0.45]}
        >
          <boxGeometry args={[0.45, 0.2, 0.32]} />
          <meshBasicMaterial color="#FF1E1E" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Máy quay: bám sau lưng xe em (nhìn về phía trước) hoặc nhìn từ trên cao xuống quanh xe em. */
function Camera({ me, clock, mode, scene }: { me: Moving; clock: MutableRefObject<SceneClock>; mode: MutableRefObject<CamMode>; scene: string }) {
  const { camera } = useThree();
  const pos = useRef(new THREE.Vector3(0, 30, 30));
  const look = useRef(new THREE.Vector3());
  const ready = useRef(false);
  const [quay] = useState(isQuay);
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
    // xe em đang lên dốc cầu: máy quay nâng theo mặt đường
    const gz = groundAt(scene, p.x, p.y);
    // quay video dọc: máy sau lưng xe em, cách 15 m, nghiêng 40°, nhìn hơi về phía trước
    const wantPos = quay
      ? new THREE.Vector3(p.x - fx * 11.5, 9.6 + gz, -(p.y - fy * 11.5))
      : mode.current === "top"
        ? new THREE.Vector3(p.x - fx * 6, 34 + gz, -(p.y - fy * 6) + 10)
        : new THREE.Vector3(p.x - fx * 7.5, 4.2 + gz, -(p.y - fy * 7.5));
    const wantLook = quay
      ? new THREE.Vector3(p.x + fx * 3, gz, -(p.y + fy * 3))
      : mode.current === "top"
        ? new THREE.Vector3(p.x + fx * 4, gz, -(p.y + fy * 4))
        : new THREE.Vector3(p.x + fx * 7, 1.2 + gz, -(p.y + fy * 7));
    const k = ready.current ? 1 - Math.exp(-dt * 5) : 1;
    ready.current = true;
    pos.current.lerp(wantPos, k);
    look.current.lerp(wantLook, k);
    camera.position.copy(pos.current);
    camera.lookAt(look.current);
  });
  return null;
}

/** Ngã tư: màu đèn hướng Bắc – Nam theo thời gian cảnh (mốc cuối cùng ≤ t). */
function lightAt(list: Situation["lights"], t: number): LightState {
  let c: LightState = "off";
  for (const [at, col] of list ?? []) if (t >= at) c = col;
  return c;
}

function JunctionScene({ situation, clock }: { situation: Situation; clock: MutableRefObject<SceneClock> }) {
  const light = useRef<LightState>(lightAt(situation.lights, 0));
  useFrame(() => {
    light.current = lightAt(situation.lights, clock.current.t);
  });
  return <World lightRef={light} />;
}

/** Mặt trời thấp ngay trước mặt (ngược nắng sáng sớm): đốm sáng lớn luôn nằm phía trước máy quay. */
function Glare() {
  const { camera } = useThree();
  const sprite = useRef<THREE.Sprite>(null);
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.18, "rgba(255,250,220,0.95)");
      g.addColorStop(0.45, "rgba(255,236,170,0.45)");
      g.addColorStop(1, "rgba(255,236,170,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }
    return new THREE.CanvasTexture(c);
  }, []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    if (!sprite.current) return;
    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    sprite.current.position.set(camera.position.x + dir.x * 90, 9, camera.position.z + dir.z * 90);
  });
  return (
    <sprite ref={sprite} scale={[95, 95, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} fog={false} toneMapped={false} />
    </sprite>
  );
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
    return {
      x: p.x - Math.cos(p.h) * back + Math.sin(p.h) * 3.2,
      y: p.y - Math.sin(p.h) * back - Math.cos(p.h) * 3.2,
    };
  }, [moving, situation.duration]);
  return (
    <>
      {situation.glare ? <ToonSky tint="#F4EBCF" fog={[25, 120]} /> : <ToonSky fog={[70, 190]} />}
      {situation.glare && <Glare />}
      <ToonLights sun={to3(30, -20, 60)} />
      {situation.scene === "vong-xoay" && <RoundaboutWorld busStop={busStop} />}
      {situation.scene === "truong-hoc" && <SchoolStreetWorld opts={situation.street ?? { school: "tieu-hoc" }} />}
      {situation.scene === "hem" && <HemWorld />}
      {situation.scene === "nga-tu" && <JunctionScene situation={situation} clock={clock} />}
      {situation.scene === "duong-ray" && (
        <RailWorld clock={clock} warnFrom={situation.crossing?.warnFrom ?? 0} barrierFrom={situation.crossing?.barrierFrom ?? 0} />
      )}
      {situation.scene === "cau-vuot" && <OverpassWorld />}
      {situation.scene === "nga-ba" && <NgaBaWorld />}
      {situation.scene === "khuc-cua" && <KhucCuaWorld />}
      <Signs3D spots={signsOf(situation)} />
      {/* vệt nước đọng / cát trên mặt đường */}
      {situation.decals?.map((d) => (
        <mesh key={`${d.x}:${d.y}`} position={[d.x, 0.035, -d.y]} rotation={[-Math.PI / 2, 0, 0]} scale={[d.w, d.d, 1]}>
          <circleGeometry args={[0.5, 24]} />
          <meshLambertMaterial color={d.kind === "wet" ? "#2F3742" : "#D8C8A0"} transparent opacity={0.85} />
        </mesh>
      ))}
      {moving.map((m) => (
        <ActorView key={m.a.id} m={m} clock={clock} hazard={m.a.id === situation.hazard} mark={mark} scene={situation.scene} camMode={camMode} />
      ))}
      <Camera me={me} clock={clock} mode={camMode} scene={situation.scene} />
    </>
  );
}
