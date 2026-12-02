import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SafeCanvas, SceneLights } from "@/game/components/SafeCanvas";
import { AVATARS, START_OPTIONS, V2_LOBBY, initialPreparation } from "./lobbyModel";
import type { StartOptionId } from "./lobbyModel";
import { createActor, stepActor, type V2Actor, type V2Input } from "./walkSim";
import { checkPreparation } from "./prepareMission";
import { OBSERVATION_POINT, reachedObservation } from "./objectives";
import { createTraffic, stepTraffic } from "./trafficSim";
import { trafficSafety } from "./safety";
import { createPedestrians, stepPedestrians } from "./pedSim";
import { pedestrianSignalAt, type SignalState } from "./signalSim";
import { assessCrossing, type CrossingChoice } from "./crossingDecision";
import { movementSpeed } from "./movementProfile";

function StudentAvatar({ actor, input, shirt, hair, helmet, option }: { actor: MutableRefObject<V2Actor>; input: MutableRefObject<V2Input>; shirt: string; hair: string; helmet: boolean; option: StartOptionId }) {
  const root = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const baseHeight = option === "walk" ? 0.29 : 0.795;
  useFrame(({ clock }, dt) => {
    stepActor(actor.current, input.current, dt, movementSpeed(option));
    const t = clock.getElapsedTime();
    if (root.current) {
      root.current.position.set(actor.current.x, baseHeight, actor.current.z);
      root.current.rotation.y = actor.current.heading;
    }
    const gait = Math.sin(t * (3 + Math.abs(actor.current.speed) * 5)) * Math.min(0.65, Math.abs(actor.current.speed) * 0.35);
    if (armL.current) armL.current.rotation.x = gait;
    if (armR.current) armR.current.rotation.x = -gait;
    if (legL.current) legL.current.rotation.x = -gait;
    if (legR.current) legR.current.rotation.x = gait;
  });
  return (
    <group ref={root} position={[actor.current.x, baseHeight, actor.current.z]}>
      <mesh castShadow position={[0, 0.94, 0]}><sphereGeometry args={[0.31, 28, 20]} /><meshStandardMaterial color="#F2B792" roughness={0.72} /></mesh>
      <mesh castShadow position={[0, 0.94, 0]} rotation-x={-0.26}>
        <sphereGeometry args={[0.334, 32, 20, 0, Math.PI * 2, 0, 1.48]} />
        <meshStandardMaterial color={hair} roughness={0.8} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.295, 0.91, 0.035]} scale={[0.62, 1, 0.82]}>
            <sphereGeometry args={[0.075, 16, 12]} />
            <meshStandardMaterial color="#EBA984" />
          </mesh>
          <mesh castShadow position={[side * 0.135, 0.49, 0.19]} rotation-z={side * 0.12}>
            <capsuleGeometry args={[0.025, 0.31, 4, 8]} />
            <meshStandardMaterial color="#6F3040" />
          </mesh>
        </group>
      ))}
      {[-0.105, 0.105].map((x) => <mesh key={x} position={[x, 0.98, 0.285]}><sphereGeometry args={[0.038, 12, 10]} /><meshStandardMaterial color="#1B263B" /></mesh>)}
      <mesh position={[0, 0.845, 0.292]}><torusGeometry args={[0.075, 0.012, 8, 16, Math.PI]} /><meshStandardMaterial color="#C86459" /></mesh>
      <mesh castShadow position={[0, 0.66, 0.04]}><boxGeometry args={[0.38, 0.11, 0.1]} /><meshStandardMaterial color="#FFFFFF" roughness={0.85} /></mesh>
      {helmet && <group position={[0, 1.17, 0]}><mesh castShadow><sphereGeometry args={[0.34, 24, 16, 0, Math.PI * 2, 0, 1.55]} /><meshStandardMaterial color="#F6C945" roughness={0.55} /></mesh><mesh position={[0, 0.02, 0.31]}><boxGeometry args={[0.12, 0.035, 0.16]} /><meshStandardMaterial color="#E2A521" /></mesh></group>}
      {option !== "walk" && <BikeVisual electric={option === "ebike"} />}
      <mesh castShadow position={[0, 0.49, -0.2]}><boxGeometry args={[0.31, 0.42, 0.12]} /><meshStandardMaterial color="#E85D4A" roughness={0.72} /></mesh>
      <mesh castShadow position={[0, 0.45, 0]}><capsuleGeometry args={[0.22, 0.46, 8, 20]} /><meshStandardMaterial color={shirt} roughness={0.75} /></mesh>
      <group ref={armL} position={[-0.27, 0.69, 0]} rotation={[0, 0, 0.18]}><mesh castShadow position={[0, -0.22, 0]}><capsuleGeometry args={[0.065, 0.34, 6, 12]} /><meshStandardMaterial color="#F2B792" /></mesh></group>
      <group ref={armR} position={[0.27, 0.69, 0]} rotation={[0, 0, -0.18]}><mesh castShadow position={[0, -0.22, 0]}><capsuleGeometry args={[0.065, 0.34, 6, 12]} /><meshStandardMaterial color="#F2B792" /></mesh></group>
      <group ref={legL} position={[-0.12, 0.27, 0]}><mesh castShadow position={[0, -0.24, 0]}><capsuleGeometry args={[0.09, 0.45, 6, 12]} /><meshStandardMaterial color="#304968" roughness={0.85} /></mesh><mesh castShadow position={[0, -0.51, 0.08]}><boxGeometry args={[0.17, 0.1, 0.28]} /><meshStandardMaterial color="#FFFFFF" /></mesh></group>
      <group ref={legR} position={[0.12, 0.27, 0]}><mesh castShadow position={[0, -0.24, 0]}><capsuleGeometry args={[0.09, 0.45, 6, 12]} /><meshStandardMaterial color="#304968" roughness={0.85} /></mesh><mesh castShadow position={[0, -0.51, 0.08]}><boxGeometry args={[0.17, 0.1, 0.28]} /><meshStandardMaterial color="#FFFFFF" /></mesh></group>
    </group>
  );
}

