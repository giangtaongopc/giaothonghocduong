/**
 * Tab "V9.0" của /game-3d-lab (ART-MIGRATION-02/03): xem nhân vật Polished Stylized Realism, so sánh với V8.8, xương ngón,
 * thư viện tư thế bàn tay H01–H20, socket, clip + tốc độ, số tam giác / draw call / FPS. Buồng lái góc nhìn thứ nhất: V9Cockpit.
 */
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { StudentCharacter, type CharacterPose } from "../character/StudentCharacter";
import { HAND_POSE_IDS, HAND_POSES, type HandPoseId } from "../v9/handPoses";
import { handWorldRotation, solveArmIK } from "../v9/handRig";
import { V9Character, type V9CharacterApi } from "../v9/V9Character";
import { CameraNear } from "../v9/CameraNear";
import { V9_CHARACTERS, V9_CLIPS } from "../v9/assets";
import { SOCKETS_V2, allFingerBones } from "../v9/skeletonV2";

const V9Cockpit = lazy(() => import("./V9Cockpit"));
const V9FaceLab = lazy(() => import("./V9FaceLab"));
const V9VrmLab = lazy(() => import("./V9VrmLab"));

type View = "full" | "face" | "hands";
const VIEWS: Record<View, { label: string; target: [number, number, number]; cam: [number, number, number] }> = {
  full: { label: "Toàn thân", target: [0, 0.95, 0], cam: [1.6, 1.45, 3.2] },
  face: { label: "Cận mặt", target: [0, 1.56, 0], cam: [0.25, 1.6, 0.75] },
  hands: { label: "Cận bàn tay", target: [0, 1.22, 0.36], cam: [0, 1.34, 0.86] },
};

export interface LabStats {
  fps: number;
  calls: number;
  triangles: number;
  textures: number;
  geometries: number;
}

/** Đo FPS + số liệu renderer, báo ra ngoài mỗi 0,5 s (không render lại React mỗi khung). */
export function StatsProbe({ onStats }: { onStats: (s: LabStats) => void }) {
  const gl = useThree((s) => s.gl);
  const acc = useRef({ t: 0, n: 0, calls: 0, tris: 0 });
  useEffect(() => {
    gl.info.autoReset = false;
    return () => {
      gl.info.autoReset = true;
    };
  }, [gl]);
  // độ ưu tiên mặc định (0): không chiếm vòng render; số liệu đọc được là của khung vừa vẽ trước đó
  useFrame((_, dt) => {
    const a = acc.current;
    a.t += dt;
    a.n += 1;
    a.calls += gl.info.render.calls;
    a.tris += gl.info.render.triangles;
    gl.info.reset();
    if (a.t >= 0.5) {
      onStats({
        fps: Math.round(a.n / a.t),
        calls: Math.round(a.calls / a.n),
        triangles: Math.round(a.tris / a.n),
        textures: gl.info.memory.textures,
        geometries: gl.info.memory.geometries,
      });
      a.t = 0;
      a.n = 0;
      a.calls = 0;
      a.tris = 0;
    }
  });
  return null;
}

