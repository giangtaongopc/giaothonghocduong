/**
 * Face Lab (GameStudio V9.1) – /game-3d-lab?muc=v9 → "Khuôn mặt": kiểm tra biểu cảm, ánh mắt, chớp mắt, khẩu hình tiếng Việt,
 * chuyển động đầu của Shared Facial Animation Engine trên nhân vật V9 (52 blendshape ARKit).
 */
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { ARKIT_52, EXPRESSIONS, MOODS, MOOD_LABEL, VISEMES, VISEME_MIX, type ArkitShape, type Mood, type Viseme } from "../v9/face/arkit";
import { FaceEngine } from "../v9/face/faceEngine";
import { EXPRESSION_IDS, EXPRESSION_PRESETS, FACE_STATES, FACE_STATE_IDS, type ExpressionId, type FaceStateId } from "../v9/face/faceStates";
import { V9Character, type V9CharacterApi } from "../v9/V9Character";
import { CameraNear } from "../v9/CameraNear";

const SAMPLE = "Chào bạn! Khi đi xe máy, nhớ đội mũ bảo hiểm và cài quai thật chắc nhé.";

/** Camera nhìn mặt + điểm nhìn của nhân vật (camera hoặc con trỏ chuột trên mặt phẳng trước mặt). */
function FaceRig({
  api,
  follow,
  target,
}: {
  api: React.MutableRefObject<V9CharacterApi | null>;
  follow: "camera" | "mouse" | "none";
  target: React.MutableRefObject<THREE.Vector3 | null>;
}) {
  const camera = useThree((s) => s.camera);
  const pointer = useThree((s) => s.pointer);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const placed = useRef(false);
  useFrame(() => {
    const a = api.current;
    if (!a?.face.head) return;
    const head = a.face.head.getWorldPosition(new THREE.Vector3());
    if (!placed.current && controls) {
      placed.current = true;
      // tâm mặt ≈ gốc xương Head + 6 cm lên, 5 cm ra trước
      camera.position.set(head.x + 0.07, head.y + 0.09, head.z + 0.6);
      controls.target.set(head.x, head.y + 0.06, head.z + 0.05);
      controls.update();
    }
    if (follow === "camera") target.current = camera.position.clone();
    else if (follow === "mouse") target.current = new THREE.Vector3(head.x + pointer.x * 0.6, head.y + 0.09 + pointer.y * 0.4, head.z + 0.5);
    else target.current = null;
  });
  return null;
}

