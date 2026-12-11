// /admin/kho-de/quay-clip – công cụ nội bộ "xuất clip từ engine 3D" (đặc tả mục 6): chọn kịch bản (bản đồ + seed + mật
// độ xe) → chọn góc máy → quay 5–10 giây thành video WebM (khung ngang 854×480 vẽ ở dpr 2 = 1708×960, hoặc dọc 9:16 540×960 × dpr 2 = 1080×1920) → xem lại → lưu vào kho Hình & video (nguồn
// "engine" – hình do dự án tự dựng, không vướng bản quyền). Câu tình huống Phần 2 chọn video này rồi soạn đề / đáp án.
// Cùng seed → cùng diễn biến giao thông (mô phỏng xác định) nên quay lại được đúng cảnh.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Circle, Save, Video } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { RoadView, useRoadLayout } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { buildNetwork, type Network } from "@/game/traffic/network";
import { INTERSECTION } from "@/game/traffic/maps/intersection";
import { STRAIGHT_ROAD } from "@/game/traffic/maps/straightRoad";
import { TrafficSim } from "@/game/traffic/sim";
import { hasWebGL } from "@/lib/webgl";
import { ToonLights, ToonSky } from "@/game/components/Toon";
import { uploadMedia } from "@/lib/contestApi";
import { useContestAccess } from "./ContestGate";
import { errText, field, fieldBase } from "./shared";

/** Khung quay: cỡ CSS × dpr 2 = cỡ video. Bitrate giữ clip 8 giây dưới ~3,5 MB (giới hạn lưu kho 4 MB). */
const FRAMES = {
  ngang: { label: "Ngang 16:9 (1708×960)", w: 854, h: 480, bps: 3_000_000 },
  doc: { label: "Dọc 9:16 (1080×1920)", w: 540, h: 960, bps: 3_200_000 },
} as const;
type FrameId = keyof typeof FRAMES;

const SCENES = {
  "nga-tu": { label: "Ngã tư có đèn tín hiệu", config: INTERSECTION },
  "duong-thang": { label: "Đường thẳng 3 làn mỗi chiều", config: STRAIGHT_ROAD },
} as const;
type SceneId = keyof typeof SCENES;

/** Góc máy: [độ cao, khoảng cách ngang, hướng (rad), điểm nhìn y]. */
const CAMERAS = {
  tren: { label: "Thẳng từ trên xuống", pos: [0, 120, 0.01], look: [0, 0, 0] },
  cheo: { label: "Chếch 45° (như sa hình)", pos: [55, 70, 55], look: [0, 0, 0] },
  goc: { label: "Góc ngã tư – tầm mắt người đứng", pos: [16, 1.7, 16], look: [0, 1, 0] },
  gan: { label: "Gần – cách 20 m, nghiêng 40° (video dọc)", pos: [0, 12.9, 15.3], look: [0, 0, 0] },
  xa: { label: "Toàn cảnh xa", pos: [0, 180, 140], look: [0, 0, 0] },
} as const;
type CamId = keyof typeof CAMERAS;

function CameraPreset({ id }: { id: CamId }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const c = CAMERAS[id];
    camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
    camera.lookAt(new THREE.Vector3(c.look[0], c.look[1], c.look[2]));
    (camera as THREE.PerspectiveCamera).far = 2500;
    camera.updateProjectionMatrix();
  }, [camera, id]);
  return null;
}

function SimDriver({ sim }: { sim: TrafficSim }) {
  useFrame((_, dt) => {
    sim.advance(Math.min(dt, 0.1), 8);
  });
  return null;
}

function Scene({ sim, net, cam }: { sim: TrafficSim; net: Network; cam: CamId }) {
  const layout = useRoadLayout(net);
  return (
    <>
      <ToonSky fog={false} />
      <ToonLights sun={[60, 140, 30]} />
      <CameraPreset id={cam} />
      <SimDriver sim={sim} />
      <RoadView net={net} layout={layout} />
      {layout.signals.length > 0 && <SignalsView sim={sim} spots={layout.signals} />}
      <TrafficView sim={sim} />
    </>
  );
}