function CameraRig({ view, api }: { view: View; api: React.MutableRefObject<V9CharacterApi | null> }) {
  const camera = useThree((s) => s.camera);
  const ctl = useRef<{ target: THREE.Vector3; update: () => void } | null>(null);
  const pending = useRef(true);
  useEffect(() => {
    pending.current = true;
  }, [view]);
  // đặt camera khi đổi góc xem; "cận bàn tay"/"cận mặt" bám theo xương thật (tay đang ở đâu theo clip)
  useFrame(() => {
    if (!pending.current) return;
    const v = VIEWS[view];
    const a = api.current;
    if (view === "face" && !a) return;
    pending.current = false;
    if (view !== "face" || !a) {
      camera.position.set(...v.cam);
      ctl.current?.target.set(...v.target);
    } else {
      const t = a.bone("Head").getWorldPosition(new THREE.Vector3());
      t.y += 0.1;
      camera.position.copy(t).add(new THREE.Vector3(0.12, 0.02, 0.55));
      ctl.current?.target.copy(t);
    }
    ctl.current?.update();
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <OrbitControls ref={ctl as any} target={VIEWS[view].target} enableDamping minDistance={0.15} maxDistance={10} maxPolarAngle={Math.PI / 2.02} />;
}

/** Chấm đỏ ở mọi khớp ngón + trục socket – để soi xương ngón và điểm gắn vật. */
function JointMarkers({ api, showFingers, showSockets }: { api: React.MutableRefObject<V9CharacterApi | null>; showFingers: boolean; showSockets: boolean }) {
  const group = useRef<THREE.Group>(null);
  const built = useRef<V9CharacterApi | null>(null);
  const items = useRef<{ obj: THREE.Object3D; bone: THREE.Bone; offset?: THREE.Vector3 }[]>([]);
  useFrame(() => {
    const a = api.current;
    const g = group.current;
    if (!a || !g) return;
    if (built.current !== a) {
      built.current = a;
      g.clear();
      items.current = [];
      const geo = new THREE.SphereGeometry(0.0055, 10, 8);
      const mat = new THREE.MeshBasicMaterial({ color: "#e11d48", depthTest: false, transparent: true });
      for (const side of ["l", "r"] as const)
        for (const name of allFingerBones(side)) {
          const m = new THREE.Mesh(geo, mat);
          m.renderOrder = 20;
          g.add(m);
          items.current.push({ obj: m, bone: a.bone(name) });
        }
      for (const [name, s] of Object.entries(SOCKETS_V2)) {
        const ax = new THREE.AxesHelper(0.08);
        ax.name = `socket:${name}`;
        (ax.material as THREE.LineBasicMaterial).depthTest = false;
        ax.renderOrder = 21;
        g.add(ax);
        items.current.push({ obj: ax, bone: a.bone(s.bone), offset: new THREE.Vector3(...s.offset) });
      }
    }
    for (const it of items.current) {
      const isSocket = it.obj.name.startsWith("socket:");
      it.obj.visible = isSocket ? showSockets : showFingers;
      if (!it.obj.visible) continue;
      if (it.offset) {
        it.obj.position.copy(it.offset).applyMatrix4(it.bone.matrixWorld);
        it.bone.getWorldQuaternion(it.obj.quaternion);
      } else it.bone.getWorldPosition(it.obj.position);
    }
  });
  return <group ref={group} />;
}

function Skeleton({ api, show }: { api: React.MutableRefObject<V9CharacterApi | null>; show: boolean }) {
  const scene = useThree((s) => s.scene);
  const helper = useRef<THREE.SkeletonHelper | null>(null);
  useFrame(() => {
    const a = api.current;
    if (show && a && !helper.current) {
      const h = new THREE.SkeletonHelper(a.root);
      (h.material as THREE.LineBasicMaterial).depthTest = false;
      h.renderOrder = 10;
      helper.current = h;
      scene.add(h);
    }
    if ((!show || !a) && helper.current) {
      scene.remove(helper.current);
      helper.current.dispose();
      helper.current = null;
    }
  });
  return null;
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="mb-2 text-base font-bold text-slate-900">{title}</h2>
      <div className="space-y-2 text-sm text-slate-700">{children}</div>
    </section>
  );
}

function PoseSelect({ label, value, onChange }: { label: string; value: HandPoseId | "clip"; onChange: (v: HandPoseId | "clip") => void }) {
  return (
    <label className="block">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as HandPoseId | "clip")}
        className="mt-1 w-full rounded-lg border px-2 py-1"
        data-lab-pose={label}
      >
        <option value="clip">Theo clip</option>
        {HAND_POSE_IDS.map((id) => (
          <option key={id} value={id}>
            {id} – {HAND_POSES[id].name}
          </option>
        ))}
      </select>
    </label>
  );
}

