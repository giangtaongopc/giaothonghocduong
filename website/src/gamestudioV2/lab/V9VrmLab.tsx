/**
 * Tab "Character VRM" (GameStudio V9.3): so sánh V8.8 – V9 – VRM thử nghiệm (VRoid Studio), cận mặt / toàn thân, đi, chạy,
 * lái xe, cầm điện thoại, chống chân, 10 biểu cảm; số đa giác, xương, draw call, bộ nhớ texture, FPS. Mở tệp .vrm từ máy
 * (không tải lên đâu cả) để chủ dự án thử ngay bản xuất từ VRoid Studio.
 */
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { StudentCharacter, type CharacterPose } from "../character/StudentCharacter";
import type { CharacterClip } from "../assets/registry";
import { CameraNear } from "../v9/CameraNear";
import { FaceEngine } from "../v9/face/faceEngine";
import { EXPRESSION_IDS, EXPRESSION_PRESETS, type ExpressionId } from "../v9/face/faceStates";
import { HAND_POSES, type HandPose } from "../v9/handPoses";
import { V9Character, type V9CharacterApi } from "../v9/V9Character";
import { solveLegIK } from "../v9/handRig";
import { VrmCharacter, type VrmStats } from "../v9/vrm/VrmCharacter";
import { PART_GROUPS, PART_LABEL, PRESETS, type Customization } from "../v9/vrm/vrmCustomize";
import { VERDICT_LABEL } from "../v9/vrm/vrmLicense";
import { ORIGINAL_WARDROBE, WARDROBE_HAIR, wardrobeProfile, type WardrobeChoice } from "../v9/vrm/vrmWardrobe";
import { StatsProbe, presentHands, type LabStats } from "./V9Lab";
import { findVrmLabModel, VRM_LAB_GROUPS, VRM_LAB_MODELS, VRM_SAMPLE_URL } from "./vrmRoster";

type Action = "idle" | "walk" | "run" | "drive" | "phone" | "footdown";
const ACTIONS: Record<Action, { label: string; clip: string; hands?: { l: HandPose | null; r: HandPose | null }; ik?: boolean }> = {
  idle: { label: "Đứng", clip: "Idle" },
  walk: { label: "Đi bộ", clip: "Walk" },
  run: { label: "Chạy", clip: "Jog" },
  drive: { label: "Lái xe", clip: "DriveCar", hands: { l: HAND_POSES.H18.pose, r: HAND_POSES.H18.pose } },
  phone: { label: "Cầm điện thoại", clip: "Idle", hands: { l: HAND_POSES.H07.pose, r: HAND_POSES.H07.pose }, ik: true },
  footdown: { label: "Chống chân (xe đạp)", clip: "BikeFootDown", hands: { l: HAND_POSES.H04.pose, r: HAND_POSES.H04.pose }, ik: true },
};

function Cam({ face, vrm, model }: { face: boolean; vrm: React.MutableRefObject<VRM | null>; model: unknown }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const pending = useRef(12);
  useEffect(() => {
    pending.current = 40; // đặt lại vài khung liền: VRM vừa dời chỗ / vừa nạp mô hình khác (chiều cao khác)
  }, [face, model]);
  useFrame(() => {
    if (pending.current <= 0 || !controls) return;
    if (face) {
      const head = vrm.current?.humanoid.getRawBoneNode("head");
      if (!head) return;
      head.updateWorldMatrix(true, false); // VRM vừa dời chỗ (so sánh → cận mặt): cập nhật ma trận trước khi đọc
      const p = head.getWorldPosition(new THREE.Vector3());
      camera.position.set(p.x + 0.06, p.y + 0.09, p.z + 0.75);
      controls.target.set(p.x, p.y + 0.07, p.z + 0.03);
    } else {
      camera.position.set(0, 1.25, 4.6);
      controls.target.set(0, 0.85, 0);
    }
    controls.update();
    pending.current -= 1;
  });
  return null;
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <h2 className="mb-2 text-base font-bold text-slate-900">{title}</h2>
      <div className="space-y-2 text-sm text-slate-700">{children}</div>
    </section>
  );
}

const Chip = ({ on, onClick, children, data }: { on?: boolean; onClick: () => void; children: ReactNode; data?: string }) => (
  <button
    type="button"
    onClick={onClick}
    data-vrm={data}
    className={`rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-slate-900 text-white" : "bg-slate-100 hover:bg-slate-200"}`}
  >
    {children}
  </button>
);

