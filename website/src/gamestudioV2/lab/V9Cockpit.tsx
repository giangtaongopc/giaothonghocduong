/**
 * Buồng lái góc nhìn thứ nhất V9.0 (ART-MIGRATION-03/07): nhân vật V9 ngồi xe gắn máy VEH-MOTO-001, hai bàn tay bám tay nắm
 * bằng Hand IK (xoay theo tay lái), ngón theo thư viện H01–H20: tay trái đặt ngón lên cần phanh sau, tay phải vặn ga (cổ tay
 * xoay thật) + bóp phanh trước, ngón cái bấm còi / gạt xi nhan. Camera ở mắt nhân vật (ẩn lưới đầu) hoặc phía sau (TPS) –
 * cùng một nhân vật, cùng trạng thái. Không chạm game chính.
 */
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { BikeModel, createBikeDrive, type BikeDrive } from "../vehicle/BikeModel";
import { createBikeState } from "../vehicle/bikeKinematics";
import { HAND_POSES, blendPoses, brakePose, throttleWristAngle, type HandPose } from "../v9/handPoses";
import { handWorldRotation, palmError, rotateBoneAboutWorldAxis, solveArmIK, solveLegIK } from "../v9/handRig";
import { V9Character, type V9CharacterApi } from "../v9/V9Character";
import { VrmCharacter } from "../v9/vrm/VrmCharacter";

const VRM_STUDENT = "/gs2/assets/vrm/CHAR-STUDENT-MALE-VRM-001.vrm";
import { CameraNear } from "../v9/CameraNear";
import { FaceEngine } from "../v9/face/faceEngine";
import { StatsProbe, type LabStats } from "./V9Lab";

type View = "fps" | "tps" | "grip";
const MOTO_SCALE = 1.3; // cùng tỉ lệ xe trong game chính → yên 0,77 m, tay nắm 0,86 m
/** Điểm nắm (tâm tay nắm cao su) trên xe gắn máy, hệ gốc xe chưa nhân tỉ lệ; +X = bên trái người lái, +Z = phía trước. */
const GRIP = { x: 0.2175, y: 0.665, z: 0.1775 };
/** Điểm đặt cổ chân trên sàn để chân xe tay ga (hệ gốc xe chưa nhân tỉ lệ): sàn cao ~0,19, cổ chân cao hơn đế ~0,08. */
const FOOT = { x: 0.085, y: 0.265, z: -0.02 };
/** Điểm hông người lái trên yên (hệ gốc xe chưa nhân tỉ lệ). */
const SEAT = new THREE.Vector3(0, 0.6, -0.27);
/** Thân chồm về trước (rad) – tư thế lái xe tay ga: vai đủ gần để hai tay nắm tới tay nắm, khuỷu hơi cong. */
const LEAN = 0.2;

interface Ctl {
  throttle: number;
  brakeL: number;
  brakeR: number;
  steer: number;
  speed: number;
  dist: number;
  horn: boolean;
  turn: "left" | "right" | null;
  look: number; // quay đầu (rad), + = nhìn trái
  pitch: number;
}