function BikeVisual({ electric }: { electric: boolean }) {
  const frame = electric ? "#3E73C4" : "#E85D4A";
  return <group position={[0, -0.54, 0]}><mesh castShadow rotation={[0, Math.PI / 2, 0]} position={[0, 0, -0.38]}><torusGeometry args={[0.22, 0.035, 8, 16]} /><meshStandardMaterial color="#243247" /></mesh><mesh castShadow rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0.38]}><torusGeometry args={[0.22, 0.035, 8, 16]} /><meshStandardMaterial color="#243247" /></mesh><mesh castShadow rotation={[Math.PI / 2.5, 0, 0]} position={[0, 0.15, 0]}><cylinderGeometry args={[0.04, 0.04, 0.75, 8]} /><meshStandardMaterial color={frame} /></mesh><mesh castShadow rotation={[0.9, 0, 0]} position={[0, 0.13, -0.14]}><cylinderGeometry args={[0.04, 0.04, 0.48, 8]} /><meshStandardMaterial color={frame} /></mesh><mesh castShadow rotation={[-0.9, 0, 0]} position={[0, 0.13, 0.14]}><cylinderGeometry args={[0.04, 0.04, 0.48, 8]} /><meshStandardMaterial color={frame} /></mesh><mesh castShadow position={[0, 0.22, -0.02]}><boxGeometry args={[0.28, 0.07, 0.12]} /><meshStandardMaterial color="#243247" /></mesh>{electric && <mesh castShadow position={[0, 0.03, 0]}><boxGeometry args={[0.12, 0.2, 0.28]} /><meshStandardMaterial color="#62C878" emissive="#285B35" emissiveIntensity={0.25} /></mesh>}</group>;
}

function LobbyCamera() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(5.5, 3.65, 10.9);
    camera.lookAt(0, 1.05, 1.25);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function PlazaPaving() {
  const lines = [-3, -2, -1, 0, 1, 2, 3];
  return <group position={[0, 0.022, 0]}>{lines.map((x) => <mesh key={`x-${x}`} rotation-x={-Math.PI / 2} position={[x, 0, -0.2]}><planeGeometry args={[0.035, 24]} /><meshBasicMaterial color="#D2BE9F" transparent opacity={0.45} /></mesh>)}{[-7, -4, -1, 2, 5, 8].map((z) => <mesh key={`z-${z}`} rotation-x={-Math.PI / 2} position={[0, 0, z]}><planeGeometry args={[7.15, 0.035]} /><meshBasicMaterial color="#D2BE9F" transparent opacity={0.32} /></mesh>)}</group>;
}