const _pt = new THREE.Vector3();
const _pd = new THREE.Vector3();
const _pn = new THREE.Vector3();
const _pole = new THREE.Vector3();
/** Chế độ soi bàn tay: Hand IK đưa hai bàn tay ra trước ngực, mu bàn tay hướng về người chơi – xem rõ 5 ngón khi đổi tư thế. */
export function presentHands(a: V9CharacterApi) {
  for (const [side, sx] of [
    ["l", 1],
    ["r", -1],
  ] as const) {
    // ngón chĩa vào nhau (như cầm điện thoại ngang) → camera phía trước nhìn ngón từ bên hông, thấy rõ độ gập
    a.root.localToWorld(_pt.set(sx * 0.12, 1.22, 0.34));
    _pd.set(sx * -1, 0.05, 0.25).normalize();
    _pn.set(0, 0.35, -1).normalize();
    a.root.localToWorld(_pole.set(sx * 1, -0.6, -0.4)).sub(a.root.getWorldPosition(new THREE.Vector3()));
    const rot = handWorldRotation(a.hands[side], _pd, _pn);
    for (let i = 0; i < 2; i++) solveArmIK(a.hands[side], _pt, rot, _pole);
  }
}

function CharacterV9() {
  const [view, setView] = useState<View>("full");
  const [clip, setClip] = useState<string>("Idle");
  const [speed, setSpeed] = useState(1);
  const [poseL, setPoseL] = useState<HandPoseId | "clip">("clip");
  const [poseR, setPoseR] = useState<HandPoseId | "clip">("clip");
  const [compare, setCompare] = useState(true);
  const [bones, setBones] = useState(false);
  const [fingers, setFingers] = useState(false);
  const [sockets, setSockets] = useState(false);
  const [stats, setStats] = useState<LabStats | null>(null);
  const [info, setInfo] = useState<{ tris: number; bones: number; clips: number } | null>(null);
  const api = useRef<V9CharacterApi | null>(null);
  const oldPose = useRef<CharacterPose>({ x: -0.75, z: 0, heading: 0, speed: 0 });
  const asset = V9_CHARACTERS.male;
  useEffect(() => {
    const t = setInterval(() => {
      const a = api.current;
      if (a) {
        setInfo({ tris: a.tris, bones: a.skeleton.bones.length, clips: a.clips.length });
        clearInterval(t);
      }
    }, 300);
    return () => clearInterval(t);
  }, []);
  const x = compare ? 0.6 : 0;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <div className="relative h-[66vh] min-h-[340px] overflow-hidden rounded-2xl bg-[#cfe6f3] ring-1 ring-slate-200">
        <SafeCanvas
          className="absolute inset-0"
          fallback={<p className="p-6">Thiết bị không hỗ trợ WebGL.</p>}
          label="Nhân vật V9.0 và bàn tay có xương ngón"
          fov={35}
        >
          <color attach="background" args={["#D5E7F2"]} />
          <hemisphereLight args={["#E6F0FF", "#BFA98A", 1.15]} />
          <directionalLight position={[3, 6, 4]} intensity={2.3} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
          <directionalLight position={[-3, 2.5, -2]} intensity={0.6} />
          <mesh rotation-x={-Math.PI / 2} receiveShadow>
            <circleGeometry args={[4, 64]} />
            <meshStandardMaterial color="#E7E3DA" roughness={0.92} />
          </mesh>
          <CameraNear near={0.03} />
          <CameraRig view={view} api={api} />
          <Suspense fallback={null}>
            <V9Character
              clip={clip}
              speed={speed}
              position={[view === "full" ? x : 0, 0, 0]}
              handPose={{ l: poseL === "clip" ? null : HAND_POSES[poseL].pose, r: poseR === "clip" ? null : HAND_POSES[poseR].pose }}
              apiRef={api}
              afterAnimate={view === "hands" ? presentHands : undefined}
            />
          </Suspense>
          {compare && view === "full" && (
            <Suspense fallback={null}>
              <StudentCharacter model="male" pose={oldPose} clip="Idle" scale={1} />
            </Suspense>
          )}
          <Skeleton api={api} show={bones} />
          <JointMarkers api={api} showFingers={fingers} showSockets={sockets} />
          <StatsProbe onStats={setStats} />
        </SafeCanvas>
        {compare && view === "full" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-around text-xs font-bold text-slate-700">
            <span className="rounded bg-white/80 px-2 py-1">V8.8 (cũ, chibi)</span>
            <span className="rounded bg-white/80 px-2 py-1">V9.0 (mới)</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {(Object.keys(VIEWS) as View[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-full px-3 py-1 text-xs font-bold shadow ${v === view ? "bg-slate-900 text-white" : "bg-white text-slate-800"}`}
            >
              {VIEWS[v].label}
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Panel title="Nhân vật V9.0">
          <p className="text-xs">
            {asset.id} · v{asset.version} · {asset.height} m · {asset.tier} · Nộp thử
          </p>
          <p className="text-xs" data-lab-v9-info>
            {info ? `${info.tris.toLocaleString("vi-VN")} tam giác · ${info.bones} xương · ${info.clips} clip` : "Đang tải…"}
          </p>
          <label className="block">
            Clip ({V9_CLIPS.length})
            <select value={clip} onChange={(e) => setClip(e.target.value)} className="mt-1 w-full rounded-lg border px-2 py-1" data-lab-clip>
              {V9_CLIPS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="block">
            Tốc độ clip: {speed.toFixed(2)}×
            <input type="range" min={0} max={2} step={0.05} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full" />
          </label>
          <Toggle checked={compare} onChange={setCompare}>
            So sánh với nhân vật V8.8
          </Toggle>
        </Panel>
        <Panel title="Bàn tay (Hero Hand)">
          <PoseSelect label="Tay trái" value={poseL} onChange={setPoseL} />
          <PoseSelect label="Tay phải" value={poseR} onChange={setPoseR} />
          <p className="text-xs">Đổi tư thế được trộn mượt 0,22 s (không nhảy tức thời). Trục gập từng đốt tính từ tư thế bind.</p>
          <Toggle checked={fingers} onChange={setFingers}>
            Hiện 30 khớp ngón (chấm đỏ)
          </Toggle>
          <Toggle checked={bones} onChange={setBones}>
            Hiện toàn bộ xương
          </Toggle>
          <Toggle checked={sockets} onChange={setSockets}>
            Hiện socket gắn vật
          </Toggle>
        </Panel>
        <Panel title="Hiệu năng (máy đang xem)">
          <p className="font-mono text-xs" data-lab-stats>
            {stats
              ? `${stats.fps} FPS · ${stats.calls} draw call · ${stats.triangles.toLocaleString("vi-VN")} tam giác/khung · ${stats.textures} texture`
              : "Đang đo…"}
          </p>
          <p className="text-xs text-slate-500">Số đo trên máy đang mở trang, không thay cho đo điện thoại thật.</p>
        </Panel>
      </div>
    </div>
  );
}

export default function V9Lab() {
  const [mode, setMode] = useState<"character" | "face" | "vrm" | "cockpit">("character");
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ["character", "Nhân vật + bàn tay"],
            ["face", "Khuôn mặt (Face Lab)"],
            ["vrm", "Character VRM ★"],
            ["cockpit", "Buồng lái góc nhìn thứ nhất"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full px-3 py-1 text-sm font-bold ${m === mode ? "bg-indigo-700 text-white" : "bg-white ring-1 ring-slate-200"}`}
          >
            {label}
          </button>
        ))}
        <span className="text-xs text-slate-500">GameStudio V9.0 – Polished Stylized Realism · ART-MIGRATION-02/03</span>
      </div>
      {mode === "character" ? (
        <CharacterV9 />
      ) : mode === "vrm" ? (
        <Suspense fallback={<p>Đang tải Character VRM…</p>}>
          <V9VrmLab />
        </Suspense>
      ) : mode === "face" ? (
        <Suspense fallback={<p>Đang tải Face Lab…</p>}>
          <V9FaceLab />
        </Suspense>
      ) : (
        <Suspense fallback={<p>Đang tải buồng lái…</p>}>
          <V9Cockpit />
        </Suspense>
      )}
    </div>
  );
}