/** Định dạng ghi trình duyệt hỗ trợ (WebM VP9 → VP8 → WebM). */
function pickMime(): string | undefined {
  const list = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  return list.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m));
}

export default function ClipRecorder() {
  const access = useContestAccess();
  const [scene, setScene] = useState<SceneId>("nga-tu");
  const [seed, setSeed] = useState(2026);
  const [density, setDensity] = useState(30);
  const [warm, setWarm] = useState(45);
  const [cam, setCam] = useState<CamId>("cheo");
  const [frame, setFrame] = useState<FrameId>("ngang");
  const { w: W, h: H, bps } = FRAMES[frame];
  const [seconds, setSeconds] = useState(8);
  const [run, setRun] = useState(0);
  const [recording, setRecording] = useState<number | null>(null);
  const [clip, setClip] = useState<{ blob: Blob; url: string; ms: number } | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const net = useMemo(() => buildNetwork(SCENES[scene].config), [scene]);
  // Mô phỏng tạo lại (cùng seed → cùng diễn biến) mỗi lần đổi kịch bản hoặc bắt đầu quay
  const sim = useMemo(() => {
    void run;
    const s = new TrafficSim(net, { seed, targetCount: density });
    s.warmup(warm);
    return s;
  }, [net, seed, density, warm, run]);

  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip.url);
    },
    [clip],
  );

  if (!access.can_bank) return <Notice tone="warn">Cần quyền “Kho đề thi đấu”.</Notice>;
  if (!hasWebGL()) return <Notice tone="warn">Máy này không chạy được 3D (WebGL) – dùng máy tính khác để quay clip.</Notice>;
  const mime = pickMime();

  async function record() {
    if (!canvasRef.current || !mime) return;
    setError(null);
    setMsg(null);
    setClip(null);
    setRun((r) => r + 1); // bắt đầu lại đúng diễn biến của seed
    await new Promise((ok) => setTimeout(ok, 300));
    const stream = canvasRef.current.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: bps });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
    const started = performance.now();
    const done = new Promise<void>((ok) => (rec.onstop = () => ok()));
    rec.start(250);
    setRecording(seconds);
    const tick = window.setInterval(() => setRecording(Math.max(0, seconds - Math.floor((performance.now() - started) / 1000))), 250);
    await new Promise((ok) => setTimeout(ok, seconds * 1000));
    rec.stop();
    await done;
    window.clearInterval(tick);
    stream.getTracks().forEach((t) => t.stop());
    setRecording(null);
    const blob = new Blob(chunks, { type: "video/webm" });
    setClip({ blob, url: URL.createObjectURL(blob), ms: Math.round(performance.now() - started) });
    setTitle(`${SCENES[scene].label} – ${CAMERAS[cam].label} – seed ${seed}`.slice(0, 120));
  }

  async function save() {
    if (!clip) return;
    setBusy(true);
    setError(null);
    try {
      const r = await uploadMedia(clip.blob, `clip-${scene}-${seed}.webm`, {
        source: "engine",
        title: title.trim() || undefined,
        duration_ms: Math.min(60000, clip.ms),
      });
      setMsg(
        r.duplicate ? "Clip này đã có trong kho." : "Đã lưu vào kho Hình & video (nháp) – mở mục Hình & video để duyệt, rồi dùng cho câu tình huống Phần 2.",
      );
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-4" aria-label="Quay clip từ engine 3D">
      <div className="card grid gap-3 p-4">
        <p>
          Quay video tình huống bằng engine 3D của dự án (hình tự dựng – không cần xin phép). Cùng <b>seed</b> cho cùng diễn biến, nên chỉnh góc máy rồi quay
          lại đúng cảnh đó được. Video WebM nét gấp đôi (dpr 2): ngang 1708×960 hoặc dọc 9:16 1080×1920, khoảng 2–3,5 MB.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 font-bold">
            Kịch bản
            <select className={field} value={scene} onChange={(e) => setScene(e.target.value as SceneId)} disabled={recording !== null}>
              {(Object.keys(SCENES) as SceneId[]).map((k) => (
                <option key={k} value={k}>
                  {SCENES[k].label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 font-bold">
            Góc máy
            <select className={field} value={cam} onChange={(e) => setCam(e.target.value as CamId)} disabled={recording !== null}>
              {(Object.keys(CAMERAS) as CamId[]).map((k) => (
                <option key={k} value={k}>
                  {CAMERAS[k].label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 font-bold">
            Khung hình
            <select className={field} value={frame} onChange={(e) => setFrame(e.target.value as FrameId)} disabled={recording !== null}>
              {(Object.keys(FRAMES) as FrameId[]).map((k) => (
                <option key={k} value={k}>
                  {FRAMES[k].label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 font-bold">
            Độ dài (giây)
            <input
              type="number"
              min={5}
              max={10}
              className={field}
              value={seconds}
              onChange={(e) => setSeconds(Math.min(10, Math.max(5, Number(e.target.value) || 8)))}
              disabled={recording !== null}
            />
          </label>
          <label className="grid gap-1 font-bold">
            Seed (diễn biến)
            <input
              type="number"
              min={1}
              className={field}
              value={seed}
              onChange={(e) => setSeed(Math.max(1, Math.floor(Number(e.target.value)) || 1))}
              disabled={recording !== null}
            />
          </label>
          <label className="grid gap-1 font-bold">
            Số xe
            <input
              type="number"
              min={4}
              max={60}
              className={field}
              value={density}
              onChange={(e) => setDensity(Math.min(60, Math.max(4, Number(e.target.value) || 30)))}
              disabled={recording !== null}
            />
          </label>
          <label className="grid gap-1 font-bold">
            Chạy trước khi quay (giây)
            <input
              type="number"
              min={0}
              max={300}
              className={field}
              value={warm}
              onChange={(e) => setWarm(Math.min(300, Math.max(0, Number(e.target.value) || 0)))}
              disabled={recording !== null}
            />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="relative mx-auto overflow-hidden rounded-2xl border-2 border-ink" style={{ width: W, height: H }}>
          <Canvas
            dpr={2}
            key={frame}
            camera={{ fov: 45, near: 1, far: 2500, position: [55, 70, 55] }}
            gl={{ antialias: true }}
            style={{ width: W, height: H }}
            onCreated={(s) => {
              canvasRef.current = s.gl.domElement;
            }}
          >
            <Scene sim={sim} net={net} cam={cam} />
          </Canvas>
          {recording !== null && (
            <span className="absolute top-2 left-2 inline-flex items-center gap-2 rounded-full bg-danger px-3 py-1 font-bold text-white">
              <Circle className="size-3 fill-current" aria-hidden /> Đang quay – còn {recording} giây
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void record()} disabled={recording !== null || !mime}>
          <Video className="size-5" aria-hidden /> Quay {seconds} giây
        </Button>
        {!mime && <span className="text-sm font-bold text-danger-ink">Trình duyệt này không ghi được video – dùng Chrome / Edge trên máy tính.</span>}
      </div>

      {clip && (
        <div className="card grid gap-3 p-4">
          <video src={clip.url} controls className={`rounded-xl bg-black ${frame === "doc" ? "max-h-[70svh] w-auto" : "w-full max-w-[854px]"}`} />
          <p className="text-sm text-muted">
            {(clip.blob.size / 1024 / 1024).toFixed(2)} MB · {(clip.ms / 1000).toFixed(1)} giây
            {clip.blob.size > 3 * 1024 * 1024 ? " – hơi nặng, nên quay ngắn hơn hoặc ít xe hơn (mục tiêu ≤ 3 MB)" : ""}
          </p>
          <label className="grid gap-1 font-bold">
            Tên clip trong kho
            <input className={`${fieldBase} w-full`} value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div>
            <Button variant="safe" onClick={() => void save()} loading={busy} disabled={clip.blob.size > 4 * 1024 * 1024}>
              <Save className="size-5" aria-hidden /> Lưu vào kho Hình & video
            </Button>
          </div>
        </div>
      )}
      {msg && <Notice tone="safe">{msg}</Notice>}
      {error && <Notice tone="warn">{error}</Notice>}
    </section>
  );
}