function Fountain() {
  return <group position={[0, 0, -2.8]}><mesh receiveShadow position={[0, 0.05, 0]}><cylinderGeometry args={[1.65, 1.65, 0.1, 40]} /><meshStandardMaterial color="#D9EEF0" roughness={0.44} /></mesh><mesh rotation-x={-Math.PI / 2} position={[0, 0.07, 0]}><torusGeometry args={[1.28, 0.08, 10, 40]} /><meshStandardMaterial color="#F7F5ED" roughness={0.66} /></mesh><mesh castShadow position={[0, 0.42, 0]}><cylinderGeometry args={[0.45, 0.64, 0.72, 20]} /><meshStandardMaterial color="#F4F0E7" /></mesh><mesh position={[0, 0.88, 0]}><coneGeometry args={[0.34, 0.72, 18]} /><meshStandardMaterial color="#7ECDE1" emissive="#3DA5C5" emissiveIntensity={0.3} /></mesh>{[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle) => <mesh key={angle} position={[Math.cos(angle) * 0.76, 0.36, Math.sin(angle) * 0.76]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#B9F3FA" emissive="#65CADD" emissiveIntensity={0.4} /></mesh>)}</group>;
}

function PlazaBench({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  return <group position={position} rotation-y={rotation}><mesh castShadow position={[0, 0.48, 0]}><boxGeometry args={[1.15, 0.11, 0.32]} /><meshStandardMaterial color="#B87845" roughness={0.78} /></mesh><mesh castShadow position={[0, 0.72, -0.13]} rotation-x={-0.18}><boxGeometry args={[1.15, 0.1, 0.18]} /><meshStandardMaterial color="#C98A52" roughness={0.78} /></mesh>{[-0.43, 0.43].map((x) => <mesh key={x} castShadow position={[x, 0.23, 0]}><boxGeometry args={[0.09, 0.45, 0.22]} /><meshStandardMaterial color="#46536A" /></mesh>)}</group>;
}

function NguyenHueLobby({ actor, input, shirt, hair, helmet, option, playing, onReached, onSafety, onSignal }: { actor: MutableRefObject<V2Actor>; input: MutableRefObject<V2Input>; shirt: string; hair: string; helmet: boolean; option: StartOptionId; playing: boolean; onReached: () => void; onSafety: (kind: "near_vehicle" | "collision" | null) => void; onSignal: (state: SignalState) => void }) {
  return <>
    <LobbyCamera />
    <color attach="background" args={["#BFE7F5"]} />
    <fog attach="fog" args={["#BFE7F5", 11, 34]} />
    <SceneLights />
    <ambientLight intensity={1.35} />
    <directionalLight castShadow position={[5, 9, 4]} intensity={2.1} shadow-mapSize={[1024, 1024]} />
    <mesh receiveShadow rotation-x={-Math.PI / 2}><planeGeometry args={[46, 46]} /><meshStandardMaterial color="#E7D6B9" roughness={0.96} /></mesh>
    <mesh receiveShadow rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}><planeGeometry args={[7.2, 34]} /><meshStandardMaterial color="#E6D3AE" roughness={0.9} /></mesh>
    <PlazaPaving />
    <Fountain />
    <PlazaBench position={[-2.45, 0, -1.4]} rotation={0.35} />
    <PlazaBench position={[2.55, 0, -4.2]} rotation={-0.45} />
    {[-4.8, 4.8].map((x) => [-8, -3, 2].map((z) => <group key={`${x}-${z}`} position={[x, 0, z]}><mesh castShadow position={[0, 1.15, 0]}><cylinderGeometry args={[0.18, 0.24, 2.3, 10]} /><meshStandardMaterial color="#5C4A3E" /></mesh><mesh castShadow position={[0, 2.55, 0]}><dodecahedronGeometry args={[0.72, 1]} /><meshStandardMaterial color="#5BA56A" roughness={0.88} /></mesh></group>))}
    <group position={[0, 0, -8]}><mesh castShadow position={[0, 1.6, 0]}><boxGeometry args={[5.8, 3.2, 0.55]} /><meshStandardMaterial color="#F7EAD3" /></mesh><mesh position={[0, 2.1, 0.3]}><boxGeometry args={[3.8, 1.1, 0.05]} /><meshStandardMaterial color="#31527C" /></mesh></group>
    <TrafficCars actor={actor} onSafety={onSafety} />
    <Pedestrians />
    {[-1.5, -0.75, 0, 0.75, 1.5].map((x) => <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.025, 5.8]}><planeGeometry args={[0.42, 1.25]} /><meshStandardMaterial color="#FFFFFF" /></mesh>)}
    <StudentAvatar actor={actor} input={input} shirt={shirt} hair={hair} helmet={helmet} option={option} />
    <PedestrianSignal onSignal={onSignal} />
    {playing && <mesh position={[OBSERVATION_POINT.x, 0.08, OBSERVATION_POINT.z]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.75, 1.05, 32]} /><meshBasicMaterial color="#F6C945" transparent opacity={0.9} /></mesh>}
    {playing && <ObjectiveWatch actor={actor} onReached={onReached} />}
  </>;
}