function Road({ ctl }: { ctl: React.MutableRefObject<Ctl> }) {
  const marks = useRef<THREE.Group>(null);
  const props = useMemo(() => {
    const out: { x: number; z: number; h: number; c: string; w: number }[] = [];
    const cols = ["#F2D7A6", "#CFE0F0", "#F5C6B8", "#D8E8C8", "#EAD9F0", "#F7E6B5"];
    for (let i = 0; i < 26; i++) {
      for (const side of [-1, 1]) {
        out.push({
          x: side * (9 + ((i * 7) % 3)),
          z: i * 9 - 40,
          h: 6 + ((i * 13 + (side > 0 ? 5 : 0)) % 11),
          c: cols[(i + (side > 0 ? 3 : 0)) % cols.length],
          w: 6 + ((i * 5) % 3),
        });
      }
    }
    return out;
  }, []);
  useFrame(() => {
    const g = marks.current;
    if (g) g.position.z = -(ctl.current.dist % 6);
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 40]} receiveShadow>
        <planeGeometry args={[60, 260]} />
        <meshStandardMaterial color="#B9C2A8" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 40]} receiveShadow>
        <planeGeometry args={[8, 260]} />
        <meshStandardMaterial color="#5E636B" roughness={0.95} />
      </mesh>
      {[-4.3, 4.3].map((x) => (
        <mesh key={x} position={[x, 0.08, 40]} receiveShadow>
          <boxGeometry args={[0.6, 0.16, 260]} />
          <meshStandardMaterial color="#C9C4B8" roughness={0.9} />
        </mesh>
      ))}
      <group ref={marks}>
        {Array.from({ length: 40 }, (_, i) => (
          <mesh key={i} rotation-x={-Math.PI / 2} position={[0, 0.004, i * 6 - 30]}>
            <planeGeometry args={[0.15, 3]} />
            <meshStandardMaterial color="#F4F4F0" roughness={0.6} />
          </mesh>
        ))}
        {props.map((p, i) => (
          <mesh key={i} position={[p.x, p.h / 2, p.z]} castShadow receiveShadow>
            <boxGeometry args={[p.w, p.h, 7]} />
            <meshStandardMaterial color={p.c} roughness={0.85} />
          </mesh>
        ))}
        {Array.from({ length: 20 }, (_, i) => (
          <group key={`t${i}`} position={[(i % 2 ? 1 : -1) * 5.2, 0, i * 12 - 34]}>
            <mesh position={[0, 1.1, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.12, 2.2, 8]} />
              <meshStandardMaterial color="#7A5A3C" />
            </mesh>
            <mesh position={[0, 2.8, 0]} castShadow>
              <icosahedronGeometry args={[1.25, 1]} />
              <meshStandardMaterial color="#5E9E4E" roughness={0.9} flatShading />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

const _g = new THREE.Vector3();
const _pel = new THREE.Vector3();
const _fw = new THREE.Vector3();
const _up = new THREE.Vector3();
const _d = new THREE.Vector3();
const _n = new THREE.Vector3();
const _bar = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _tw = new THREE.Quaternion();
const _head = new THREE.Vector3();
const _hq = new THREE.Quaternion();

function Rider({
  ctl,
  view,
  drive,
  reach,
  who,
}: {
  who: "v9" | "vrm";
  ctl: React.MutableRefObject<Ctl>;
  view: View;
  drive: React.MutableRefObject<BikeDrive>;
  reach: React.MutableRefObject<{ l: number; r: number; vrmL?: number; vrmR?: number }>;
}) {
  const bike = useRef<THREE.Group>(null);
  const api = useRef<V9CharacterApi | null>(null);
  const camera = useThree((s) => s.camera);
  const steerNode = useRef<THREE.Object3D | null>(null);
  const gripLocal = useMemo(() => ({ l: new THREE.Vector3(), r: new THREE.Vector3() }), []);
  const [pose, setPose] = useState<{ l: HandPose; r: HandPose }>({ l: HAND_POSES.H06.pose, r: HAND_POSES.H05.pose });
  const poseKey = useRef("");
  // khuôn mặt theo trạng thái gameplay: chạy → tập trung + liếc gương; phanh gấp → giật mình rồi lo lắng; dừng → quan sát trái–phải
  const face = useMemo(() => new FaceEngine({ seed: 9 }), []);
  const hardUntil = useRef(0);
  useFrame((st) => {
    const c = ctl.current;
    const now = st.clock.elapsedTime;
    if (c.brakeL > 0.6 && c.brakeR > 0.6 && c.speed > 3) hardUntil.current = now + 1.8;
    if (now < hardUntil.current) face.setState("hardBrake");
    else if (c.speed > 0.5) face.setState("riding");
    else face.setState("watchingTraffic");
  });

  // tư thế ngón theo điều khiển (đổi state chỉ khi khoá tư thế đổi – tránh render lại mỗi khung)
  useFrame(() => {
    const c = ctl.current;
    const bl = Math.round(c.brakeL * 4) / 4;
    const br = Math.round(c.brakeR * 4) / 4;
    const key = `${bl}|${br}|${c.horn}|${c.turn}`;
    if (key === poseKey.current) return;
    poseKey.current = key;
    let l = brakePose(bl);
    if (c.horn) l = HAND_POSES.H11.pose;
    else if (c.turn) l = HAND_POSES.H12.pose;
    const r = br > 0 ? blendPoses(HAND_POSES.H05.pose, brakePose(1), br) : HAND_POSES.H05.pose;
    setPose({ l, r });
  });

  useFrame((_, dt) => {
    const c = ctl.current;
    const d = drive.current;
    d.steer = c.steer;
    d.braking = c.brakeL > 0.3 || c.brakeR > 0.3;
    d.turn = c.turn;
    d.kickstandDown = false;
    // nghiêng nhẹ theo lái khi chạy (ít, tránh say xe)
    const lean = -c.steer * Math.min(1, c.speed / 6) * 0.35;
    if (bike.current) bike.current.rotation.z = THREE.MathUtils.damp(bike.current.rotation.z, lean, 4, dt);
  });

  const afterAnimate = (a: V9CharacterApi) => {
    const g = bike.current;
    if (!g) return;
    if (!steerNode.current) {
      const n = g.getObjectByName("steer");
      if (!n) return;
      steerNode.current = n;
      // điểm nắm đổi từ hệ gốc xe sang hệ node steer lúc góc lái 0 – có tính cả góc nghiêng cổ lái (không chỉ trừ vị trí)
      g.updateMatrixWorld(true);
      for (const [side, sx] of [
        ["l", 1],
        ["r", -1],
      ] as const)
        n.worldToLocal(g.localToWorld(gripLocal[side].set(sx * GRIP.x, GRIP.y, GRIP.z)));
    }
    const c = ctl.current;
    // 1) hông ngồi đúng yên: dời gốc nhân vật để xương pelvis trùng điểm yên
    g.updateMatrixWorld(true);
    const seat = g.localToWorld(_g.copy(SEAT));
    a.bone("pelvis").getWorldPosition(_pel);
    const parent = a.root.parent!;
    a.root.position.add(parent.worldToLocal(seat.clone()).sub(parent.worldToLocal(_pel.clone())));
    a.root.updateMatrixWorld(true);
    // thân chồm về trước quanh trục ngang của xe (thêm chút khi phanh – quán tính)
    g.getWorldQuaternion(_q);
    const sideAxis = new THREE.Vector3(1, 0, 0).applyQuaternion(_q);
    const lean = LEAN + 0.05 * Math.max(c.brakeL, c.brakeR);
    rotateBoneAboutWorldAxis(a.bone("spine_01"), sideAxis, lean * 0.55);
    rotateBoneAboutWorldAxis(a.bone("spine_02"), sideAxis, lean * 0.45);
    rotateBoneAboutWorldAxis(a.bone("neck_01"), sideAxis, -lean * 0.7); // đầu ngẩng lại nhìn đường
    // 1b) Foot IK: hai bàn chân đặt phẳng trên sàn để chân, gối hướng ra trước – hơi chếch ra ngoài
    for (const [side, sx] of [
      ["l", 1],
      ["r", -1],
    ] as const) {
      const ankle = g.localToWorld(_g.copy(new THREE.Vector3(sx * FOOT.x, FOOT.y, FOOT.z)));
      const kneePole = new THREE.Vector3(sx * 0.25, 0.4, 1).applyQuaternion(_q);
      solveLegIK(a.legs[side], ankle.clone(), kneePole, _q);
    }
    // 2) Hand IK: tay nắm theo node steer (xoay khi lái)
    g.getWorldQuaternion(_q);
    _fw.set(0, 0, 1).applyQuaternion(_q);
    _up.set(0, 1, 0).applyQuaternion(_q);
    for (const [side, sx] of [
      ["l", 1],
      ["r", -1],
    ] as const) {
      const grip = steerNode.current.localToWorld(_g.copy(gripLocal[side]));
      // trục tay nắm (từ trong ra ngoài) theo node steer
      _bar.set(sx, 0, 0).transformDirection(steerNode.current.matrixWorld);
      // ngón chỉ ra trước + xuống (ôm qua tay nắm), mu bàn tay hướng lên + ra sau
      const steerFw = _fw.clone().applyAxisAngle(_up, c.steer);
      _d.copy(steerFw).multiplyScalar(Math.cos(0.65)).addScaledVector(_up, -Math.sin(0.65));
      _d.addScaledVector(_bar, -_d.dot(_bar)).normalize();
      _n.copy(_up)
        .multiplyScalar(Math.cos(0.65))
        .addScaledVector(steerFw, Math.sin(0.65))
        .addScaledVector(_bar, sx * 0.25)
        .normalize();
      const rot = handWorldRotation(a.hands[side], _d, _n);
      if (side === "r") {
        // vặn ga: xoay cổ tay quanh trục tay nắm
        _tw.setFromAxisAngle(_bar, throttleWristAngle(c.throttle) * -sx);
        rot.premultiply(_tw);
      }
      const pole = _up.clone().multiplyScalar(-0.6).addScaledVector(_fw, -0.4).addScaledVector(_bar, 1);
      for (let i = 0; i < 2; i++) solveArmIK(a.hands[side], grip, rot, pole);
      reach.current[side] = palmError(a.hands[side], grip);
    }
    // 3) camera
    const head = a.bone("Head");
    head.getWorldPosition(_head);
    if (view === "fps") {
      head.getWorldQuaternion(_hq);
      const eye = _head.clone().addScaledVector(_up, 0.08).addScaledVector(_fw, 0.02);
      camera.position.copy(eye);
      const look = _fw.clone().applyAxisAngle(_up, c.look);
      look.applyAxisAngle(new THREE.Vector3().crossVectors(look, _up).normalize(), c.pitch);
      camera.lookAt(eye.add(look));
    } else if (view === "grip") {
      // soi tay trái trên tay nắm (cận cảnh nghiệm thu): từ phía trước – trên – ngoài
      const grip = steerNode.current.localToWorld(_g.copy(gripLocal.l));
      // camera đặt trong hệ xe: bên trái – phía trước – ngang tầm tay lái
      camera.position.copy(g.localToWorld(new THREE.Vector3(0.62, 0.86, 0.62)));
      camera.lookAt(grip);
    } else {
      const back = _head.clone().addScaledVector(_fw, -2.6).addScaledVector(_up, 0.75);
      camera.position.lerp(back, 0.2);
      camera.lookAt(_head.clone().addScaledVector(_fw, 1.2).addScaledVector(_up, -0.3));
    }
  };

  return (
    <group ref={bike} scale={MOTO_SCALE}>
      <Suspense fallback={null}>
        <BikeModel model="moto" drive={drive} />
      </Suspense>
      <group scale={1 / MOTO_SCALE}>
        <Suspense fallback={null}>
          {who === "vrm" ? (
            // VRM: người điều khiển V9 ẩn làm toàn bộ tư thế ngồi / IK; VRM được ghim tay vào tay nắm, chân vào sàn xe
            <VrmCharacter
              url={VRM_STUDENT}
              clip="SitIdle"
              speed={0.6}
              handPose={pose}
              face={face}
              afterAnimate={afterAnimate}
              pin={{ hands: true, feet: true }}
              onPinError={(e) => ((reach.current.vrmL = e.l), (reach.current.vrmR = e.r))}
              firstPerson={view === "fps"}
              maxTexture={1024}
              driverRef={api}
            />
          ) : (
            <V9Character clip="SitIdle" speed={0.6} handPose={pose} hideHead={view === "fps"} apiRef={api} afterAnimate={afterAnimate} face={face} />
          )}
        </Suspense>
      </group>
    </group>
  );
}

function Physics({ ctl, keys }: { ctl: React.MutableRefObject<Ctl>; keys: React.MutableRefObject<Set<string>> }) {
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    const c = ctl.current;
    const k = keys.current;
    const damp = (v: number, t: number, r: number) => THREE.MathUtils.damp(v, t, r, dt);
    c.throttle = damp(c.throttle, k.has("w") ? 1 : 0, 6);
    c.brakeR = damp(c.brakeR, k.has("s") || k.has(" ") ? 1 : 0, 10);
    c.brakeL = damp(c.brakeL, k.has(" ") ? 1 : 0, 10);
    c.steer = damp(c.steer, (k.has("a") ? 0.45 : 0) - (k.has("d") ? 0.45 : 0), 5);
    c.horn = k.has("h");
    const acc = c.throttle * 2.2 - (c.brakeR + c.brakeL) * 4 - 0.25;
    c.speed = Math.min(11, Math.max(0, c.speed + acc * dt));
    c.dist += c.speed * dt;
    c.look = damp(c.look, k.has("q") ? 1.05 : k.has("e") ? -1.05 : 0, 5);
  });
  return null;
}

export default function V9Cockpit() {
  const [view, setView] = useState<View>("fps");
  const [who, setWho] = useState<"v9" | "vrm">("v9");
  const [stats, setStats] = useState<LabStats | null>(null);
  const [hud, setHud] = useState({ speed: 0, turn: null as Ctl["turn"], reachL: 0, reachR: 0, vrmL: 0, vrmR: 0 });
  const ctl = useRef<Ctl>({ throttle: 0, brakeL: 0, brakeR: 0, steer: 0, speed: 0, dist: 0, horn: false, turn: null, look: 0, pitch: -0.58 });
  const keys = useRef(new Set<string>());
  const reach = useRef<{ l: number; r: number; vrmL?: number; vrmR?: number }>({ l: 0, r: 0 });
  const drive = useRef<BikeDrive>(createBikeDrive(createBikeState()));
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", " ", "h", "q", "e"].includes(k)) {
        if (k === " ") e.preventDefault();
        keys.current.add(k);
      }
      if (k === "z") ctl.current.turn = ctl.current.turn === "left" ? null : "left";
      if (k === "x") ctl.current.turn = ctl.current.turn === "right" ? null : "right";
      if (k === "v") setView((v) => (v === "fps" ? "tps" : "fps"));
      if (k === "c") setView((v) => (v === "grip" ? "fps" : "grip"));
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    const t = setInterval(
      () =>
        setHud({
          speed: ctl.current.speed,
          turn: ctl.current.turn,
          reachL: reach.current.l,
          reachR: reach.current.r,
          vrmL: reach.current.vrmL ?? 0,
          vrmR: reach.current.vrmR ?? 0,
        }),
      200,
    );
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      clearInterval(t);
    };
  }, []);
  // kéo chuột / vuốt: quay đầu nhìn gương (giới hạn ±70°, cúi/ngẩng ±25°)
  const drag = useRef<{ x: number; y: number } | null>(null);
  const hold = (k: string, on: boolean) => (on ? keys.current.add(k) : keys.current.delete(k));
  const btn = (k: string, label: string) => (
    <button
      type="button"
      onPointerDown={() => hold(k, true)}
      onPointerUp={() => hold(k, false)}
      onPointerLeave={() => hold(k, false)}
      className="select-none rounded-xl bg-white/90 px-3 py-2 text-sm font-bold text-slate-900 shadow active:bg-amber-200"
      data-lab-key={k}
    >
      {label}
    </button>
  );
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div
        ref={box}
        className="relative h-[66vh] min-h-[340px] touch-none overflow-hidden rounded-2xl bg-sky-200 ring-1 ring-slate-200"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).tagName === "CANVAS") drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const c = ctl.current;
          c.look = THREE.MathUtils.clamp(c.look - (e.clientX - drag.current.x) * 0.006, -1.22, 1.22);
          c.pitch = THREE.MathUtils.clamp(c.pitch - (e.clientY - drag.current.y) * 0.004, -0.6, 0.25);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => (drag.current = null)}
      >
        <SafeCanvas
          className="absolute inset-0"
          fallback={<p className="p-6">Thiết bị không hỗ trợ WebGL.</p>}
          label="Buồng lái xe gắn máy góc nhìn thứ nhất"
          fov={78}
        >
          <color attach="background" args={["#BFE0F5"]} />
          <fog attach="fog" args={["#BFE0F5", 40, 120]} />
          <hemisphereLight args={["#E8F2FF", "#9C8E70", 1.1]} />
          <directionalLight
            position={[6, 12, -4]}
            intensity={2.4}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-6}
            shadow-camera-right={6}
            shadow-camera-top={6}
            shadow-camera-bottom={-6}
          />
          <CameraNear near={0.05} />
          <Road ctl={ctl} />
          <Rider ctl={ctl} view={view} drive={drive} reach={reach} who={who} />
          <Physics ctl={ctl} keys={keys} />
          <StatsProbe onStats={setStats} />
        </SafeCanvas>
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-slate-900/70 px-3 py-1.5 font-mono text-sm text-white" data-lab-hud>
          {(hud.speed * 3.6).toFixed(0)} km/h {hud.turn === "left" ? "◀ xi nhan" : hud.turn === "right" ? "xi nhan ▶" : ""}
        </div>
        <div className="absolute inset-x-2 bottom-2 flex flex-wrap justify-center gap-2">
          {btn("a", "◀ Lái")}
          {btn("w", "Ga")}
          {btn("s", "Phanh trước")}
          {btn(" ", "Phanh 2 tay")}
          {btn("h", "Còi")}
          {btn("d", "Lái ▶")}
          <button
            type="button"
            onClick={() => (ctl.current.turn = ctl.current.turn === "left" ? null : "left")}
            className="rounded-xl bg-white/90 px-3 py-2 text-sm font-bold shadow"
            data-lab-key="z"
          >
            Xi nhan ◀
          </button>
          <button
            type="button"
            onClick={() => (ctl.current.turn = ctl.current.turn === "right" ? null : "right")}
            className="rounded-xl bg-white/90 px-3 py-2 text-sm font-bold shadow"
            data-lab-key="x"
          >
            Xi nhan ▶
          </button>
          <button
            type="button"
            onClick={() => setView((v) => (v === "fps" ? "tps" : "fps"))}
            className="rounded-xl bg-indigo-700 px-3 py-2 text-sm font-bold text-white shadow"
            data-lab-key="v"
          >
            {view === "fps" ? "Góc nhìn thứ ba" : "Góc nhìn thứ nhất"}
          </button>
          <button
            type="button"
            onClick={() => setView((v) => (v === "grip" ? "fps" : "grip"))}
            className="rounded-xl bg-white/90 px-3 py-2 text-sm font-bold shadow"
            data-lab-key="c"
          >
            Cận tay lái
          </button>
          <button
            type="button"
            onClick={() => setWho((w) => (w === "v9" ? "vrm" : "v9"))}
            className="rounded-xl bg-amber-300 px-3 py-2 text-sm font-bold shadow"
            data-lab-key="who"
          >
            Nhân vật: {who === "v9" ? "V9.2" : "VRM"}
          </button>
        </div>
      </div>
      <div className="space-y-3 text-sm text-slate-700">
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 text-base font-bold text-slate-900">Điều khiển</h2>
          <p>
            W ga · S phanh trước (tay phải) · Space phanh hai tay · A/D lái · H còi (ngón cái trái) · Z/X xi nhan (ngón cái trái) · Q/E quay đầu nhìn gương · V
            đổi góc nhìn · C cận tay lái · kéo chuột để nhìn quanh.
          </p>
          <p className="text-xs text-slate-500">Tay trái: cần phanh sau. Tay phải: tay ga + cần phanh trước (xe tay ga 50 cm³).</p>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 text-base font-bold text-slate-900">Bàn tay đang làm gì</h2>
          <ul className="list-disc space-y-1 pl-5 text-xs">
            <li>Hand IK: lòng bàn tay bám tâm tay nắm, xoay theo node tay lái (không trượt khỏi tay lái).</li>
            <li>Ngón: H06 đặt ngón lên cần phanh → bóp phanh kéo ngón trỏ + giữa; H05 nắm tay ga, cổ tay vặn tới 32°.</li>
            <li>H11 bấm còi / H12 gạt xi nhan bằng ngón cái; chuyển tư thế trộn mượt 0,22 s.</li>
          </ul>
          <p className="mt-2 font-mono text-xs" data-lab-reach>
            Lòng bàn tay ↔ tay nắm: trái {(hud.reachL * 100).toFixed(1)} cm · phải {(hud.reachR * 100).toFixed(1)} cm
            {who === "vrm" && ` · cổ tay VRM ↔ người điều khiển: ${(hud.vrmL * 100).toFixed(1)} / ${(hud.vrmR * 100).toFixed(1)} cm`}
          </p>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 text-base font-bold text-slate-900">Hiệu năng</h2>
          <p className="font-mono text-xs" data-lab-stats>
            {stats ? `${stats.fps} FPS · ${stats.calls} draw call · ${stats.triangles.toLocaleString("vi-VN")} tam giác` : "Đang đo…"}
          </p>
        </section>
      </div>
    </div>
  );
}