export default function V9VrmLab() {
  const [model, setModel] = useState(
    () => findVrmLabModel(new URLSearchParams(window.location.search).get("nv")),
  );
  const [localFile, setLocalFile] = useState<ArrayBuffer | null>(null);
  const url = localFile ?? model.url;
  const [loadId, setLoadId] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);
  const [action, setAction] = useState<Action>("idle");
  const [expr, setExpr] = useState<ExpressionId>("smile");
  const [custom, setCustom] = useState<Customization>(() => model.palette);
  const [wardrobe, setWardrobe] = useState<WardrobeChoice>(ORIGINAL_WARDROBE);
  const [wardrobeStatus, setWardrobeStatus] = useState<"loading" | "ready" | "error">("ready");
  const profile = wardrobeProfile(url);
  const appearance = useMemo(
    () => wardrobe.uniform && profile?.uniform ? { ...custom, top: "#FFFFFF", bottom: "#697B9E" } : custom,
    [custom, wardrobe.uniform, profile],
  );
  const [maxTex, setMaxTex] = useState(1024);
  const [pinErr, setPinErr] = useState<{ l: number; r: number; fl: number; fr: number } | null>(null);
  const [faceView, setFaceView] = useState(false);
  const [compare, setCompare] = useState(() => model.id === "nam" || model.id === "nu" || model.id === "pixiv");
  const [stats, setStats] = useState<VrmStats | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [render, setRender] = useState<LabStats | null>(null);
  const [v9Tris, setV9Tris] = useState<number | null>(null);
  const vrm = useRef<VRM | null>(null);
  const v9 = useRef<V9CharacterApi | null>(null);
  const engineVrm = useMemo(() => new FaceEngine({ seed: 31 }), []);
  const engineV9 = useMemo(() => new FaceEngine({ seed: 32 }), []);
  const oldPose = useRef<CharacterPose>({ x: -1.3, z: 0, heading: 0, speed: 0 });
  const camPos = useRef<THREE.Vector3 | null>(null);
  useEffect(() => {
    engineVrm.setExpression(expr);
    engineV9.setExpression(expr);
  }, [engineVrm, engineV9, expr]);
  useEffect(() => {
    const t = setInterval(() => v9.current && setV9Tris(v9.current.tris), 400);
    return () => clearInterval(t);
  }, []);
  const a = ACTIONS[action];
  const child = !localFile && model.child;
  const ik = action === "footdown" ? footDown : a.ik ? (api: V9CharacterApi) => presentHands(api) : undefined;
  const pickFile = (f: File | undefined) => {
    if (!f) return;
    setErr(null);
    setStats(null);
    setFileName(f.name);
    f.arrayBuffer().then((b) => {
      setLocalFile(b);
      setCustom({});
      setWardrobe(ORIGINAL_WARDROBE);
      setLoadId((n) => n + 1);
    });
  };
  const selectModel = (id: string) => {
    const next = findVrmLabModel(id);
    if (next.url !== url) {
      setStats(null);
      setErr(null);
    }
    setModel(next);
    setLocalFile(null);
    setFileName(null);
    setCustom(next.palette);
    setWardrobe(ORIGINAL_WARDROBE);
    setWardrobeStatus("ready");
    setPinErr(null);
    if (next.child && (action === "footdown" || action === "drive")) setAction("idle");
  };
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="relative h-[68vh] min-h-[360px] overflow-hidden rounded-2xl bg-[#d9e6f0] ring-1 ring-slate-200">
        <SafeCanvas
          className="absolute inset-0"
          fallback={<p className="p-6">Thiết bị không hỗ trợ WebGL.</p>}
          label="So sánh nhân vật V8.8, V9 và VRM"
          fov={32}
        >
          <color attach="background" args={["#DCE8F1"]} />
          {/* MToon (VRM) nhạy cường độ đèn: đèn dịu hơn cảnh V9 để da không cháy trắng */}
          <hemisphereLight args={["#F4F7FF", "#B9A58C", 0.75]} />
          <directionalLight position={[2, 4, 3]} intensity={1.15} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
          <directionalLight position={[-2.5, 2, 1.5]} intensity={0.35} />
          <mesh rotation-x={-Math.PI / 2} receiveShadow>
            <circleGeometry args={[5, 64]} />
            <meshStandardMaterial color="#E9E5DC" roughness={0.95} />
          </mesh>
          <CameraNear near={0.02} />
          <Cam face={faceView} vrm={vrm} model={url} />
          <CamTracker out={camPos} />
          <OrbitControls makeDefault enableDamping minDistance={0.25} maxDistance={10} />
          <Suspense fallback={null}>
            <VrmCharacter
              key={typeof url === "string" ? url : `file-${loadId}`}
              url={url}
              clip={a.clip}
              handPose={a.hands}
              afterAnimate={ik}
              face={engineVrm}
              lookAt={() => camPos.current}
              position={[compare && !faceView ? 1.1 : 0, 0, 0]}
              vrmRef={vrm}
              onStats={setStats}
              onError={setErr}
              pin={child ? undefined : action === "footdown" ? { hands: true, feet: true } : action === "phone" || action === "drive" ? { hands: true } : undefined}
              onPinError={setPinErr}
              customization={appearance}
              wardrobe={profile ? wardrobe : undefined}
              onWardrobeStatus={setWardrobeStatus}
              maxTexture={maxTex}
            />
          </Suspense>
          {compare && !faceView && (
            <>
              <Suspense fallback={null}>
                <V9Character
                  clip={a.clip}
                  handPose={a.hands}
                  afterAnimate={ik}
                  face={engineV9}
                  lookAt={() => camPos.current}
                  position={[0, 0, 0]}
                  apiRef={v9}
                />
              </Suspense>
              <Suspense fallback={null}>
                <StudentCharacter model="male" pose={oldPose} clip={a.clip as CharacterClip} scale={1} />
              </Suspense>
            </>
          )}
          <StatsProbe onStats={setRender} />
        </SafeCanvas>
        {compare && !faceView && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-around text-xs font-bold text-slate-700">
            <span className="rounded bg-white/85 px-2 py-1">V8.8 (chibi)</span>
            <span className="rounded bg-white/85 px-2 py-1">V9.2 (tự dựng)</span>
            <span className="rounded bg-white/85 px-2 py-1">VRM thử nghiệm</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          <Chip on={!faceView} onClick={() => setFaceView(false)} data="full">
            Toàn thân
          </Chip>
          <Chip on={faceView} onClick={() => setFaceView(true)} data="face">
            Cận mặt VRM
          </Chip>
        </div>
        {err && <div className="absolute inset-x-3 top-14 rounded-lg bg-rose-100 p-3 text-sm text-rose-800">Không nạp được VRM: {err}</div>}
      </div>
      <div className="space-y-3">
        <Panel title="Mô hình VRM">
          <label className="block">
            <span className="sr-only">Chọn nhân vật VRM</span>
            <select className="w-full rounded-lg border border-slate-300 p-2" value={localFile ? "" : model.id} onChange={(e) => selectModel(e.target.value)} data-vrm="model">
              {localFile && <option value="">Tệp trên máy</option>}
              {VRM_LAB_GROUPS.map((group) => (
                <optgroup key={group} label={group}>
                  {VRM_LAB_MODELS.filter((m) => m.group === group).map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <p className="text-xs" data-vrm-name>
            {fileName
              ? `Tệp trên máy: ${fileName}`
              : url === VRM_SAMPLE_URL
                ? "Mẫu thử kỹ thuật VRM1_Constraint_Twist_Sample – © pixiv Inc., VRM Public License 1.0 (không phải nhân vật dự án)"
                : `${model.label} · dựa trên mẫu CC0 của VRoid Project`}
          </p>
          <label className="block rounded-lg border border-dashed border-slate-300 p-2 text-xs">
            Mở tệp .vrm từ máy (xuất từ VRoid Studio – chỉ nạp trong trình duyệt, không tải lên)
            <input type="file" accept=".vrm" className="mt-1 block w-full text-xs" onChange={(e) => pickFile(e.target.files?.[0])} data-vrm-file />
          </label>
          {fileName && (
            <button type="button" className="text-xs underline" onClick={() => selectModel(model.id)}>
              Quay lại nhân vật dự án
            </button>
          )}
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} /> So sánh với V8.8 và V9.2
          </label>
        </Panel>
        {profile && (
          <Panel title="Tủ đồ nhân vật Việt Nam">
            <label className="flex items-center justify-between gap-3">
              Kiểu tóc
              <select
                className="rounded-lg border border-slate-300 p-1.5"
                data-vrm="wardrobe-hair"
                value={wardrobe.hair}
                onChange={(event) => {
                  const hair = WARDROBE_HAIR.find((option) => option.id === event.target.value);
                  if (hair) setWardrobe((previous) => ({ ...previous, hair: hair.id, helmet: false }));
                }}
              >
                {WARDROBE_HAIR.map((hair) => <option key={hair.id} value={hair.id}>{hair.label}</option>)}
              </select>
            </label>
            <label className="flex items-center justify-between gap-3">
              Màu tóc
              <input type="color" value={custom.hair ?? "#ffffff"} onChange={(e) => setCustom((previous) => ({ ...previous, hair: e.target.value }))} />
            </label>
            {profile.uniform && (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={wardrobe.uniform} onChange={(e) => setWardrobe((previous) => ({ ...previous, uniform: e.target.checked }))} />
                Phối đồng phục trắng – xanh than
              </label>
            )}
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={wardrobe.trousers} onChange={(e) => setWardrobe((previous) => ({ ...previous, trousers: e.target.checked }))} />
              Quần tây xanh đen
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={wardrobe.scarf} onChange={(e) => setWardrobe((previous) => ({ ...previous, scarf: e.target.checked }))} />
              Khăn quàng đỏ
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={wardrobe.helmet} onChange={(e) => setWardrobe((previous) => ({ ...previous, helmet: e.target.checked }))} />
              Mũ bảo hiểm
            </label>
            <p role="status" className="text-xs text-slate-600" data-vrm="wardrobe-status" data-status={wardrobeStatus}>
              {wardrobeStatus === "loading" ? "Đang tải món đã chọn…" : wardrobeStatus === "error" ? "Không tải được món mới. Đang giữ món trước." : "Có thể thử đổi món khi nhân vật đang cử động."}
            </p>
            <button type="button" className="text-xs underline" onClick={() => { setWardrobe(ORIGINAL_WARDROBE); setCustom(model.palette); }}>
              Về ngoại hình gốc
            </button>
          </Panel>
        )}
        <Panel title="Hành động (chạy trên hệ thống V9: clip, ngón tay, IK)">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(ACTIONS) as Action[]).filter((k) => !child || (k !== "footdown" && k !== "drive")).map((k) => (
              <Chip key={k} on={k === action} onClick={() => setAction(k)} data={`act-${k}`}>
                {ACTIONS[k].label}
              </Chip>
            ))}
          </div>
        </Panel>
        <Panel title="Biểu cảm (Facial Engine → biểu cảm VRM)">
          <div className="flex flex-wrap gap-1.5">
            {EXPRESSION_IDS.map((id) => (
              <Chip key={id} on={id === expr} onClick={() => setExpr(id)} data={`ex-${id}`}>
                {EXPRESSION_PRESETS[id].label}
              </Chip>
            ))}
          </div>
          <button
            type="button"
            className="mt-1 rounded-lg bg-indigo-700 px-3 py-1 text-xs font-bold text-white"
            onClick={() => (
              engineVrm.speak("Chào bạn, mình đi học bằng xe đạp, luôn đội mũ bảo hiểm."),
              engineV9.speak("Chào bạn, mình đi học bằng xe đạp, luôn đội mũ bảo hiểm.")
            )}
            data-vrm="speak"
          >
            Nói thử (khẩu hình)
          </button>
        </Panel>
        <Panel title="Giấy phép (đọc từ tệp)">
          {stats ? (
            <div data-vrm-license>
              <p
                className={`font-bold ${stats.license_report.verdict === "dung-duoc" ? "text-emerald-700" : stats.license_report.verdict === "can-xac-nhan" ? "text-amber-700" : "text-rose-700"}`}
              >
                {VERDICT_LABEL[stats.license_report.verdict]} (VRM {stats.license_report.version})
              </p>
              <ul className="list-disc pl-4 text-xs">
                {stats.license_report.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-xs">Đang đọc…</p>
          )}
        </Panel>
        <Panel title="Tuỳ chỉnh nhân vật">
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(PRESETS).map(([k, p]) => (
              <Chip key={k} onClick={() => setCustom({ ...p.c })} data={`preset-${k}`}>
                {p.label}
              </Chip>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {PART_GROUPS.map((g) => (
              <label key={g} className="flex items-center gap-1">
                <input type="color" value={custom[g] ?? "#ffffff"} onChange={(e) => setCustom((c) => ({ ...c, [g]: e.target.value }))} />
                {PART_LABEL[g]}
              </label>
            ))}
          </div>
          <p className="text-xs text-slate-500">Màu nhân với texture gốc (vải trắng nhuộm được mọi màu). Kiểu áo / váy thật phải dựng trong VRoid.</p>
          <label className="block text-xs">
            Chất lượng texture (điện thoại):{" "}
            <select value={maxTex} onChange={(e) => setMaxTex(Number(e.target.value))} className="rounded border px-1" data-vrm-tex>
              <option value={0}>Gốc</option>
              <option value={2048}>2048</option>
              <option value={1024}>1024 (khuyên dùng)</option>
              <option value={512}>512 (máy yếu)</option>
            </select>
          </label>
        </Panel>
        <Panel title="Số liệu">
          <table className="w-full text-xs" data-vrm-stats>
            <tbody>
              <tr>
                <td>VRM: tam giác / xương / lưới</td>
                <td className="text-right font-mono">{stats ? `${stats.tris.toLocaleString("vi-VN")} / ${stats.bones} / ${stats.meshes}` : "…"}</td>
              </tr>
              <tr>
                <td>VRM: vật liệu / texture / bộ nhớ texture</td>
                <td className="text-right font-mono">
                  {stats
                    ? `${stats.materials} / ${stats.textures} / ~${stats.texAfter ?? stats.textureMB} MB${stats.texBefore ? ` (gốc ${stats.texBefore})` : ""}`
                    : "…"}
                </td>
              </tr>
              <tr>
                <td>VRM: biểu cảm / khớp lò xo / cao</td>
                <td className="text-right font-mono">{stats ? `${stats.expressions.length} / ${stats.springBones} / ${stats.height} m` : "…"}</td>
              </tr>
              <tr>
                <td>Ghim tay / chân VRM (sai số)</td>
                <td className="text-right font-mono" data-vrm-pin>
                {!child && pinErr
                    ? `${(pinErr.l * 100).toFixed(1)} / ${(pinErr.r * 100).toFixed(1)} / ${(pinErr.fl * 100).toFixed(1)} / ${(pinErr.fr * 100).toFixed(1)} cm`
                    : "—"}
                </td>
              </tr>
              <tr>
                <td>V9.2: tam giác</td>
                <td className="text-right font-mono">{v9Tris?.toLocaleString("vi-VN") ?? "…"}</td>
              </tr>
              <tr>
                <td>Cả cảnh: FPS / draw call / tam giác</td>
                <td className="text-right font-mono">{render ? `${render.fps} / ${render.calls} / ${render.triangles.toLocaleString("vi-VN")}` : "…"}</td>
              </tr>
            </tbody>
          </table>
          {stats && (
            <p className="text-xs text-slate-500">
              {stats.name} · VRM {stats.metaVersion} · tác giả: {stats.authors || "—"} · giấy phép: {stats.license || "—"}
            </p>
          )}
          <p className="text-xs text-slate-500">Đo trên máy đang mở trang, không thay cho đo điện thoại thật.</p>
        </Panel>
      </div>
    </div>
  );
}

function CamTracker({ out }: { out: React.MutableRefObject<THREE.Vector3 | null> }) {
  const camera = useThree((s) => s.camera);
  useFrame(() => {
    out.current = camera.position.clone();
  });
  return null;
}

const _w = new THREE.Vector3();
const _q = new THREE.Quaternion();
/** Chống chân khi dừng xe đạp (không có xe): hạ hông như đang ngồi yên, chân trái chống đất, chân phải gác bàn đạp – Foot IK. */
function footDown(api: V9CharacterApi) {
  const pelvis = api.bone("pelvis");
  pelvis.getWorldPosition(_w);
  _w.y -= 0.14 * api.root.getWorldScale(new THREE.Vector3()).y;
  _w.x -= 0.03;
  pelvis.position.copy(pelvis.parent!.worldToLocal(_w.clone()));
  api.root.updateMatrixWorld(true);
  presentHands(api);
  api.root.getWorldQuaternion(_q);
  const at = (x: number, y: number, z: number) => api.root.localToWorld(new THREE.Vector3(x, y, z));
  solveLegIK(api.legs.l, at(0.24, 0.09, 0.08), new THREE.Vector3(0.4, 0, 1).applyQuaternion(_q), _q);
  solveLegIK(api.legs.r, at(-0.1, 0.36, 0.2), new THREE.Vector3(-0.1, 0.3, 1).applyQuaternion(_q), _q);
}