function ObjectiveWatch({ actor, onReached }: { actor: MutableRefObject<V2Actor>; onReached: () => void }) {
  const done = useRef(false);
  useFrame(() => { if (!done.current && reachedObservation(actor.current)) { done.current = true; onReached(); } });
  return null;
}

function PedestrianSignal({ onSignal }: { onSignal: (state: SignalState) => void }) {
  const lamp = useRef<THREE.Group>(null);
  const waitMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const walkMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const lastPedestrian = useRef<SignalState["pedestrian"] | null>(null);
  useFrame(({ clock }) => {
    if (lamp.current) lamp.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.45) * 0.12;
    const state = pedestrianSignalAt(clock.getElapsedTime());
    if (state.pedestrian !== lastPedestrian.current) { lastPedestrian.current = state.pedestrian; onSignal(state); }
    if (waitMaterial.current) waitMaterial.current.emissiveIntensity = state.pedestrian === "wait" ? 1.1 : 0.1;
    if (walkMaterial.current) walkMaterial.current.emissiveIntensity = state.pedestrian === "walk" ? 1.1 : 0.1;
  });
  return <group ref={lamp} position={[3.35, 0, 4.25]} scale={0.68}><mesh castShadow position={[0, 1.5, 0]}><cylinderGeometry args={[0.055, 0.08, 3, 10]} /><meshStandardMaterial color="#46536A" /></mesh><mesh castShadow position={[0, 2.5, 0]}><boxGeometry args={[0.45, 0.8, 0.24]} /><meshStandardMaterial color="#243247" /></mesh><mesh position={[0, 2.7, 0.13]}><circleGeometry args={[0.1, 16]} /><meshStandardMaterial ref={waitMaterial} color="#EF6257" emissive="#EF6257" emissiveIntensity={0.1} /></mesh><mesh position={[0, 2.4, 0.13]}><circleGeometry args={[0.1, 16]} /><meshStandardMaterial ref={walkMaterial} color="#62C878" emissive="#62C878" emissiveIntensity={1.1} /></mesh></group>;
}

function TrafficCars({ actor, onSafety }: { actor: MutableRefObject<V2Actor>; onSafety: (kind: "near_vehicle" | "collision" | null) => void }) {
  const sim = useRef(createTraffic(20261202));
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame((_, dt) => { stepTraffic(sim.current, dt); onSafety(trafficSafety(actor.current, sim.current.vehicles)); sim.current.vehicles.forEach((v, i) => { const car = refs.current[i]; if (car) { car.position.set(v.x, 0.28, v.z); car.rotation.y = v.direction > 0 ? Math.PI : 0; } }); });
  return <>{sim.current.vehicles.map((v, i) => <group key={v.id} ref={(node) => { refs.current[i] = node; }}><mesh castShadow><boxGeometry args={[0.72, 0.28, 1.35]} /><meshStandardMaterial color={i % 2 ? "#E85D4A" : "#4B81C4"} roughness={0.62} /></mesh><mesh position={[0, 0.24, -0.02]}><boxGeometry args={[0.55, 0.22, 0.58]} /><meshStandardMaterial color="#A8D6E5" roughness={0.25} /></mesh></group>)}</>;
}

function Pedestrians() {
  const sim = useRef(createPedestrians()); const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }, dt) => { stepPedestrians(sim.current, dt, pedestrianSignalAt(clock.getElapsedTime()).pedestrian === "walk"); sim.current.forEach((p, i) => refs.current[i]?.position.set(p.x, 0.38, p.z)); });
  return <>{sim.current.map((p, i) => <group key={p.id} ref={(node) => { refs.current[i] = node; }}><mesh castShadow position={[0, 0.42, 0]}><sphereGeometry args={[0.15, 12, 10]} /><meshStandardMaterial color="#F1B78E" /></mesh><mesh castShadow position={[0, 0.15, 0]}><capsuleGeometry args={[0.12, 0.26, 5, 10]} /><meshStandardMaterial color={i ? "#7A74C9" : "#F28B72"} /></mesh></group>)}</>;
}

