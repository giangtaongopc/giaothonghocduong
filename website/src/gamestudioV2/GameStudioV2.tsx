import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SafeCanvas, SceneLights } from "@/game/components/SafeCanvas";
import { AVATARS, START_OPTIONS, V2_LOBBY, initialPreparation } from "./lobbyModel";

function StudentAvatar() {
  const root = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (root.current) root.current.position.y = Math.sin(t * 1.7) * 0.035;
    if (armL.current) armL.current.rotation.x = Math.sin(t * 1.7) * 0.12;
    if (armR.current) armR.current.rotation.x = -Math.sin(t * 1.7) * 0.12;
  });
  return (
    <group ref={root} position={[0, 0.95, 0]}>
      <mesh castShadow position={[0, 0.94, 0]}><sphereGeometry args={[0.31, 28, 20]} /><meshStandardMaterial color="#F2B792" roughness={0.72} /></mesh>
      <mesh castShadow position={[0, 1.18, 0.02]}><sphereGeometry args={[0.33, 28, 12, 0, Math.PI * 2, 0, 0.65]} /><meshStandardMaterial color="#273B75" roughness={0.8} /></mesh>
      <mesh castShadow position={[0, 0.45, 0]}><capsuleGeometry args={[0.22, 0.46, 8, 20]} /><meshStandardMaterial color="#F6D953" roughness={0.75} /></mesh>
      <group ref={armL} position={[-0.27, 0.69, 0]} rotation={[0, 0, 0.18]}><mesh castShadow position={[0, -0.22, 0]}><capsuleGeometry args={[0.065, 0.34, 6, 12]} /><meshStandardMaterial color="#F2B792" /></mesh></group>
      <group ref={armR} position={[0.27, 0.69, 0]} rotation={[0, 0, -0.18]}><mesh castShadow position={[0, -0.22, 0]}><capsuleGeometry args={[0.065, 0.34, 6, 12]} /><meshStandardMaterial color="#F2B792" /></mesh></group>
      {[-0.12, 0.12].map((x) => <mesh key={x} castShadow position={[x, 0.03, 0]}><capsuleGeometry args={[0.09, 0.45, 6, 12]} /><meshStandardMaterial color="#304968" roughness={0.85} /></mesh>)}
    </group>
  );
}

function LobbyCamera() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(6.8, 4.4, 8.2);
    camera.lookAt(0, 1, 0);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function NguyenHueLobby() {
  return <>
    <LobbyCamera />
    <color attach="background" args={["#BFE7F5"]} />
    <fog attach="fog" args={["#BFE7F5", 11, 34]} />
    <SceneLights />
    <ambientLight intensity={1.35} />
    <directionalLight castShadow position={[5, 9, 4]} intensity={2.1} shadow-mapSize={[1024, 1024]} />
    <mesh receiveShadow rotation-x={-Math.PI / 2}><planeGeometry args={[46, 46]} /><meshStandardMaterial color="#E7D6B9" roughness={0.96} /></mesh>
    <mesh receiveShadow rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}><planeGeometry args={[5.6, 34]} /><meshStandardMaterial color="#D9C19A" roughness={0.9} /></mesh>
    {[-2.6, 2.6].map((x) => [-8, -3, 3, 8].map((z) => <group key={`${x}-${z}`} position={[x, 0, z]}><mesh castShadow position={[0, 1.15, 0]}><cylinderGeometry args={[0.18, 0.24, 2.3, 10]} /><meshStandardMaterial color="#5C4A3E" /></mesh><mesh castShadow position={[0, 2.55, 0]}><dodecahedronGeometry args={[0.72, 1]} /><meshStandardMaterial color="#5BA56A" roughness={0.88} /></mesh></group>))}
    <StudentAvatar />
  </>;
}

