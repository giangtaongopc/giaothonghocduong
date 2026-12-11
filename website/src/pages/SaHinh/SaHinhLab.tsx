// SA HÌNH A1 · GĐ1 – BẢN THỬ (làm lại 19/10 theo góp ý: sân đúng thứ tự 4 bài, điều khiển kiểu game đua xe, 3D sau
// lưng xe + nhìn toàn sân). CHƯA chấm theo Thông tư, chưa xếp hạng; ghi số liệu buổi thử ẩn danh.
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import {
  ArrowBigDown,
  ArrowBigLeft,
  ArrowBigRight,
  ArrowBigUp,
  Camera,
  KeyRound,
  MonitorPlay,
  Lock,
  Megaphone,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Button, LinkButton } from "@/components/ui";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { type ControlCommand, type DeviceKind, GEAR_AUTO } from "@/game/sahinh/commands";
import { AIDS, ASSIST, type AssistLevel, CONTROL, PHYSICS, STEP_DT } from "@/game/sahinh/config";
import { DRILLS, type DrillId, buildCourse, lineClearance } from "@/game/sahinh/course";
import { frontWheel } from "@/game/sahinh/physics";
import { GamepadAdapter, firstGamepad, type PadMap } from "@/game/sahinh/gamepad";
import { PadSetup } from "@/game/sahinh/PadSetup";
import { GAME_CODES, HoldAdapter, KEY_LABELS, type KeyAction, actionOfCode, looksLikeImeKey } from "@/game/sahinh/keyboard";
import { drawOverview } from "@/game/sahinh/render2d";
import { type CamMode, type IntroState, type RiderKit, SaScene3D, pipRect } from "@/game/sahinh/Scene3D";
import { titleAt } from "@/game/sahinh/trailer";
import { SA_QUALITY, SA_TIERS, type QualityTier, guessSaQuality, loadSaQuality, saveSaQuality } from "@/game/sahinh/quality";
import { FrameLimiter } from "@/game/components/FrameLimiter";
import { type FailReason, SaSession, type TrialStats } from "@/game/sahinh/session";
import { FAULTS, type Fault, type FaultDef } from "@/game/sahinh/faults";
import { TiltReader, tiltAngle } from "@/game/sahinh/touch";
import { fxActivityStart, setSoundOn } from "@/fx/store";
import { SaAudio } from "@/game/sahinh/audio";
import { hasWebGL } from "@/lib/webgl";
import { type SaSaveState, logTrial, saveSaResult } from "@/lib/saHinhApi";
import { useAuth } from "@/lib/auth";
import { serverNow } from "@/contest/clock";
import { SA_DISCLAIMER } from "./saHinhText";
import { PrepSteps } from "./PrepSteps";
import { StartCheck } from "@/game/sahinh/procedure";
import { speak, stopSpeaking } from "@/game/sahinh/voice";
import { EXAM_FEED_MS, type ExamSnapshot, type ExamStatus, openExamChannel } from "@/game/sahinh/examFeed";
import { useTx, type Tx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

type Phase = "setup" | "ride" | "paused" | "summary";
/** Trong màn lái: trailer mở đầu → chuẩn bị (mũ, quai, gương – đè lên cảnh 3D) → lên xe chạy */
type Stage = "intro" | "prep" | "riding";
/** Góc nhìn: người lái (mặc định) · sau lưng · từ trên cao (2D) */
type View = Exclude<CamMode, "intro"> | "2d";
const VIEW_NEXT: Record<View, View> = { pov: "sau", sau: "giamkhao", giamkhao: "2d", "2d": "pov" };
const VIEW_LABEL: Record<View, string> = { pov: "Góc nhìn thứ nhất", sau: "Sau lưng xe", giamkhao: "Phòng giám khảo", "2d": "Nhìn toàn sân" };

// Bài tập làm quen: qua bài trước mở bài sau (lưu trên máy – không phải dữ liệu cá nhân)
const DRILL_KEY = "sahinh-drills-done-v1";
const loadDone = (): DrillId[] => {
  try {
    return JSON.parse(localStorage.getItem(DRILL_KEY) ?? "[]") as DrillId[];
  } catch {
    return [];
  }
};
const saveDone = (d: DrillId[]) => {
  try {
    localStorage.setItem(DRILL_KEY, JSON.stringify(d));
  } catch {
    /* chế độ riêng tư: bỏ qua */
  }
};
const unlocked = (id: DrillId, done: DrillId[]) => {
  const i = DRILLS.findIndex((d) => d.id === id);
  return i <= 0 || done.includes(DRILLS[i - 1].id);
};

const DevPanel = lazy(() => import("./DevPanel"));
const DEVICE_PARAM: Record<string, DeviceKind> = { "dien-thoai": "touch", "ban-phim": "keyboard", "tay-cam": "gamepad" };
const DEVICE_NAME: Record<DeviceKind, string> = { touch: "Điện thoại / máy tính bảng", keyboard: "Bàn phím", gamepad: "Tay cầm game" };

const prefersReduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const screenAngle = () =>
  typeof screen !== "undefined" && screen.orientation ? screen.orientation.angle : ((window as unknown as { orientation?: number }).orientation ?? 0);
const vibrate = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* iOS không hỗ trợ rung */
  }
};

const failText = (r: FailReason) => (r === "DUOI_80_DIEM" ? "dưới 80 điểm" : FAULTS[r].title);
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
/** Dòng căn cứ của lỗi (như faultBasis) theo thứ tiếng đang chọn – tên văn bản giữ nguyên */
const basisText = (d: FaultDef, tx: Tx) =>
  d.basis.type !== "law"
    ? tx("Quy tắc của trò chơi")
    : tx("{van_ban}, {dieu}, mục {muc}", { van_ban: d.basis.document ?? "", dieu: tx(d.basis.article ?? ""), muc: d.clause }) +
      (d.basis.checked_date ? "" : " " + tx("(chưa đối chiếu nguyên văn)"));

interface Summary {
  stats: TrialStats;
  faults: Fault[];
  fps: number | null;
  finishedSec: number | null;
  saved: boolean | null;
  /** Lưu vào tài khoản (null: đang lưu) */
  account: SaSaveState | null;
}

/** PHÒNG THI THỬ (migration 030): bài, mức, số báo danh, xe, giờ xuất phát do phòng giao; một lượt rồi nộp kết quả. */
export interface SaRoomRun {
  device?: DeviceKind;
  drill: DrillId;
  assist: AssistLevel;
  sbd: number;
  xe: number;
  /** Giờ hiệu lệnh xuất phát (giờ máy chủ, ms) */
  startAtMs: number;
  /** Nộp kết quả; trả về trạng thái lưu tài khoản */
  onFinish: (stats: TrialStats, faults: Fault[]) => Promise<SaSaveState>;
  onExit: () => void;
}