function Fallback() {
  return <div className="grid h-full place-items-center bg-[#d9edf3] p-6 text-center text-slate-800"><div><p className="text-xl font-black">Game 3D đang ở chế độ 2D</p><p className="mt-2">Thiết bị không hỗ trợ WebGL. Em vẫn có thể xem lộ trình an toàn khi bản 2D được hoàn thiện.</p></div></div>;
}

export default function GameStudioV2() {
  const [screen, setScreen] = useState<"lobby" | "prepare" | "play" | "crossing" | "complete">("lobby");
  const [prep, setPrep] = useState(initialPreparation);
  const [notice, setNotice] = useState<string | null>(null);
  const [safety, setSafety] = useState<"near_vehicle" | "collision" | null>(null);
  const [signal, setSignal] = useState<SignalState>(() => pedestrianSignalAt(0));
  const safetyRef = useRef<typeof safety>(null);
  const actor = useRef(createActor());
  const input = useRef<V2Input>({ forward: 0, turn: 0 });
  useEffect(() => {
    const keys = new Set<string>();
    const sync = () => { input.current = { forward: (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0), turn: (keys.has("KeyD") || keys.has("ArrowRight") ? -1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? -1 : 0) }; };
    const down = (e: KeyboardEvent) => { if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) { keys.add(e.code); sync(); e.preventDefault(); } };
    const up = (e: KeyboardEvent) => { keys.delete(e.code); sync(); };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);
  const avatar = AVATARS.find((x) => x.id === prep.avatar) ?? AVATARS[0];
  const decideCrossing = (choice: CrossingChoice) => {
    const result = assessCrossing(choice, signal, safety);
    setNotice(result.message);
    if (result.safe) setScreen("complete");
  };
  const setTouchInput = (forward: number, turn: number) => { input.current = { forward, turn }; };
  const restartMission = (next: "lobby" | "prepare") => {
    actor.current = createActor();
    input.current = { forward: 0, turn: 0 };
    safetyRef.current = null;
    setSafety(null);
    setNotice(null);
    setScreen(next);
  };
  return <main className="relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-[#bfe7f5] text-slate-900">
    <style>{`@media (max-height: 500px) and (orientation: landscape) {
      section[data-gsv2] { padding: 0.75rem 1rem; }
      section[data-gsv2] > header { max-width: 36rem; padding: 0.8rem 1rem; }
      section[data-gsv2] > header p:last-child { display: none; }
      section[data-gsv2] > header h1 { margin-top: 0.2rem; font-size: 2rem; line-height: 1.05; }
      section[data-gsv2] > div { gap: 0.45rem; padding: 0.65rem; }
      section[data-gsv2] > div button { min-height: 2.5rem; padding-top: 0.45rem; padding-bottom: 0.45rem; }
      section[data-gsv2] > div .grid { gap: 0.35rem; }
      section[data-gsv2] > div .grid span, section[data-gsv2] > div .text-xs { display: none; }
      section[data-gsv2] > div label { min-height: 2.25rem; }
      section[data-gsv2] [data-vehicle-checks] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      section[data-gsv2][data-screen="prepare"] > header { display: none; }
    }`}</style>
    <SafeCanvas className="absolute inset-0" fallback={<Fallback />} label="Sảnh Game 3D tại phố đi bộ Nguyễn Huệ" fov={42}>
      <NguyenHueLobby actor={actor} input={input} shirt={avatar.shirt} hair={avatar.hair} helmet={prep.helmet} option={prep.option} playing={screen === "play"} onReached={() => { setNotice(null); setScreen("crossing"); }} onSafety={(kind) => { if (kind !== safetyRef.current) { safetyRef.current = kind; setSafety(kind); } }} onSignal={setSignal} />
    </SafeCanvas>
    <section data-gsv2 data-screen={screen} className="pointer-events-none relative z-10 mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col justify-between p-5 sm:p-8">
      {screen === "crossing" && <div className="pointer-events-auto mb-4 grid max-w-xl gap-3 rounded-3xl bg-slate-950/85 p-4 text-white shadow-2xl backdrop-blur"><p className="font-bold text-amber-300">Đèn người đi bộ: {signal.pedestrian === "walk" ? "XANH — được phép qua" : "ĐỎ — chờ"}</p><p className="text-sm text-slate-200">Pha hiện tại còn khoảng {signal.remainingSeconds} giây.</p>{notice && <p className="rounded-2xl bg-white/12 p-3 font-bold" role="status">{notice}</p>}<div className="grid gap-2 sm:grid-cols-2"><button onClick={() => decideCrossing("wait_for_walk")} className="min-h-12 rounded-2xl bg-white/15 px-4 py-3 text-left font-bold">Chờ tín hiệu cho phép</button><button onClick={() => decideCrossing("cross_now")} className="min-h-12 rounded-2xl bg-amber-300 px-4 py-3 text-left font-black text-slate-950">Qua vạch khi an toàn</button></div></div>}
      <header className="max-w-xl rounded-3xl border border-white/60 bg-white/75 p-5 shadow-xl backdrop-blur"><p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">GameStudio V2 · bản xây dựng mới</p><h1 className="mt-2 text-3xl font-black sm:text-5xl">{screen === "lobby" ? V2_LOBBY.title : screen === "prepare" ? "Chuẩn bị hành trình" : screen === "play" ? "Nhiệm vụ: Quan sát trước khi đi" : "Hoàn thành bước quan sát"}</h1><p className="mt-3 text-slate-700">{screen === "lobby" ? `Bắt đầu tại ${V2_LOBBY.place}. Cùng chuẩn bị, quan sát và chọn cách đi an toàn.` : screen === "prepare" ? `Bạn đang chọn ${avatar.name}. Hãy kiểm tra trang phục và phương tiện trước khi xuất phát.` : screen === "play" ? "Dùng WASD hoặc phím mũi tên đến vòng vàng để quan sát không gian xung quanh." : "Em đã đến điểm quan sát an toàn. Bước tiếp theo sẽ là kiểm tra giao thông."}</p></header>
{screen === "lobby" ? <div className="pointer-events-auto grid gap-3 rounded-3xl bg-slate-950/80 p-4 text-white shadow-2xl backdrop-blur sm:grid-cols-3"><div className="sm:col-span-3 text-sm font-bold text-amber-300">Chọn hành trình đầu tiên</div>{V2_LOBBY.missions.map((mission, i) => <button onClick={() => setScreen("prepare")} key={mission} className="min-h-12 rounded-2xl bg-white/12 px-4 py-3 text-left font-bold transition hover:bg-amber-300 hover:text-slate-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white">{i + 1}. {mission}</button>)}</div> : screen === "prepare" ? <div className="pointer-events-auto grid gap-3 rounded-3xl bg-slate-950/85 p-4 text-white shadow-2xl backdrop-blur"><div className="grid gap-2 sm:grid-cols-3">{AVATARS.map((x) => <button onClick={() => setPrep((p) => ({ ...p, avatar: x.id }))} key={x.id} className={`min-h-12 rounded-2xl px-4 py-3 text-left font-bold ${prep.avatar === x.id ? "bg-amber-300 text-slate-950" : "bg-white/12"}`}>Avatar: {x.name}</button>)}</div><div className="grid gap-2 sm:grid-cols-3">{START_OPTIONS.map((x) => <button onClick={() => setPrep((p) => ({ ...p, option: x.id }))} key={x.id} className={`rounded-2xl px-4 py-3 text-left ${prep.option === x.id ? "bg-sky-300 text-slate-950" : "bg-white/12"}`}><b>{x.name}</b><span className="mt-1 block text-sm opacity-80">{x.note}</span></button>)}</div><div className="grid gap-2 sm:grid-cols-2"><label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold"><input checked={prep.helmet} onChange={(e) => setPrep((p) => ({ ...p, helmet: e.target.checked, helmetStrapped: e.target.checked ? p.helmetStrapped : false }))} type="checkbox" className="h-5 w-5" />Đã đội mũ bảo hiểm</label><label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold"><input checked={prep.helmetStrapped} disabled={!prep.helmet} onChange={(e) => setPrep((p) => ({ ...p, helmetStrapped: e.target.checked }))} type="checkbox" className="h-5 w-5 disabled:opacity-50" />Đã cài quai đúng quy cách</label></div><p className="text-xs text-slate-300">Mô phỏng chỉ ghi nhận thao tác học tập; không thể tự kiểm định mũ đạt quy chuẩn kỹ thuật.</p>{prep.option !== "walk" && <div className="grid gap-2 sm:grid-cols-2" data-vehicle-checks><label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold"><input checked={prep.tiresChecked} onChange={(e) => setPrep((p) => ({ ...p, tiresChecked: e.target.checked }))} type="checkbox" className="h-5 w-5" />Đã kiểm tra lốp</label><label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold"><input checked={prep.brakesChecked} onChange={(e) => setPrep((p) => ({ ...p, brakesChecked: e.target.checked }))} type="checkbox" className="h-5 w-5" />Đã kiểm tra phanh</label><label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold"><input checked={prep.bellOrLightsChecked} onChange={(e) => setPrep((p) => ({ ...p, bellOrLightsChecked: e.target.checked }))} type="checkbox" className="h-5 w-5" />{prep.option === "bike" ? "Đã kiểm tra chuông" : "Đã kiểm tra đèn"}</label></div>}{notice && <p className="rounded-2xl bg-white/12 p-3 font-bold text-amber-200" role="status">{notice}</p>}<div className="flex gap-3"><button onClick={() => setScreen("lobby")} className="min-h-12 rounded-2xl bg-white/15 px-5 font-bold">Quay lại</button><button onClick={() => { const result = checkPreparation(prep); setNotice(result.message); if (result.ready) setScreen("play"); }} className="min-h-12 rounded-2xl bg-amber-300 px-5 font-black text-slate-950">Kiểm tra trước khi đi</button></div></div> : <div className={`pointer-events-auto rounded-3xl p-4 text-white shadow-2xl backdrop-blur ${safety === "collision" ? "bg-red-800/90" : safety === "near_vehicle" ? "bg-amber-700/90" : "bg-slate-950/85"}`}><b>{safety === "collision" ? "Dừng lại! Em đã va chạm xe." : safety === "near_vehicle" ? "Xe đang ở gần — quan sát và giữ khoảng cách." : screen === "play" ? "Đi tới vòng vàng" : "Nhiệm vụ đầu tiên đã xong"}</b></div>}
      {screen === "play" && <div className="pointer-events-auto fixed bottom-5 right-5 grid grid-cols-3 gap-2 sm:hidden" aria-label="Điều khiển chạm"><span /><button aria-label="Tiến" onPointerDown={() => setTouchInput(1, 0)} onPointerUp={() => setTouchInput(0, 0)} onPointerCancel={() => setTouchInput(0, 0)} className="h-14 w-14 rounded-2xl bg-slate-950/80 text-2xl font-black text-white">↑</button><span /><button aria-label="Rẽ trái" onPointerDown={() => setTouchInput(0, 1)} onPointerUp={() => setTouchInput(0, 0)} onPointerCancel={() => setTouchInput(0, 0)} className="h-14 w-14 rounded-2xl bg-slate-950/80 text-2xl font-black text-white">←</button><button aria-label="Lùi" onPointerDown={() => setTouchInput(-1, 0)} onPointerUp={() => setTouchInput(0, 0)} onPointerCancel={() => setTouchInput(0, 0)} className="h-14 w-14 rounded-2xl bg-slate-950/80 text-2xl font-black text-white">↓</button><button aria-label="Rẽ phải" onPointerDown={() => setTouchInput(0, -1)} onPointerUp={() => setTouchInput(0, 0)} onPointerCancel={() => setTouchInput(0, 0)} className="h-14 w-14 rounded-2xl bg-slate-950/80 text-2xl font-black text-white">→</button></div>}
      {screen === "complete" && <div className="pointer-events-auto fixed bottom-5 right-5 grid max-w-sm gap-3 rounded-3xl bg-emerald-800/90 p-4 text-white shadow-2xl backdrop-blur"><b>Hoàn thành vòng nhiệm vụ an toàn</b><p className="text-sm text-emerald-50">Em đã quan sát tín hiệu và chọn thời điểm qua vạch phù hợp.</p><div className="flex gap-2"><button onClick={() => restartMission("prepare")} className="min-h-11 rounded-2xl bg-white px-4 font-bold text-emerald-900">Chơi lại</button><button onClick={() => restartMission("lobby")} className="min-h-11 rounded-2xl bg-white/15 px-4 font-bold">Về sảnh</button></div></div>}
    </section>
  </main>;
}