function Btn({ on, onClick, children, data }: { on?: boolean; onClick: () => void; children: ReactNode; data?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-face={data}
      className={`rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}
    >
      {children}
    </button>
  );
}

export default function V9FaceLab() {
  const engine = useMemo(() => new FaceEngine({ seed: 20261204 }), []);
  const api = useRef<V9CharacterApi | null>(null);
  const target = useRef<THREE.Vector3 | null>(null);
  const [mood, setMood] = useState<Mood>("neutral");
  const [expr, setExpr] = useState<ExpressionId | null>("neutral");
  const [state, setState] = useState<FaceStateId | null>(null);
  const [follow, setFollow] = useState<"camera" | "mouse" | "none">("camera");
  const [blink, setBlink] = useState(true);
  const [idleEyes, setIdleEyes] = useState(true);
  const [headMove, setHeadMove] = useState(true);
  const [text, setText] = useState(SAMPLE);
  const [status, setStatus] = useState("");
  const [live, setLive] = useState<{ viseme: Viseme; speaking: boolean; count: number; values: Partial<Record<ArkitShape, number>> }>({
    viseme: "sil",
    speaking: false,
    count: 0,
    values: {},
  });
  const [manual, setManual] = useState<Partial<Record<ArkitShape, number>>>({});
  const [showSliders, setShowSliders] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    engine.opt.autoBlink = blink;
    engine.opt.idleEyes = idleEyes;
    engine.opt.headMove = headMove;
    engine.opt.eyeContact = follow !== "none";
  }, [engine, blink, idleEyes, headMove, follow]);
  useEffect(() => engine.setMood(mood), [engine, mood]);
  useEffect(() => {
    const t = setInterval(() => {
      const a = api.current;
      const f = a?.lastFace;
      if (a && f) setLive({ viseme: f.viseme, speaking: f.speaking, count: a.face.count, values: f.values });
    }, 120);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const pick = () => setVoice(window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("vi")) ?? null);
    pick();
    window.speechSynthesis.addEventListener("voiceschanged", pick);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", pick);
  }, []);

  const speak = (withVoice: boolean) => {
    if (withVoice && voice && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.95;
      u.onstart = () => engine.speak(text, 0.95);
      u.onboundary = (e) => engine.syncWord(e.charIndex);
      u.onend = () => setStatus("");
      setStatus(`Đang đọc bằng giọng ${voice.name}`);
      window.speechSynthesis.speak(u);
    } else {
      const tr = engine.speak(text);
      setStatus(
        withVoice
          ? "Máy không có giọng đọc tiếng Việt – chỉ chạy khẩu hình"
          : `Khẩu hình không tiếng – ${tr.visemes.length} viseme, ${tr.total.toFixed(1)} giây`,
      );
    }
  };
  const setOne = (k: ArkitShape, v: number | null) => {
    engine.setManual(k, v);
    setManual((m) => {
      const n = { ...m };
      if (v === null) delete n[k];
      else n[k] = v;
      return n;
    });
  };
  const showViseme = (v: Viseme) => {
    engine.clearManual();
    const mix = VISEME_MIX[v];
    for (const [k, x] of Object.entries(mix)) engine.setManual(k as ArkitShape, x!);
    setManual({ ...mix });
    setTimeout(() => {
      engine.clearManual();
      setManual({});
    }, 900);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="relative h-[66vh] min-h-[340px] overflow-hidden rounded-2xl bg-[#d5e7f2] ring-1 ring-slate-200">
        <SafeCanvas
          className="absolute inset-0"
          fallback={<p className="p-6">Thiết bị không hỗ trợ WebGL.</p>}
          label="Face Lab – khuôn mặt nhân vật V9"
          fov={30}
        >
          <color attach="background" args={["#D5E7F2"]} />
          <hemisphereLight args={["#F2F6FF", "#B89F84", 1.2]} />
          <directionalLight position={[1.5, 2.5, 2.5]} intensity={2.2} />
          <directionalLight position={[-2, 1.5, 1]} intensity={0.7} />
          <Suspense fallback={null}>
            <V9Character clip="Idle" speed={0.6} apiRef={api} face={engine} lookAt={() => target.current} handPose={{ l: null, r: null }} />
          </Suspense>
          <CameraNear near={0.02} />
          <FaceRig api={api} follow={follow} target={target} />
          <OrbitControls makeDefault enableDamping minDistance={0.25} maxDistance={3} />
        </SafeCanvas>
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-slate-900/75 px-3 py-1.5 font-mono text-xs text-white" data-face-live>
          {live.count} blendshape · viseme {live.viseme} {live.speaking ? "· đang nói" : ""}
        </div>
      </div>
      <div className="space-y-3 text-sm text-slate-700">
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 font-bold text-slate-900">Biểu cảm (10)</h2>
          <div className="flex flex-wrap gap-1.5">
            {EXPRESSION_IDS.map((id) => (
              <Btn
                key={id}
                on={expr === id && !state}
                onClick={() => {
                  setState(null);
                  setExpr(id);
                  engine.setExpression(id);
                }}
                data={`ex-${id}`}
              >
                {EXPRESSION_PRESETS[id].label}
              </Btn>
            ))}
          </div>
          <h2 className="mb-2 mt-3 font-bold text-slate-900">Theo trạng thái gameplay (7)</h2>
          <div className="flex flex-wrap gap-1.5">
            {FACE_STATE_IDS.map((id) => (
              <Btn
                key={id}
                on={state === id}
                onClick={() => {
                  setState(id);
                  setExpr(null);
                  engine.setState(id, id === "dangerDetected" ? { hazard: { yaw: -0.65, pitch: -0.05 } } : {});
                }}
                data={`st-${id}`}
              >
                {FACE_STATES[id].label}
              </Btn>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Mỗi trạng thái gồm biểu cảm + kiểu nhìn + tần suất chớp mắt (nguy hiểm: nhìn thẳng mối nguy bên phải, không chớp).
          </p>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 font-bold text-slate-900">Tâm trạng (TalkingHead)</h2>
          <div className="flex flex-wrap gap-1.5">
            {MOODS.map((m) => (
              <Btn key={m} on={m === mood} onClick={() => setMood(m)} data={`mood-${m}`}>
                {MOOD_LABEL[m]}
              </Btn>
            ))}
          </div>
          <h2 className="mb-2 mt-3 font-bold text-slate-900">Biểu cảm nhanh</h2>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(EXPRESSIONS).map(([id, e]) => (
              <Btn key={id} onClick={() => engine.expression(id)} data={`expr-${id}`}>
                {e.label}
              </Btn>
            ))}
          </div>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 font-bold text-slate-900">Nói (khẩu hình tiếng Việt)</h2>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} className="w-full rounded-lg border p-2 text-sm" data-face-text />
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => speak(true)} className="rounded-lg bg-indigo-700 px-3 py-1.5 font-bold text-white" data-face="speak">
              Nói có tiếng
            </button>
            <button type="button" onClick={() => speak(false)} className="rounded-lg bg-slate-200 px-3 py-1.5 font-bold" data-face="speak-silent">
              Chỉ khẩu hình
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {status || (voice ? `Giọng đọc: ${voice.name}` : "Trình duyệt chưa có giọng đọc tiếng Việt – vẫn xem được khẩu hình.")}
          </p>
          <h3 className="mb-1 mt-3 text-xs font-bold text-slate-900">15 viseme (bấm để xem)</h3>
          <div className="flex flex-wrap gap-1">
            {VISEMES.map((v) => (
              <Btn key={v} on={live.viseme === v && live.speaking} onClick={() => showViseme(v)} data={`vis-${v}`}>
                {v}
              </Btn>
            ))}
          </div>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 font-bold text-slate-900">Ánh mắt và đầu</h2>
          <div className="flex flex-wrap gap-1.5">
            <Btn on={follow === "camera"} onClick={() => setFollow("camera")} data="look-camera">
              Nhìn vào người xem
            </Btn>
            <Btn on={follow === "mouse"} onClick={() => setFollow("mouse")} data="look-mouse">
              Nhìn theo con trỏ
            </Btn>
            <Btn on={follow === "none"} onClick={() => setFollow("none")} data="look-none">
              Nhìn tự do
            </Btn>
          </div>
          <label className="mt-2 flex items-center gap-2">
            <input type="checkbox" checked={blink} onChange={(e) => setBlink(e.target.checked)} /> Tự chớp mắt
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={idleEyes} onChange={(e) => setIdleEyes(e.target.checked)} /> Đảo mắt tự nhiên
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={headMove} onChange={(e) => setHeadMove(e.target.checked)} /> Đầu chuyển động tự nhiên
          </label>
        </section>
        <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <button type="button" onClick={() => setShowSliders((v) => !v)} className="font-bold text-slate-900" data-face="sliders">
            {showSliders ? "▾" : "▸"} 52 blendshape ARKit (chỉnh tay)
          </button>
          {showSliders && (
            <div className="mt-2 max-h-80 space-y-1 overflow-y-auto pr-1">
              <button
                type="button"
                className="mb-1 rounded bg-slate-100 px-2 py-0.5 text-xs"
                onClick={() => {
                  engine.clearManual();
                  setManual({});
                }}
              >
                Đặt lại
              </button>
              {ARKIT_52.map((k) => (
                <label key={k} className="grid grid-cols-[1fr_90px_34px] items-center gap-2 text-xs">
                  <span className="truncate font-mono">{k}</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={manual[k] ?? live.values[k] ?? 0}
                    onChange={(e) => setOne(k, Number(e.target.value))}
                  />
                  <span className="font-mono">{(manual[k] ?? live.values[k] ?? 0).toFixed(2)}</span>
                </label>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-slate-500">
            Cơ chế tâm trạng, chớp mắt, đảo mắt, biểu cảm theo TalkingHead (MIT, Mika Suominen); khẩu hình tiếng Việt do dự án viết.
          </p>
        </section>
      </div>
    </div>
  );
}