function Fallback() {
  return <div className="grid h-full place-items-center bg-[#d9edf3] p-6 text-center text-slate-800"><div><p className="text-xl font-black">Game 3D đang ở chế độ 2D</p><p className="mt-2">Thiết bị không hỗ trợ WebGL. Em vẫn có thể xem lộ trình an toàn khi bản 2D được hoàn thiện.</p></div></div>;
}

export default function GameStudioV2() {
  const [screen, setScreen] = useState<"lobby" | "prepare">("lobby");
  const [prep, setPrep] = useState(initialPreparation);
  const avatar = AVATARS.find((x) => x.id === prep.avatar) ?? AVATARS[0];
  return <main className="relative min-h-[100dvh] overflow-hidden bg-[#bfe7f5] text-slate-900">
    <SafeCanvas className="absolute inset-0" fallback={<Fallback />} label="Sảnh Game 3D tại phố đi bộ Nguyễn Huệ" fov={42}>
      <NguyenHueLobby />
    </SafeCanvas>
    <section className="pointer-events-none relative z-10 mx-auto flex min-h-[100dvh] max-w-6xl flex-col justify-between p-5 sm:p-8">
      <header className="max-w-xl rounded-3xl border border-white/60 bg-white/75 p-5 shadow-xl backdrop-blur"><p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-700">GameStudio V2 · bản xây dựng mới</p><h1 className="mt-2 text-3xl font-black sm:text-5xl">{screen === "lobby" ? V2_LOBBY.title : "Chuẩn bị hành trình"}</h1><p className="mt-3 text-slate-700">{screen === "lobby" ? `Bắt đầu tại ${V2_LOBBY.place}. Cùng chuẩn bị, quan sát và chọn cách đi an toàn.` : `Bạn đang chọn ${avatar.name}. Hãy kiểm tra trang phục và phương tiện trước khi xuất phát.`}</p></header>
      {screen === "lobby" ? <div className="pointer-events-auto grid gap-3 rounded-3xl bg-slate-950/80 p-4 text-white shadow-2xl backdrop-blur sm:grid-cols-3"><div className="sm:col-span-3 text-sm font-bold text-amber-300">Chọn hành trình đầu tiên</div>{V2_LOBBY.missions.map((mission, i) => <button onClick={() => setScreen("prepare")} key={mission} className="min-h-12 rounded-2xl bg-white/12 px-4 py-3 text-left font-bold transition hover:bg-amber-300 hover:text-slate-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white">{i + 1}. {mission}</button>)}</div> : <div className="pointer-events-auto grid gap-3 rounded-3xl bg-slate-950/85 p-4 text-white shadow-2xl backdrop-blur"><div className="grid gap-2 sm:grid-cols-3">{AVATARS.map((x) => <button onClick={() => setPrep((p) => ({ ...p, avatar: x.id }))} key={x.id} className={`min-h-12 rounded-2xl px-4 py-3 text-left font-bold ${prep.avatar === x.id ? "bg-amber-300 text-slate-950" : "bg-white/12"}`}>Avatar: {x.name}</button>)}</div><div className="grid gap-2 sm:grid-cols-3">{START_OPTIONS.map((x) => <button onClick={() => setPrep((p) => ({ ...p, option: x.id }))} key={x.id} className={`rounded-2xl px-4 py-3 text-left ${prep.option === x.id ? "bg-sky-300 text-slate-950" : "bg-white/12"}`}><b>{x.name}</b><span className="mt-1 block text-sm opacity-80">{x.note}</span></button>)}</div><label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold"><input checked={prep.helmet} onChange={(e) => setPrep((p) => ({ ...p, helmet: e.target.checked }))} type="checkbox" className="h-5 w-5" />Đã đội mũ bảo hiểm</label><div className="flex gap-3"><button onClick={() => setScreen("lobby")} className="min-h-12 rounded-2xl bg-white/15 px-5 font-bold">Quay lại</button><button className="min-h-12 rounded-2xl bg-amber-300 px-5 font-black text-slate-950">Kiểm tra trước khi đi</button></div></div>}
    </section>
  </main>;
}