export default function SaHinhLab({ room }: { room?: SaRoomRun } = {}) {
  const [params] = useSearchParams();
  const tx = useTx("saHinh");
  const txRef = useRef(tx);
  txRef.current = tx;
  const device: DeviceKind = room?.device ?? DEVICE_PARAM[params.get("tb") ?? ""] ?? (matchMedia("(pointer: coarse)").matches ? "touch" : "keyboard");
  const roomRef = useRef(room);
  roomRef.current = room;
  const [done, setDone] = useState<DrillId[]>(loadDone);
  const [drill, setDrill] = useState<DrillId>(
    () => room?.drill ?? DRILLS.find((d) => !loadDone().includes(d.id) && unlocked(d.id, loadDone()))?.id ?? "ca-bai",
  );
  const [assist, setAssist] = useState<AssistLevel>(room?.assist ?? "luyen");
  const course = useMemo(() => buildCourse(drill), [drill]);
  const dev = params.get("dev") === "1";
  const [phase, setPhase] = useState<Phase>("setup");
  const [view, setView] = useState<View>(() => (hasWebGL() ? "pov" : "2d"));
  // chất lượng hình: lần đầu tự đoán theo máy (ít nhân CPU / ít RAM → Thấp), người chơi đổi được, nhớ cho lần sau
  const [tier, setTier] = useState<QualityTier>(loadSaQuality);
  const q = SA_QUALITY[tier];
  const [showPip, setShowPip] = useState(() => SA_QUALITY[loadSaQuality()].pip);
  /** Máy đã nổ (để hiện hướng dẫn nổ máy trước hiệu lệnh) */
  const [engineOn, setEngineOn] = useState(false);
  const [winSize, setWinSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const is3d = view !== "2d";
  const camMode = useRef<CamMode>("pov");
  const [stage, setStage] = useState<Stage>("riding");
  const stageRef = useRef<Stage>("riding");
  stageRef.current = stage;
  const introRef = useRef<IntroState>({ t: 0, playing: false, done: true });
  /** Trang bị thí sinh: hoạt ảnh đội mũ / cài quai / chỉnh gương ở góc nhìn thứ ba */
  const kitRef = useRef<RiderKit>({ helmet: true, strap: true, mirrorL: true, mirrorR: true });
  // trailer + màn chuẩn bị: máy quay bay theo trailer rồi dừng ở cảnh thí sinh trước chốt giám khảo
  if (view !== "2d") camMode.current = stage === "riding" ? view : "intro";
  /** Bộ gõ tiếng Việt nuốt phím (X, Z, W, S…) – báo trên màn lái */
  const imeHit = useRef(false);
  const [pauseReason, setPauseReason] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [portrait, setPortrait] = useState(false);
  /** Đã bấm "Xoay ngang giúp tôi" nhưng trình duyệt không cho (iPhone, một số trình duyệt trong ứng dụng) */
  const [rotateFail, setRotateFail] = useState(false);
  const [useTilt, setUseTilt] = useState(false);
  const [tiltError, setTiltError] = useState<string | null>(null);
  const [imeWarn, setImeWarn] = useState(false);
  const [padReady, setPadReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [lowPerf, setLowPerf] = useState(false);
  /** Cảnh đã vẽ xong (3D: sau vài khung hình đầu; 2D: ngay) – rồi mới đếm ngược hiệu lệnh xuất phát */
  const [sceneReady, setSceneReady] = useState(false);
  /** Đếm ngược: 3, 2, 1, 0 = tx("XUẤT PHÁT!"), null = chưa / đã xong */
  const [count, setCount] = useState<number | null>(null);
  /** Đã bấm X tắt thông báo "Xe đang tắt máy" (vẫn phải nổ máy mới chạy được) */
  const [hintClosed, setHintClosed] = useState(false);
  const goRef = useRef(false);
  /** Quy trình thi: bước trước khi lên xe; "Bỏ qua chuẩn bị" (Làm quen / Luyện tập) thì dùng đếm ngược như cũ */
  const [prepSkipped, setPrepSkipped] = useState(false);
  const [sbd, setSbd] = useState({ so: "01", xe: 1 });
  const startCheck = useRef(new StartCheck(true));
  /** Danh sách việc lúc chờ hiệu lệnh (Làm quen / Luyện tập) – chữ, đổi khi có thao tác */
  const [checklist, setChecklist] = useState<string | null>(null);

  const canvas2d = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hud = useRef<Record<string, HTMLElement | null>>({});
  const session = useRef<SaSession | null>(null);
  const trialId = useRef("");
  const hold = useRef(new HoldAdapter());
  const tilt = useRef(new TiltReader());
  const pad = useRef(new GamepadAdapter());
  const onPadMap = useCallback((m: PadMap | null) => {
    pad.current.map = m;
  }, []);
  const audio = useRef(new SaAudio());
  const fps = useRef({ frames: 0, time: 0 });
  const toastTimer = useRef<number | undefined>(undefined);
  const phaseRef = useRef<Phase>("setup");
  phaseRef.current = phase;
  const prepSkippedRef = useRef(false);
  prepSkippedRef.current = prepSkipped;
  const sceneReadyRef = useRef(false);
  sceneReadyRef.current = sceneReady;
  const strictRef = useRef(false);
  strictRef.current = assist === "thi";
  const reduced = useMemo(prefersReduced, []);
  const { user } = useAuth();
  const signedIn = useRef(false);
  signedIn.current = user !== null;
  const stageNow = useRef(stage);
  stageNow.current = stage;
  const sbdRef = useRef(sbd);
  sbdRef.current = sbd;

  // ---- MÀN HÌNH GIÁM KHẢO: gửi trạng thái lượt thi sang cửa sổ giám khảo (máy chiếu) 5 lần / giây ----
  useEffect(() => {
    const ch = openExamChannel();
    if (!ch) return;
    const snap = (): ExamSnapshot => {
      const s = session.current;
      const gearNow = !s || ASSIST[assist].autoThrottle ? GEAR_AUTO : device === "gamepad" ? pad.current.gear : hold.current.gear;
      let status: ExamStatus = "cho";
      if (s && phaseRef.current !== "setup") {
        if (s.stats.failed) status = "khong-dat";
        else if (s.finishedAt !== null) status = s.stats.score >= 80 ? "dat" : "khong-dat";
        else status = stageNow.current === "riding" ? "dang-thi" : "chuan-bi";
      }
      return {
        run: trialId.current,
        sbd: sbdRef.current.so,
        xe: sbdRef.current.xe,
        drill: course.drill,
        assist,
        status,
        failText: s?.stats.failReason ? failText(s.stats.failReason) : null,
        section: s ? (course.sections.find((x) => x.id === s.section)?.name ?? null) : null,
        score: s?.stats.score ?? 100,
        t: s ? (s.finishedAt ?? s.t) : 0,
        speedKmh: s ? Math.round(s.bike.v * 3.6) : 0,
        gear: gearNow === GEAR_AUTO ? "" : gearNow === 0 ? "N" : String(gearNow),
        engineOn: s?.engineOn ?? false,
        signal: s ? (goRef.current ? s.signal : s.previewSignal) : "off",
        x: s?.bike.x ?? course.start.x,
        y: s?.bike.y ?? course.start.y,
        heading: s?.bike.heading ?? course.start.heading,
        faults: s ? [...s.faults] : [],
      };
    };
    const send = () => ch.postMessage({ kind: "snap", snap: snap() });
    ch.onmessage = (e) => {
      if (e.data?.kind === "hello") send();
    };
    const id = window.setInterval(send, EXAM_FEED_MS);
    return () => {
      window.clearInterval(id);
      ch.close();
    };
  }, [assist, course, device]);
  const openExaminer = () => window.open("/sa-hinh-a1/giam-khao", "tdm-giamkhao", "popup,width=1280,height=720");

  // ---- điện thoại phải cầm ngang ----
  useEffect(() => {
    if (device !== "touch") return;
    const mq = matchMedia("(orientation: portrait)");
    const on = () => setPortrait(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [device]);

  // ---- nghiêng máy (tuỳ chọn) ----
  useEffect(() => {
    if (!useTilt) {
      hold.current.tiltSteer = null;
      return;
    }
    const on = (e: DeviceOrientationEvent) => {
      if (e.beta !== null && e.gamma !== null) tilt.current.set(tiltAngle(e.beta, e.gamma, screenAngle()));
    };
    window.addEventListener("deviceorientation", on);
    return () => window.removeEventListener("deviceorientation", on);
  }, [useTilt]);

  async function toggleTilt(on: boolean) {
    setTiltError(null);
    if (!on) return setUseTilt(false);
    try {
      const req = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
      if (req && (await req()) !== "granted") {
        setTiltError("Chưa được phép đọc cảm biến nghiêng (Cài đặt → Safari → Chuyển động & hướng).");
        return;
      }
    } catch {
      setTiltError("Trình duyệt không cho đọc cảm biến nghiêng.");
      return;
    }
    setUseTilt(true);
  }

  // ---- tự tạm dừng: ẩn tab, máy rung / di chuyển mạnh ----
  const pause = useCallback((reason: string) => {
    if (phaseRef.current !== "ride") return;
    hold.current.releaseAll();
    audio.current.pause();
    setPauseReason(reason);
    setPhase("paused");
  }, []);

  // ---- bàn phím ----
  useEffect(() => {
    if (device !== "keyboard") return;
    const down = (e: KeyboardEvent) => {
      if (looksLikeImeKey(e)) {
        setImeWarn(true);
        imeHit.current = true;
      }
      if (e.code === "Escape" || e.code === "KeyP") {
        if (phaseRef.current === "ride") pause("Đã tạm dừng.");
        return;
      }
      const a = actionOfCode(e.code);
      if (!a) return;
      e.preventDefault();
      hold.current.press(a, e.code, e.repeat);
    };
    const up = (e: KeyboardEvent) => {
      if (GAME_CODES.has(e.code)) e.preventDefault();
      hold.current.release(e.code);
    };
    const blur = () => hold.current.releaseAll();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [device, pause]);

  useEffect(() => {
    if (device !== "gamepad") return;
    const id = window.setInterval(() => setPadReady(firstGamepad() !== null), 300);
    return () => window.clearInterval(id);
  }, [device]);

  useEffect(() => {
    const vis = () => document.hidden && pause("Đã tạm dừng vì chuyển sang ứng dụng / tab khác.");
    document.addEventListener("visibilitychange", vis);
    let shake = 0;
    let last = 0;
    const motion = (e: DeviceMotionEvent) => {
      const a = e.acceleration;
      if (!a || a.x === null || a.y === null || a.z === null) return;
      const now = performance.now();
      const dt = last ? Math.min(0.2, (now - last) / 1000) : 0;
      last = now;
      shake = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z) > CONTROL.shakeAccel ? shake + dt : Math.max(0, shake - dt);
      if (shake > CONTROL.shakeSec) {
        shake = 0;
        pause("Đã tạm dừng vì máy đang rung / di chuyển mạnh. Hãy ngồi yên một chỗ – không chơi khi đang đi trên xe.");
      }
    };
    if (device === "touch") window.addEventListener("devicemotion", motion);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("devicemotion", motion);
    };
  }, [device, pause]);

  // ---- bắt đầu / kết thúc ----
  async function startRun() {
    // nút loa chung của web (GĐ2 bản sắc giao thông): bắt đầu thi → tự bật tiếng, trừ khi học sinh đã tự tắt
    const on = fxActivityStart();
    audio.current.muted = !on;
    setMuted(!on);
    audio.current.start();
    if (useTilt && !tilt.current.calibrate()) {
      setTiltError("Chưa đọc được cảm biến nghiêng – tắt “Lái bằng nghiêng máy” hoặc thử lại.");
      return;
    }
    audio.current.pause(); // lượt mới: máy chưa nổ – không có tiếng động cơ
    // xe thi số 1–4 (nhà chờ có 4 xe – xe số đó ra vạch xuất phát)
    setSbd(
      room
        ? { so: String(room.sbd).padStart(2, "0"), xe: room.xe }
        : { so: String(1 + Math.floor(Math.random() * 99)).padStart(2, "0"), xe: 1 + Math.floor(Math.random() * 4) },
    );
    stopSpeaking();
    setShowPip(q.pip);
    setPrepSkipped(false);
    startCheck.current = new StartCheck(true);
    setChecklist(null);
    // trailer mở đầu (bay từ trên cao, mô hình tải dần) – bỏ khi xem 2D hoặc máy đặt giảm chuyển động
    const playIntro = is3d && !reduced && !room; // phòng thi: vào thẳng bước chuẩn bị (giờ xuất phát đã định)
    introRef.current = { t: 0, playing: false, done: !playIntro };
    kitRef.current = { helmet: false, strap: false, mirrorL: false, mirrorR: false };
    setStage(playIntro ? "intro" : "prep");
    hold.current = new HoldAdapter();
    session.current = new SaSession(course, device, { assist, params: PHYSICS });
    goRef.current = false;
    setCount(null);
    setEngineOn(false);
    setHintClosed(false);
    pad.current.engine = false;
    setSceneReady(!is3d);
    trialId.current = crypto.randomUUID();
    fps.current = { frames: 0, time: 0 };
    setSummary(null);
    setPauseReason(null);
    setPhase("ride");
    try {
      void (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<unknown> } }).wakeLock?.request("screen").catch(() => undefined);
    } catch {
      /* không bắt buộc */
    }
  }

  /** Lên xe (sau các bước chuẩn bị, hoặc bỏ qua chuẩn bị) */
  function rideOn(skip: boolean, mirrors = true) {
    stopSpeaking();
    setPrepSkipped(skip);
    startCheck.current = new StartCheck(mirrors);
    // lên xe thì chắc chắn đã đội mũ, cài quai (bước bắt buộc); gương giữ như đã chỉnh (bỏ qua chuẩn bị: coi như chỉnh)
    kitRef.current = { helmet: true, strap: true, mirrorL: skip || kitRef.current.mirrorL, mirrorR: skip || kitRef.current.mirrorR };
    hold.current = new HoldAdapter(); // phím / nút lỡ bấm trong lúc chuẩn bị không tính
    setStage("riding");
  }

  function resume() {
    if (useTilt) tilt.current.calibrate();
    audio.current.start();
    setPauseReason(null);
    setPhase("ride");
  }

  const finish = useCallback(async () => {
    const s = session.current;
    audio.current.pause();
    setPhase("summary");
    if (!s) return;
    const f = fps.current.time > 0 ? fps.current.frames / fps.current.time : null;
    const rm = roomRef.current;
    setSummary({
      stats: { ...s.stats },
      faults: [...s.faults],
      fps: f,
      finishedSec: s.finishedAt,
      saved: null,
      account: signedIn.current || rm ? null : "guest",
    });
    // phòng thi: nộp kết quả cho phòng (máy chủ lưu thêm vào tài khoản nếu được); ngoài phòng: đã đăng nhập thì lưu lượt
    if (rm) void rm.onFinish(s.stats, s.faults).then((account) => setSummary((x) => (x ? { ...x, account } : x)));
    else if (signedIn.current && s.stats.durationSec >= 5)
      void saveSaResult(trialId.current, s.stats, s.faults).then((account) => setSummary((x) => (x ? { ...x, account } : x)));
    else if (signedIn.current) setSummary((x) => (x ? { ...x, account: "error" } : x));
    if (rm) return;
    if (s.stats.completed && !done.includes(s.course.drill)) {
      const next = [...done, s.course.drill];
      setDone(next);
      saveDone(next);
    }
    const saved =
      s.stats.durationSec >= 5
        ? await logTrial(trialId.current, "run", {
            ...s.stats,
            fpsAvg: f,
            screen: `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`,
            tiltUsed: useTilt,
            tiltInverted: tilt.current.inverted,
          })
        : false;
    setSummary((x) => (x ? { ...x, saved } : x));
  }, [useTilt, done]);

  useEffect(() => () => audio.current.close(), []);

  // ---- HIỆU LỆNH XUẤT PHÁT: cảnh sẵn sàng → đếm 3, 2, 1 → tx("XUẤT PHÁT!") (trước đó xe chưa chạy, đồng hồ chưa tính) ----
  useEffect(() => {
    if (phase !== "ride" || stage !== "riding" || !prepSkipped || !sceneReady || !engineOn || goRef.current) return;
    const timers: number[] = [];
    [3, 2, 1, 0].forEach((n, i) =>
      timers.push(
        window.setTimeout(
          () => {
            setCount(n);
            audio.current.countdown(n === 0);
            if (n === 0) {
              hold.current.releaseAll(); // phím giữ từ trước hiệu lệnh không tính
              if (session.current) {
                session.current.previewLook = null;
                session.current.previewSignal = "off";
              }
              goRef.current = true;
              timers.push(window.setTimeout(() => setCount(null), 900));
            }
          },
          300 + i * 1000,
        ),
      ),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, stage, prepSkipped, sceneReady, engineOn]);

  useEffect(() => {
    const on = () => setWinSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  // ---- vòng lặp: bước mô phỏng cố định + HUD + vẽ 2D (toàn sân / bản đồ nhỏ); cảnh 3D tự đọc session ----
  useEffect(() => {
    if (phase !== "ride") return;
    const s = session.current;
    if (!s) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let bumpBuzz = 0;
    let lastBlink = false;
    let finishTimer: number | undefined;
    let nHint = false;
    let introKey = "";
    let shiftSeen = hold.current.shiftBlocked;
    let imeNext = 0;
    let checkText = "";
    let engineState = s.engineOn;
    let finishedAtMs: number | null = null;
    let nextBeep = 0;
    const aids = ASSIST[assist];

    const sample = (): ControlCommand => {
      if (device === "gamepad") return pad.current.sample(firstGamepad());
      if (useTilt) hold.current.tiltSteer = tilt.current.steer();
      return hold.current.sample(STEP_DT, s.bike.v);
    };
    const T: Tx = (x, v) => txRef.current(x, v);
    const toast = (text: string, tone: "warn" | "danger" | "ok" = "warn", ms = 1600) => {
      const el = hud.current.toast;
      if (!el) return;
      el.textContent = text;
      el.dataset.tone = tone;
      el.hidden = false;
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => (el.hidden = true), ms);
    };
    const flash = () => {
      const el = hud.current.flash;
      if (!el) return;
      el.style.opacity = "1";
      window.setTimeout(() => (el.style.opacity = "0"), 160);
    };

    // phòng thi: đếm ngược tới giờ xuất phát của mình
    const roomWait = (engine: boolean) => {
      const rm = roomRef.current;
      if (!rm) return engine ? " · " + T("chờ hiệu lệnh") : "";
      const left = Math.ceil((rm.startAtMs - serverNow()) / 1000);
      return left > 0 ? " · " + T("còn {n} giây tới lượt bạn", { n: left }) : " · " + T("chờ hiệu lệnh");
    };
    const frame = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      fps.current.frames += 1;
      fps.current.time += dt;
      if (stageRef.current !== "riding") {
        // trailer / chuẩn bị: chưa đọc phím, chưa chạy mô phỏng
        const it = introRef.current;
        const wasPlaying = it.playing;
        it.playing = stageRef.current === "intro" && sceneReadyRef.current;
        if (it.playing && !wasPlaying && it.t === 0) speak("Chào mừng đến Trung tâm sát hạch mô phỏng Giao Thông Học Đường", audio.current.muted);
        if (stageRef.current === "intro") {
          const ti = titleAt(it.t);
          const key = ti ? ti.title : "";
          if (key !== introKey) {
            introKey = key;
            if (hud.current.introTitle) hud.current.introTitle.textContent = ti ? T(ti.title) : "";
            if (hud.current.introSub) hud.current.introSub.textContent = ti?.sub ? T(ti.sub) : "";
            if (hud.current.introBox) hud.current.introBox.style.opacity = ti ? "1" : "0";
          }
          if (it.done) setStage("prep");
        }
        raf = requestAnimationFrame(frame);
        return;
      }
      // sang số khi chưa nổ máy / bộ gõ tiếng Việt nuốt phím: báo cho người chơi
      if (hold.current.shiftBlocked !== shiftSeen) {
        shiftSeen = hold.current.shiftBlocked;
        toast(device === "touch" ? T("Nổ máy trước (nút NỔ MÁY) rồi mới vào số") : T("Nổ máy trước (phím N) rồi mới vào số"), "warn", 2500);
      }
      if (imeHit.current && now > imeNext) {
        imeHit.current = false;
        imeNext = now + 10000;
        toast(T("Đang bật bộ gõ tiếng Việt (Unikey / EVKey) – tắt đi (Ctrl + Shift) để các phím X, Z, W, S… hoạt động"), "danger", 5000);
      }
      // chưa có hiệu lệnh xuất phát: chưa chạy mô phỏng (chỉ đọc phím để nổ máy, ngoái đầu quan sát)
      let n = 0;
      if (goRef.current) {
        acc += dt;
        while (acc >= STEP_DT && n < 8) {
          s.step(sample());
          acc -= STEP_DT;
          n += 1;
        }
        if (n === 8) acc = 0;
        s.renderAlpha = acc / STEP_DT; // vẽ nội suy giữa hai bước → hết giật
      } else {
        const c = sample();
        s.renderAlpha = 1;
        // chờ hiệu lệnh: ngoái đầu / xi nhan vẫn hiện trên màn (mô phỏng chưa chạy)
        s.previewLook = c.look;
        s.previewSignal = c.signal;
        if (!prepSkippedRef.current && sceneReadyRef.current) {
          // QUY TRÌNH: đứng chờ ở vạch xuất phát – ghi ngoái đầu, xi nhan; tới lúc thì loa "Bắt đầu" + chuông = hiệu lệnh
          const chk = startCheck.current;
          chk.observe(c, dt);
          {
            const tick = (ok: boolean) => (ok ? "✓" : "○");
            const text = `${tick(chk.engineOn)} ${T("Nổ máy")} · ${tick(chk.lookedLeft)} ${T("Ngoái trái")} · ${tick(chk.lookedRight)} ${T("Ngoái phải")} · ${tick(chk.signal === "left")} ${T(tx("Xi nhan trái"))}${roomWait(chk.engineOn)}`;
            if (text !== checkText) {
              checkText = text;
              setChecklist(text);
            }
          }
          if (roomRef.current ? serverNow() >= roomRef.current.startAtMs : chk.signalDue(strictRef.current)) {
            s.preStart = chk.result();
            s.previewLook = null;
            audio.current.bell();
            speak("Bắt đầu", audio.current.muted);
            setChecklist(null);
            setCount(0);
            window.setTimeout(() => setCount(null), 1200);
            goRef.current = true;
          }
        }
        if (c.engine !== s.engineOn) {
          s.engineOn = c.engine;
          if (c.engine) audio.current.crank();
        }
      }
      if (s.engineOn !== engineState) {
        engineState = s.engineOn;
        setEngineOn(s.engineOn);
      }

      for (const e of s.drain()) {
        if (e.kind === "lineTouch") {
          audio.current.beep();
          vibrate(60);
          flash();
          if (!e.points) toast(T("Bánh xe chạm vạch!"));
        } else if (e.kind === "stall") {
          // chết máy: khoá nổ về tắt – bấm NỔ MÁY để nổ lại (nên xuống số 1–2)
          hold.current.engine = false;
          pad.current.engine = false;
          audio.current.thud();
          vibrate([60, 40, 60]);
        } else if (e.kind === "fault") {
          // lỗi trừ điểm: tiếng "tít" của máy chấm + điểm giảm; lỗi đình chỉ: sự kiện "fail" báo sau
          const d = FAULTS[e.fault.code];
          if (!e.fault.code.startsWith("DE_VACH")) audio.current.beep();
          if (e.fault.code === "CHET_MAY")
            toast(
              T("Chết máy! −{p} điểm · xe về số N: bấm {k} rồi vào số 1", {
                p: d.points ?? 0,
                k: device === "touch" ? T(tx("NỔ MÁY")) : device === "gamepad" ? "Start" : "N",
              }),
              "danger",
              3500,
            );
          else if (d.points !== null) toast(T("{x} −{p} điểm", { x: T(d.title), p: d.points }));
        } else if (e.kind === "footDown") {
          audio.current.thud();
          vibrate(120);
        } else if (e.kind === "fall") {
          audio.current.thud();
          vibrate([80, 60, 160]);
          toast(T("Đổ xe! Dựng lại sau 2 giây…"), "danger");
        } else if (e.kind === "section" && hud.current.section) {
          hud.current.section.textContent = e.id ? T("Bài {n} · {ten}", { n: e.id, ten: T(e.name ?? "") }) : "";
        } else if (e.kind === "finish") {
          // vào ô đích là xong (người dùng góp ý 21/10: không bắt dừng / tắt máy) – hiện phiếu kết quả sau một nhịp
          toast(T("Về đích! {n} giây", { n: Math.round(e.sec) }), "ok", 3000);
          speak(`Kết thúc bài thi. ${s.stats.score >= 80 ? "Đạt" : "Không đạt"}.`, audio.current.muted);
          finishedAtMs = now;
          if (finishTimer === undefined) finishTimer = window.setTimeout(() => void finish(), 1500);
        } else if (e.kind === "fail") {
          toast(T("TRƯỢT – {x}", { x: T(failText(e.reason)) }), "danger", 3000);
          speak("Kết thúc bài thi. Không đạt.", audio.current.muted);
          if (finishTimer === undefined) finishTimer = window.setTimeout(() => void finish(), 1800);
        } else if (e.kind === "engine") {
          if (e.on) audio.current.crank();
          else if (s.finishedAt !== null && finishTimer === undefined) finishTimer = window.setTimeout(() => void finish(), 900);
        }
      }

      const wrap = wrapRef.current;
      if (s.bike.onBumps && s.bike.v > 0.3) {
        bumpBuzz -= dt;
        if (bumpBuzz <= 0) {
          vibrate(25);
          bumpBuzz = 0.15;
        }
        if (wrap && !reduced) wrap.style.transform = `translate(${Math.sin(now / 23) * 2}px, ${Math.cos(now / 31) * 2}px)`;
      } else if (wrap) wrap.style.transform = "";

      const blink = s.signal !== "off" && s.t % 0.66 < 0.33;
      if (blink && !lastBlink) audio.current.tick();
      lastBlink = blink;
      audio.current.horn(s.horn);
      audio.current.setEngine(s.last?.throttle ?? 0, s.bike.v, s.engineOn);
      if (finishedAtMs !== null && now - finishedAtMs > 5000 && finishTimer === undefined) finishTimer = window.setTimeout(() => void finish(), 0);

      // 2D: toàn sân hoặc bản đồ nhỏ
      const cv = canvas2d.current;
      const ctx = cv?.getContext("2d");
      if (cv && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = cv.clientWidth;
        const h = cv.clientHeight;
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
        }
        if (view === "2d") drawOverview(ctx, w, h, dpr, s, ASSIST[assist].ideal);
      }

      const H = hud.current;
      if (H.speed) H.speed.textContent = `${Math.round(s.bike.v * 3.6)}`;
      if (H.time) {
        const t = s.finishedAt ?? s.t;
        H.time.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
      }
      if (H.balance) {
        H.balance.style.width = `${Math.min(100, s.bike.risk * 100)}%`;
        H.balance.style.background = s.bike.risk > 0.55 ? "#E5383B" : s.bike.risk > 0.3 ? "#FFB000" : "#2BA84A";
      }
      if (H.sigL) H.sigL.style.opacity = s.signal === "left" && blink ? "1" : "0.25";
      if (H.sigR) H.sigR.style.opacity = s.signal === "right" && blink ? "1" : "0.25";
      // điện thoại: nút xi nhan sáng vàng nhấp nháy khi đang bật (trước hiệu lệnh: theo lệnh hiện tại)
      const sigNow = goRef.current ? s.signal : s.previewSignal;
      const sigOn = performance.now() % 660 < 330;
      if (H.padSigL) H.padSigL.style.background = sigNow === "left" && sigOn ? "#FFB000" : "";
      if (H.padSigR) H.padSigR.style.background = sigNow === "right" && sigOn ? "#FFB000" : "";
      // sau hiệu lệnh: nhắc tắt xi nhan trái trước khi ra khỏi ô xuất phát
      if (goRef.current && !prepSkippedRef.current) {
        const off = T(device === "touch" ? "bấm ◀ lần nữa" : device === "gamepad" ? "bấm mũi tên xuống" : "bấm Q lần nữa");
        const text = s.signal === "left" && s.section === null && s.stats.distanceM < 15 ? T("Tắt xi nhan trái ({k}) rồi xuất phát", { k: off }) : "";
        if (text !== checkText) {
          checkText = text;
          setChecklist(text || null);
        }
      }
      if (H.horn) H.horn.style.opacity = s.horn ? "1" : "0.25";
      if (H.look) H.look.textContent = s.looking ? (s.looking === "left" ? T("◀ Đang ngoái trái") : T("Đang ngoái phải ▶")) : "";
      if (H.gear)
        H.gear.textContent = aids.autoThrottle ? T("Ga tự động") : device === "gamepad" ? "" : T("Ga {n}%", { n: Math.round(hold.current.throttle * 100) });
      const gearNow = aids.autoThrottle ? GEAR_AUTO : device === "gamepad" ? pad.current.gear : hold.current.gear;
      if (H.gearBox) H.gearBox.style.display = gearNow === GEAR_AUTO ? "none" : "";
      if (H.gearBig) H.gearBig.textContent = gearNow === 0 ? "N" : String(gearNow);
      // đã nổ máy mà đang ở số N, rồ ga xe không đi: nhắc vào số 1 (một lần)
      if (!nHint && gearNow === 0 && s.engineOn && (s.last?.throttle ?? 0) > 0.3) {
        nHint = true;
        toast(T("Đang ở số N – bấm {k} để vào số 1", { k: device === "touch" ? T(tx("SỐ +")) : device === "gamepad" ? "Y" : "X" }), "warn", 3000);
      }
      if (H.gear) H.gear.textContent = `${H.gear.textContent ? `${H.gear.textContent} · ` : ""}${T("Điểm {n}/100", { n: s.stats.score })}`;
      // BÁO GẦN VẠCH: hai thanh khoảng cách trái / phải + bíp nhanh dần + rung nhẹ (Android)
      if (aids.nearLine && goRef.current) {
        const c = lineClearance(s.course, [frontWheel(s.bike, s.params), s.bike], s.bike.heading);
        s.clearance = c; // cảnh 3D dùng lại – không tính hai lần
        for (const [key, gap] of [
          ["gapL", c.left],
          ["gapR", c.right],
        ] as const) {
          const el = H[key];
          if (!el) continue;
          const show = gap < AIDS.nearLineShow;
          el.style.visibility = show ? "visible" : "hidden";
          if (show) {
            const bar = el.firstElementChild as HTMLElement | null;
            const label = el.lastElementChild as HTMLElement | null;
            if (bar) {
              bar.style.width = `${Math.max(4, (1 - gap / AIDS.nearLineShow) * 100)}%`;
              bar.style.background = gap < AIDS.nearLineWarn ? "#E5383B" : "#FFB000";
            }
            if (label) label.textContent = key === "gapL" ? `◀ ${Math.round(gap * 100)} cm` : `${Math.round(gap * 100)} cm ▶`;
          }
        }
        const min = Math.min(c.left, c.right);
        if (min < AIDS.nearLineWarn && s.bike.v > 0.2 && now >= nextBeep) {
          audio.current.tick();
          if (min < 0.12) vibrate(15);
          nextBeep = now + 70 + (min / AIDS.nearLineWarn) * 500;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      // vòng lặp dừng (về đích, trượt, tạm dừng, rời trang): tắt hẳn tiếng máy + còi – khung hình cuối có thể vừa bật lại
      audio.current.pause();
      window.clearTimeout(finishTimer);
      if (wrapRef.current) wrapRef.current.style.transform = "";
    };
  }, [phase, device, view, useTilt, reduced, finish, assist]);

  // =========================================================================
  // phòng thi: không có màn chọn bài – vào thẳng (đã bấm "Vào sân" ở trang phòng nên âm thanh được phép)
  useEffect(() => {
    if (room && phase === "setup") void startRun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (device === "touch" && portrait && phase !== "summary") {
    return (
      <Shell>
        <Smartphone className="size-16 rotate-90" aria-hidden />
        <h1 className="text-2xl">{tx("Xoay ngang điện thoại")}</h1>
        <p className="max-w-sm">{tx("Chơi như game đua xe: tay trái bấm ◀ ▶ để lái, tay phải bấm GA / PHANH.")}</p>
        {/* Máy đang khoá xoay dọc thì không tự xoay được – nút này mở toàn màn hình rồi khoá ngang (Android) */}
        <Button
          onClick={async () => {
            const ok = await lockLandscape();
            setRotateFail(!ok);
          }}
        >
          <Smartphone className="size-5 rotate-90" aria-hidden /> {tx("Xoay ngang giúp tôi")}
        </Button>
        {rotateFail ? (
          <div className="max-w-sm rounded-2xl bg-white p-3 text-left text-sm">
            <p className="font-bold">{tx("Trình duyệt này không cho tự xoay. Bạn thử:")}</p>
            <ul className="mt-1 list-disc pl-5">
              <li>
                <Rich text={tx("<b>Android (Samsung…):</b> vuốt từ trên xuống, chạm ô <b>“Dọc”</b> (hình ổ khoá) để đổi thành <b>“Tự động xoay”</b>.")} />
              </li>
              <li>
                <Rich text={tx("<b>iPhone:</b> vuốt góc phải trên xuống, tắt <b>Khoá hướng dọc</b> (ổ khoá có mũi tên).")} />
              </li>
              <li>
                <Rich text={tx("Đang mở trong Zalo / Messenger: bấm ⋮ → <b>Mở bằng Chrome</b> (hoặc Safari).")} />
              </li>
            </ul>
          </div>
        ) : (
          <p className="max-w-sm text-sm text-muted">{tx("Hoặc bật “Tự động xoay” trên máy rồi xoay ngang điện thoại.")}</p>
        )}
      </Shell>
    );
  }

  if (phase === "setup" && room) return <Shell>{tx("Đang vào sân…")}</Shell>;
  if (phase === "setup") {
    return (
      <Shell>
        <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Sa hình A1 · Bản thử")}</p>
        <h1 className="text-2xl">{tx(DEVICE_NAME[device])}</h1>
        <section aria-label={tx("Mức hỗ trợ")} className="grid w-full max-w-2xl gap-2 sm:grid-cols-3">
          {(Object.keys(ASSIST) as AssistLevel[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={assist === k}
              onClick={() => setAssist(k)}
              className={`rounded-2xl border-2 p-3 text-left ${assist === k ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
            >
              <strong className="block">{tx(ASSIST[k].label)}</strong>
              <span className="text-sm text-muted">{tx(ASSIST[k].hint)}</span>
            </button>
          ))}
        </section>
        <section aria-label={tx("Chất lượng hình")} className="grid w-full max-w-2xl gap-1">
          <div className="grid gap-2 sm:grid-cols-3">
            {SA_TIERS.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tier === t}
                onClick={() => {
                  setTier(t);
                  saveSaQuality(t);
                }}
                className={`rounded-2xl border-2 p-3 text-left ${tier === t ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
              >
                <strong className="block">{tx("Hình: {x}", { x: tx(SA_QUALITY[t].label) })}</strong>
                <span className="text-sm text-muted">{tx(SA_QUALITY[t].hint)}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">{tx("Máy này nên chọn: {x}. Thấy giật thì chọn thấp hơn.", { x: tx(SA_QUALITY[guessSaQuality()].label) })}</p>
        </section>
        <section aria-label={tx("Bài tập")} className="grid w-full max-w-2xl gap-2 sm:grid-cols-2">
          {DRILLS.map((d, i) => {
            const open = unlocked(d.id, done);
            return (
              <button
                key={d.id}
                type="button"
                disabled={!open}
                aria-pressed={drill === d.id}
                onClick={() => setDrill(d.id)}
                className={`rounded-2xl border-2 p-3 text-left disabled:opacity-50 ${drill === d.id ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
              >
                <strong className="flex items-center gap-2">
                  {i + 1}. {tx(d.name)} {done.includes(d.id) && <span className="text-safe-ink">✓</span>}{" "}
                  {!open && <Lock className="size-4" aria-label={tx("Chưa mở")} />}
                </strong>
                <span className="text-sm text-muted">{open ? tx(d.hint) : tx("Qua bài trước để mở")}</span>
              </button>
            );
          })}
        </section>
        {device === "keyboard" && (
          <>
            <KeyGuide />
            {imeWarn && <ImeWarning />}
          </>
        )}
        {device === "touch" && (
          <div className="grid max-w-md gap-2 text-left">
            <TouchGuide />
            <label className="flex items-center gap-2 rounded-xl bg-white p-3 text-sm">
              <input type="checkbox" className="size-5 shrink-0" checked={useTilt} onChange={(e) => void toggleTilt(e.target.checked)} />{" "}
              {tx("Lái bằng nghiêng máy thay cho ◀ ▶ (cầm máy thẳng lúc bấm Bắt đầu)")}
            </label>
            {useTilt && (
              <label className="flex min-h-11 items-center gap-2 px-3 text-sm">
                <input type="checkbox" className="size-5 shrink-0" onChange={(e) => (tilt.current.inverted = e.target.checked)} /> {tx("Đảo chiều nghiêng")}
              </label>
            )}
            {tiltError && <p className="rounded-xl bg-danger-soft p-3 text-sm font-bold text-danger-ink">{tx(tiltError)}</p>}
          </div>
        )}
        {device === "gamepad" && (
          <>
            <PadSetup onMap={onPadMap} />
            {padReady && (
              <p className="max-w-md text-sm text-muted">
                {tx(
                  "Bố cục chuẩn: cần trái lái, cò phải ga, vai phải phanh trước, cò trái phanh sau, mũi tên ◀ ▶ xi nhan, ▼ tắt xi nhan, vai trái còi, nút ≡ nổ máy, Y / X tăng / giảm số, cần phải ngoái đầu.",
                )}
              </p>
            )}
          </>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="lg" onClick={() => void startRun()} disabled={device === "gamepad" && !padReady}>
            <Play className="size-5" aria-hidden /> {tx("Bắt đầu")}
          </Button>
          <Button size="lg" variant="secondary" onClick={openExaminer}>
            <MonitorPlay className="size-5" aria-hidden /> {tx("Màn hình giám khảo")}
          </Button>
          {device === "keyboard" && (
            <LinkButton to="/sa-hinh-a1/kiem-tra-ban-phim" variant="secondary" size="lg">
              {tx("Kiểm tra bàn phím")}
            </LinkButton>
          )}
        </div>
        <p className="max-w-md text-sm text-muted">
          {tx("Hình sân mô phỏng gần đúng")} · {tx(SA_DISCLAIMER)}
        </p>
        <Link to="/sa-hinh-a1" className="font-bold underline underline-offset-4">
          ← {tx("Đổi thiết bị")}
        </Link>
      </Shell>
    );
  }

  if (phase === "summary" && summary) {
    const i = DRILLS.findIndex((d) => d.id === summary.stats.drill);
    const next = summary.stats.completed && i >= 0 && i < DRILLS.length - 1 ? DRILLS[i + 1] : null;
    return (
      <SummaryView
        summary={summary}
        device={device}
        onAgain={() => setPhase("setup")}
        next={next && !room ? { name: next.name, go: () => (setDrill(next.id), setPhase("setup")) } : null}
        roomExit={room?.onExit}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 select-none overflow-hidden bg-[#9CC37E]"
      style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div ref={wrapRef} className="absolute inset-0">
        {is3d && (
          <SafeCanvas
            className="h-full w-full"
            label={tx("Sân sa hình 3D, camera sau lưng xe")}
            fov={60}
            fallback={<FallbackTo2D onSwitch={() => setView("2d")} />}
            onLowPerformance={() => setLowPerf(true)}
            maxDpr={q.dpr}
            allowShadows={q.shadows}
            frameloop={q.maxFps < 60 ? "demand" : "always"}
          >
            {q.maxFps < 60 && <FrameLimiter fps={q.maxFps} />}
            <SaScene3D
              session={session}
              course={course}
              reducedMotion={reduced}
              onReady={() => setSceneReady(true)}
              camMode={camMode}
              bib={sbd}
              lite={lowPerf || q.lite}
              quality={q}
              kit={kitRef}
              intro={introRef}
              aids={{ guide: assist !== "thi", predict: ASSIST[assist].predict, ideal: ASSIST[assist].ideal, nearLine: ASSIST[assist].nearLine }}
              showPip={showPip}
            />
          </SafeCanvas>
        )}
      </div>
      {/* 2D: toàn sân (chế độ "Nhìn toàn sân") */}
      {!is3d && <canvas ref={canvas2d} aria-label={tx("Toàn sân nhìn từ trên xuống")} className="absolute inset-0 h-full w-full" />}
      {/* viền + nhãn màn thu nhỏ góc nhìn thứ ba (cảnh 3D tự vẽ vào đúng ô này) */}
      {view === "pov" && showPip && stage === "riding" && (
        <div
          className="pointer-events-none absolute rounded-lg border-2 border-white/80 shadow-lg"
          style={{
            left: pipRect(winSize.w, winSize.h).x,
            top: pipRect(winSize.w, winSize.h).top,
            width: pipRect(winSize.w, winSize.h).w,
            height: pipRect(winSize.w, winSize.h).h,
          }}
        >
          <span className="absolute bottom-1 left-1 rounded bg-ink/70 px-1.5 text-[10px] font-bold text-white">{tx("Góc nhìn thứ ba")}</span>
        </div>
      )}
      <div ref={(el) => void (hud.current.flash = el)} className="pointer-events-none absolute inset-0 border-10 border-danger opacity-0 transition-opacity" />

      {stage === "riding" && (
        <>
          {/* HUD */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 text-white">
            <div className="flex items-stretch gap-2 rounded-xl bg-ink/75 px-3 py-1.5 tabular-nums">
              <div>
                <span ref={(el) => void (hud.current.speed = el)} className="text-2xl font-extrabold">
                  0
                </span>{" "}
                km/h · <span ref={(el) => void (hud.current.time = el)}>0:00</span>
                <div className="mt-1 h-2 w-28 overflow-hidden rounded-full bg-white/25" title={tx("Chòng chành")}>
                  <div ref={(el) => void (hud.current.balance = el)} className="h-full w-0 rounded-full" />
                </div>
                <span className="text-[11px] opacity-80">{tx("Chòng chành")}</span>
              </div>
              {/* xe số: số đang cài – to, dễ nhìn */}
              <div
                ref={(el) => void (hud.current.gearBox = el)}
                className="grid min-w-12 place-items-center rounded-lg bg-primary px-2 text-ink"
                aria-label={tx("Số đang cài")}
              >
                <span className="text-[10px] font-bold leading-none">{tx("SỐ")}</span>
                <span ref={(el) => void (hud.current.gearBig = el)} className="text-4xl font-extrabold leading-none">
                  1
                </span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span ref={(el) => void (hud.current.section = el)} className="rounded-lg bg-ink/75 px-3 py-1 text-sm font-extrabold empty:hidden" />
              <div className={`${device === "touch" ? "hidden" : "flex"} items-center gap-3 rounded-xl bg-ink/75 px-3 py-1 text-xl font-extrabold`}>
                <span ref={(el) => void (hud.current.sigL = el)} className="text-[#FFB000] opacity-25">
                  ◀
                </span>
                <span ref={(el) => void (hud.current.horn = el)} className="opacity-25" title={tx("Còi")}>
                  <Megaphone className="size-5" aria-label={tx("Còi")} />
                </span>
                <span ref={(el) => void (hud.current.sigR = el)} className="text-[#FFB000] opacity-25">
                  ▶
                </span>
              </div>
              <span ref={(el) => void (hud.current.look = el)} className="rounded-lg bg-ink/60 px-2 text-sm font-bold empty:hidden" />
              <span ref={(el) => void (hud.current.gear = el)} className="rounded-lg bg-ink/70 px-2 text-xs font-bold empty:hidden" />
              <div
                ref={(el) => void (hud.current.toast = el)}
                hidden
                className="max-w-xs rounded-xl px-3 py-1.5 text-center text-sm font-bold data-[tone=danger]:bg-danger data-[tone=ok]:bg-safe data-[tone=warn]:bg-[#B45309]"
              />
            </div>
            <div className="pointer-events-auto flex gap-1">
              <IconBtn
                label={tx("Góc nhìn: {a} → {b}", { a: tx(VIEW_LABEL[view]), b: tx(VIEW_LABEL[VIEW_NEXT[view]]) })}
                onClick={() => {
                  const nv = VIEW_NEXT[view];
                  if (nv === "2d") setSceneReady(true);
                  else if (view === "2d") setSceneReady(goRef.current); // 3D dựng lại: chờ vẽ xong (đang chạy thì không đếm lại)
                  setView(nv);
                }}
              >
                <Camera className="size-5" />
              </IconBtn>
              {view === "pov" && (
                <IconBtn label={showPip ? tx("Ẩn màn thu nhỏ góc nhìn thứ ba") : tx("Hiện màn thu nhỏ góc nhìn thứ ba")} onClick={() => setShowPip(!showPip)}>
                  <PictureInPicture2 className="size-5" />
                </IconBtn>
              )}
              <IconBtn
                label={muted ? tx("Bật âm thanh") : tx("Tắt âm thanh")}
                onClick={() => {
                  audio.current.muted = !muted;
                  setMuted(!muted);
                  setSoundOn(muted); // đồng bộ với nút loa chung của web
                }}
              >
                {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
              </IconBtn>
              <IconBtn label={tx("Tạm dừng")} onClick={() => pause("Đã tạm dừng.")}>
                <Pause className="size-5" />
              </IconBtn>
            </div>
          </div>

          {ASSIST[assist].nearLine && (
            // khoảng cách tới vạch: cặp thanh giữa phía trên (◀ vạch trái · vạch phải ▶) – không đè nút bấm / màn thu nhỏ
            <div className="pointer-events-none absolute left-1/2 top-28 flex -translate-x-1/2 gap-3">
              {(["gapL", "gapR"] as const).map((k) => (
                <div
                  key={k}
                  ref={(el) => void (hud.current[k] = el)}
                  className="invisible w-24 rounded-lg bg-ink/70 p-1.5 text-center text-xs font-bold text-white"
                >
                  <div className={`h-2 rounded-full ${k === "gapL" ? "ml-auto" : ""}`} />
                  <span>
                    {k === "gapL" ? "◀ " : ""}—{k === "gapR" ? " ▶" : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
          {dev && (
            <Suspense fallback={null}>
              <DevPanel />
            </Suspense>
          )}
          {device === "touch" && <TouchPad hold={hold.current} engineOn={engineOn} gears={!ASSIST[assist].autoThrottle} hudRef={hud} />}
          {device === "keyboard" && (
            <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink/70 px-3 py-1 text-xs font-bold text-white">
              {tx(
                "N nổ / tắt máy · giữ ↑ ga (buông = bò chậm đều) · giữ ↓ phanh · X / Z tăng / giảm số · ← → lái (đứng yên: ngoái đầu) · Q / E xi nhan · Cách: còi · Esc: tạm dừng",
              )}
            </p>
          )}
          {lowPerf && is3d && count === null && (
            // nhỏ gọn dưới ô tốc độ – không che giữa màn hình / đếm ngược
            <button
              type="button"
              onClick={() => setView("2d")}
              className="absolute left-2 top-[5.6rem] rounded-lg bg-primary/90 px-2 py-1 text-xs font-bold text-ink shadow"
            >
              {tx("Máy chậm? Xem 2D")}
            </button>
          )}
          {device !== "touch" && (
            // điện thoại: lời nhắc đã có ở màn chuẩn bị và phiếu kết quả – không đè lên màn lái
            <p className="pointer-events-none absolute bottom-1 left-2 max-w-[30%] text-[10px] leading-tight text-ink/80">
              {tx("Hình sân mô phỏng gần đúng")} · {tx(SA_DISCLAIMER)}
            </p>
          )}
        </>
      )}

      {/* TRAILER mở đầu: chữ theo cảnh + nút Bỏ qua */}
      {phase === "ride" && stage === "intro" && sceneReady && (
        <>
          <div
            ref={(el) => void (hud.current.introBox = el)}
            className="pointer-events-none absolute inset-x-0 bottom-[12%] flex flex-col items-center gap-1 px-4 text-center text-white opacity-0 transition-opacity duration-500"
            aria-live="polite"
          >
            <span ref={(el) => void (hud.current.introTitle = el)} className="text-2xl font-extrabold drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)] sm:text-4xl" />
            <span
              ref={(el) => void (hud.current.introSub = el)}
              className="text-sm font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] empty:hidden sm:text-lg"
            />
          </div>
          <div className="absolute inset-x-0 top-0 h-[7%] bg-black/85" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 h-[7%] bg-black/85" aria-hidden />
          <button
            type="button"
            onClick={() => {
              introRef.current.done = true;
              setStage("prep");
            }}
            className="absolute right-3 top-[9%] rounded-full bg-white/90 px-4 py-2 text-sm font-extrabold text-ink shadow"
          >
            {tx("Bỏ qua ▶▶")}
          </button>
        </>
      )}

      {/* CHUẨN BỊ (gọi thí sinh, mũ, quai, gương) đè lên cảnh 3D: thí sinh ở vạch xuất phát, phía sau là chốt giám khảo */}
      {phase === "ride" && stage === "prep" && (
        <div className="absolute inset-0 overflow-y-auto bg-ink/25" style={{ touchAction: "pan-y" }}>
          <div className="flex min-h-full items-center justify-center p-3 lg:justify-start lg:pl-8">
            <div className="grid w-full max-w-xl justify-items-center gap-2 rounded-3xl bg-cream/95 p-4 shadow-xl">
              <PrepSteps
                strict={assist === "thi" || !!room}
                muted={muted}
                sbd={sbd}
                onRide={(mirrors) => rideOn(false, mirrors)}
                onSkipAll={() => rideOn(true)}
                onChange={(d) => (kitRef.current = { helmet: d.mu, strap: d.quai, mirrorL: d.guongTrai, mirrorR: d.guongPhai })}
              />
              <p className="max-w-md text-center text-xs text-muted">{tx(SA_DISCLAIMER)}</p>
            </div>
          </div>
        </div>
      )}

      {phase === "ride" && checklist && count === null && (
        <div className="pointer-events-none absolute inset-x-0 top-28 flex justify-center px-2" aria-live="polite">
          <span className="rounded-2xl bg-ink/85 px-4 py-2 text-center text-base font-extrabold text-white">{checklist}</span>
        </div>
      )}
      {phase === "ride" && (!sceneReady || count !== null || (stage === "riding" && device !== "touch" && !engineOn && !goRef.current && !hintClosed)) && (
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/30 text-center text-white"
          aria-live="assertive"
        >
          {!sceneReady ? (
            <span className="rounded-2xl bg-ink/80 px-5 py-3 text-xl font-extrabold">{tx("Đang tải sân…")}</span>
          ) : (
            <>
              {!engineOn ? (
                <span className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-ink/85 py-3 pl-5 pr-2 text-lg font-extrabold">
                  {tx("Xe đang tắt máy · bấm {k} để nổ máy", { k: tx(device === "touch" ? "nút NỔ MÁY" : device === "gamepad" ? "nút Start" : "phím N") })}
                  <button
                    type="button"
                    aria-label={tx("Đóng thông báo")}
                    onClick={() => setHintClosed(true)}
                    className="grid size-9 place-items-center rounded-full bg-white/15"
                  >
                    <X className="size-5" />
                  </button>
                </span>
              ) : (
                <>
                  <span className="rounded-2xl bg-ink/80 px-4 py-1.5 text-sm font-bold">{count === 0 ? "" : tx("Đã nổ máy – chờ hiệu lệnh xuất phát")}</span>
                  {count !== null && (
                    <span className={`font-extrabold drop-shadow-lg ${count === 0 ? "text-6xl text-primary" : "text-8xl"}`}>
                      {count === 0 ? (prepSkipped ? tx("XUẤT PHÁT!") : tx("BẮT ĐẦU!")) : count}
                    </span>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}

      {phase === "paused" && (
        <div className="absolute inset-0 flex items-center justify-center bg-ink/60 p-4">
          <div className="card grid max-w-md gap-3 p-5 text-center">
            <h2 className="text-xl">{tx("Tạm dừng")}</h2>
            {pauseReason && <p>{tx(pauseReason)}</p>}
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={resume}>
                <Play className="size-5" aria-hidden /> {tx("Chạy tiếp")}
              </Button>
              <Button variant="secondary" onClick={() => void finish()}>
                <X className="size-5" aria-hidden /> {tx("Kết thúc lượt")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Nút cảm ứng kiểu game đua xe: mỗi ngón một nút, giữ = bấm (đa điểm chạm)
// ---------------------------------------------------------------------------
function PadButton({
  hold,
  action,
  label,
  className,
  children,
  btnRef,
}: {
  hold: HoldAdapter;
  action: KeyAction;
  label: string;
  className: string;
  children: ReactNode;
  btnRef?: (el: HTMLButtonElement | null) => void;
}) {
  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.dataset.on = "false";
    hold.release(`p${e.pointerId}`);
  };
  return (
    <button
      ref={btnRef}
      type="button"
      aria-label={label}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.on = "true";
        hold.press(action, `p${e.pointerId}`);
      }}
      onPointerUp={up}
      onPointerCancel={up}
      onLostPointerCapture={up}
      className={`pointer-events-auto flex select-none items-center justify-center rounded-2xl border-2 border-white/70 font-extrabold text-white shadow-lg data-[on=true]:scale-95 data-[on=true]:border-primary ${className}`}
      style={{ touchAction: "none" }}
    >
      {children}
    </button>
  );
}

function TouchPad({
  hold,
  engineOn,
  gears,
  hudRef,
}: {
  hold: HoldAdapter;
  engineOn: boolean;
  gears: boolean;
  hudRef: React.RefObject<Record<string, HTMLElement | null>>;
}) {
  const tx = useTx("saHinh");
  return (
    <>
      <div className="pointer-events-none absolute bottom-3 left-3 flex gap-3">
        <PadButton hold={hold} action="steerLeft" label={tx("Lái trái")} className="size-20 bg-ink/55">
          <ArrowBigLeft className="size-10" />
        </PadButton>
        <PadButton hold={hold} action="steerRight" label={tx("Lái phải")} className="size-20 bg-ink/55">
          <ArrowBigRight className="size-10" />
        </PadButton>
      </div>
      <div className="pointer-events-none absolute bottom-3 right-3 flex items-end gap-3">
        {gears && hold.gear !== GEAR_AUTO && (
          <div className="flex flex-col gap-2">
            <PadButton hold={hold} action="shiftUp" label={tx("Tăng số")} className="h-11 w-14 bg-ink/55 text-xs">
              {tx("SỐ +")}
            </PadButton>
            <PadButton hold={hold} action="shiftDown" label={tx("Giảm số")} className="h-11 w-14 bg-ink/55 text-xs">
              {tx("SỐ −")}
            </PadButton>
          </div>
        )}
        <PadButton hold={hold} action="brake" label={tx("Phanh")} className="size-20 bg-danger/75 text-sm">
          <span className="flex flex-col items-center">
            <ArrowBigDown className="size-7" />
            {tx("PHANH")}
          </span>
        </PadButton>
        <PadButton hold={hold} action="gas" label={tx("Ga (giữ)")} className="h-24 w-20 bg-safe/80 text-sm">
          <span className="flex flex-col items-center">
            <ArrowBigUp className="size-8" />
            {tx("GA")}
          </span>
        </PadButton>
      </div>
      <div className="pointer-events-none absolute bottom-28 left-3 flex gap-2">
        <PadButton
          hold={hold}
          action="signalLeft"
          label={tx("Xi nhan trái")}
          className="h-12 w-14 bg-ink/55 text-[#FFB000]"
          btnRef={(el) => void (hudRef.current.padSigL = el)}
        >
          ◀
        </PadButton>
        <PadButton hold={hold} action="horn" label={tx("Còi")} className="h-12 w-14 bg-ink/55">
          <Megaphone className="size-5" />
        </PadButton>
        <PadButton
          hold={hold}
          action="engine"
          label={tx("Nổ máy / tắt máy")}
          className={`h-12 w-20 bg-[#B45309]/80 text-[11px] ${engineOn ? "" : "animate-pulse ring-4 ring-primary"}`}
        >
          <span className="flex flex-col items-center leading-tight">
            <KeyRound className="size-4" />
            {tx("NỔ MÁY")}
          </span>
        </PadButton>
        <PadButton
          hold={hold}
          action="signalRight"
          label={tx("Xi nhan phải")}
          className="h-12 w-14 bg-ink/55 text-[#FFB000]"
          btnRef={(el) => void (hudRef.current.padSigR = el)}
        >
          ▶
        </PadButton>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
/** Mở toàn màn hình rồi khoá hướng ngang (chạy được cả khi máy đang khoá xoay dọc – Android Chrome). Phải gọi từ một lần bấm. */
async function lockLandscape(): Promise<boolean> {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    const o = screen.orientation as unknown as { lock?: (o: string) => Promise<void> };
    if (!o?.lock) return false;
    await o.lock("landscape");
    return true;
  } catch {
    return false; // iPhone / trình duyệt trong ứng dụng không hỗ trợ
  }
}

function Shell({ children }: { children: ReactNode }) {
  // min-h-full + justify-center trong khung cuộn: màn thấp (điện thoại cầm ngang) vẫn cuộn được lên tới đầu trang
  return (
    <div className="fixed inset-0 overflow-y-auto bg-cream">
      <div className="flex min-h-full flex-col items-center justify-center gap-4 p-4 text-center sm:p-6">{children}</div>
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-xl bg-ink/75 text-white"
    >
      {children}
    </button>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-9 items-center justify-center rounded-md border-2 border-ink/20 border-b-4 bg-white px-1.5 font-mono font-bold">
      {children}
    </kbd>
  );
}

function FallbackTo2D({ onSwitch }: { onSwitch: () => void }) {
  const tx = useTx("saHinh");
  return (
    <div className="flex h-full items-center justify-center bg-cream p-6 text-center">
      <div className="grid gap-3">
        <p>{tx("Máy này không chạy được hình 3D.")}</p>
        <Button onClick={onSwitch}>{tx("Chơi ở chế độ nhìn toàn sân (2D)")}</Button>
      </div>
    </div>
  );
}

export function ImeWarning() {
  const tx = useTx("saHinh");
  return (
    <p className="max-w-xl rounded-xl bg-danger-soft p-3 text-sm font-bold text-danger-ink">
      {tx(
        "Có vẻ bộ gõ tiếng Việt (Unikey / EVKey…) đang bật chế độ gõ dấu – phím W, S, A, D, Q, E có thể bị biến thành chữ có dấu. Chuyển bộ gõ sang “E” (tiếng Anh) hoặc dùng các phím mũi tên.",
      )}
    </p>
  );
}

export function KeyGuide() {
  const tx = useTx("saHinh");
  return (
    <ul className="grid max-w-xl gap-1.5 rounded-2xl bg-white p-4 text-left sm:grid-cols-2">
      {(Object.keys(KEY_LABELS) as KeyAction[]).map((a) => (
        <li key={a} className="flex items-center gap-2 text-sm">
          <Kbd>{tx(KEY_LABELS[a]?.key ?? "")}</Kbd> {tx(KEY_LABELS[a]?.text ?? "")}
        </li>
      ))}
      <li className="text-sm text-muted sm:col-span-2">{tx("Dùng được cả W A S D thay cho phím mũi tên. Esc: tạm dừng.")}</li>
    </ul>
  );
}

export function TouchGuide() {
  const tx = useTx("saHinh");
  return (
    <ul className="grid gap-1 rounded-2xl bg-white p-4 text-sm">
      <li>
        <Rich text={tx("<b>Tay trái:</b> giữ ◀ ▶ để lái (đứng yên: ngoái đầu quan sát)")} />
      </li>
      <li>
        <Rich
          text={tx(
            "<b>Tay phải:</b> giữ GA để tăng tốc, buông ra xe bò chậm đều (dễ ôm cua); giữ PHANH để dừng; nổ máy rồi SỐ + vào số – thi sa hình chạy số 3 (số 1, 2 kéo rất mạnh; số 4 yếu, đi chậm dễ chết máy)",
          )}
        />
      </li>
      <li>
        <Rich text={tx("<b>Phía trên nút lái:</b> xi nhan trái / phải (bấm lại để tắt), còi")} />
      </li>
    </ul>
  );
}

function SummaryView({
  summary,
  device,
  onAgain,
  next,
  roomExit,
}: {
  summary: Summary;
  device: DeviceKind;
  onAgain: () => void;
  next: { name: string; go: () => void } | null;
  /** Phòng thi: một lượt – thay "Chạy lại" bằng "Xem kết quả phòng" */
  roomExit?: () => void;
}) {
  const tx = useTx("saHinh");
  const s = summary.stats;
  const rows: [string, string][] = [
    [tx("Bài tập · mức hỗ trợ"), `${tx(DRILLS.find((d) => d.id === s.drill)?.name ?? s.drill)} · ${tx(ASSIST[s.assist].label)}`],
    [tx("Điểm"), `${s.score}/100 · ${tx(s.failed ? "TRƯỢT" : summary.finishedSec === null ? "chưa xong bài" : "ĐẠT")}`],
    [
      tx("Kết quả"),
      s.failed
        ? tx("Trượt: {x}", { x: tx(failText(s.failReason ?? "DUOI_80_DIEM")) })
        : summary.finishedSec === null
          ? tx("Chưa về đích")
          : tx("Về đích sau {n} giây", { n: Math.round(summary.finishedSec) }),
    ],
    [tx("Lệch khỏi đường lý tưởng (trung bình)"), `${Math.round(s.routeDevCm)} cm`],
    [tx("Thiết bị"), tx(DEVICE_NAME[device])],
    [tx("Quãng đường"), tx("{m} m · nhanh nhất {v} km/h", { m: Math.round(s.distanceM), v: Math.round(s.maxSpeedKmh) })],
    [tx("Bánh xe chạm vạch"), tx("{n} lần", { n: s.lineTouches })],
    [tx("Mất thăng bằng"), tx("{a} lần chạm chân · {b} lần đổ xe", { a: s.footDowns, b: s.falls })],
    [tx("Còi · xi nhan · ngoái đầu"), `${s.horns} · ${s.signals} · ${s.looks}`],
    [
      tx("Thời gian làm quen"),
      s.familiarSec === null ? tx("chưa có đoạn {n} giây chạy “sạch”", { n: CONTROL.familiarCleanSec }) : tx("{n} giây", { n: Math.round(s.familiarSec) }),
    ],
    [tx("Khung hình / giây"), summary.fps === null ? "—" : `${Math.round(summary.fps)}`],
  ];
  return (
    <Shell>
      <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Sa hình A1 · Bản thử")}</p>
      <h1 className="text-2xl">{tx("Kết quả lượt chạy")}</h1>
      <p className="max-w-md text-sm text-muted">
        {tx("Điểm sát hạch mô phỏng: 100 điểm cho cả 4 bài, đạt từ 80 điểm. Đổ xe và xi nhan trong sân chưa chấm.")}
      </p>
      <dl className="card grid w-full max-w-lg gap-1 p-4 text-left text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 border-b border-line py-1 last:border-0">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <section className="card grid w-full max-w-lg gap-2 p-4 text-left text-sm">
        <h2 className="text-base">{tx("Các lỗi ({n})", { n: summary.faults.length })}</h2>
        {summary.faults.length === 0 ? (
          <p className="text-muted">{tx("Không có lỗi nào.")}</p>
        ) : (
          <ol className="grid gap-2">
            {summary.faults.map((f, i) => {
              const d = FAULTS[f.code];
              return (
                <li key={i} className="grid gap-0.5 border-b border-line pb-2 last:border-0">
                  <div className="flex justify-between gap-3 font-bold">
                    <span>
                      {mmss(f.t)} · {tx(d.title)}
                    </span>
                    <span className={f.points === null ? "text-danger" : ""}>{f.points === null ? tx("Đình chỉ") : `−${f.points}`}</span>
                  </div>
                  <p className="text-muted">{tx(d.text)}</p>
                  <p className="text-xs text-muted">{tx("Căn cứ: {x}", { x: basisText(d, tx) })}</p>
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <p className="text-sm">
        {summary.saved === null
          ? tx("Đang gửi số liệu ẩn danh…")
          : summary.saved
            ? tx("Đã gửi số liệu ẩn danh cho thầy cô (không có tên, không có tài khoản).")
            : tx("Chưa gửi được số liệu (lượt quá ngắn hoặc chưa có mạng) – không ảnh hưởng gì tới bạn.")}
      </p>
      <p className="text-sm font-bold">
        {summary.account === null ? (
          tx("Đang lưu vào tài khoản…")
        ) : summary.account === "saved" ? (
          <>
            {tx("Đã lưu vào tài khoản – xem lại ở")}{" "}
            <Link to="/sa-hinh-a1#lich-su" className="underline underline-offset-4">
              {tx("trang Sa hình A1")}
            </Link>
            .
          </>
        ) : summary.account === "guest" ? (
          <>
            <Link to="/dang-nhap" className="underline underline-offset-4">
              {tx("Đăng nhập")}
            </Link>{" "}
            {tx("để lưu kết quả vào tài khoản.")}
          </>
        ) : summary.account === "not_allowed" ? (
          <>
            {tx("Tài khoản chưa được lưu điểm –")}{" "}
            <Link to="/ho-so" className="underline underline-offset-4">
              {tx("hoàn tất hồ sơ")}
            </Link>{" "}
            {tx("để lưu.")}
          </>
        ) : (
          tx("Chưa lưu được vào tài khoản (lượt quá ngắn hoặc mất mạng).")
        )}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {next && (
          <Button size="lg" onClick={next.go}>
            <Play className="size-5" aria-hidden /> {tx("Bài tiếp: {ten}", { ten: tx(next.name) })}
          </Button>
        )}
        {roomExit ? (
          <Button size="lg" onClick={roomExit}>
            {tx("Xem kết quả cả phòng")}
          </Button>
        ) : (
          <>
            <Button size="lg" variant={next ? "secondary" : "primary"} onClick={onAgain}>
              <RotateCcw className="size-5" aria-hidden /> {tx("Chạy lại")}
            </Button>
            <LinkButton to="/sa-hinh-a1" variant="secondary" size="lg">
              {tx("Về trang Sa hình A1")}
            </LinkButton>
          </>
        )}
      </div>
      <p className="max-w-md text-sm text-muted">{tx(SA_DISCLAIMER)}</p>
    </Shell>
  );
}
