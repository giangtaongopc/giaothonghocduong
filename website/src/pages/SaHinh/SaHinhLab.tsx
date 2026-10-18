// SA HÌNH A1 · GĐ1 – BẢN THỬ ĐIỀU KHIỂN (đặc tả Doc/promptchedoxahinha1 mục 13). Đồ hoạ đơn giản, CHƯA chấm theo
// Thông tư, chưa xếp hạng. Mục tiêu: thử cảm giác điều khiển với học sinh thật (điện thoại nghiêng + 2 tay nắm,
// bàn phím F/J, tay cầm), ghi số liệu buổi thử ẩn danh.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { Megaphone, Pause, Play, RotateCcw, Smartphone, Volume2, VolumeX, X } from "lucide-react";
import { Button, LinkButton } from "@/components/ui";
import type { ControlCommand, DeviceKind } from "@/game/sahinh/commands";
import { CONTROL, LAB_COURSE, STEP_DT } from "@/game/sahinh/config";
import { buildLabCourse } from "@/game/sahinh/course";
import { GamepadAdapter, firstGamepad } from "@/game/sahinh/gamepad";
import { GAME_CODES, KEYMAP, KEY_LABELS, KeyboardAdapter, type KeyAction, looksLikeImeKey } from "@/game/sahinh/keyboard";
import { Camera, drawFrame, drawTouchGrips } from "@/game/sahinh/render2d";
import { SaSession, type TrialStats } from "@/game/sahinh/session";
import { TouchAdapter, tiltAngle } from "@/game/sahinh/touch";
import { SaAudio } from "@/game/sahinh/audio";
import { logTrial } from "@/lib/saHinhApi";
import { SA_DISCLAIMER } from "./saHinhText";

type Phase = "setup" | "ride" | "paused" | "summary";
const DEVICE_PARAM: Record<string, DeviceKind> = { "dien-thoai": "touch", "ban-phim": "keyboard", "tay-cam": "gamepad" };
const DEVICE_NAME: Record<DeviceKind, string> = { touch: "Điện thoại / máy tính bảng", keyboard: "Bàn phím", gamepad: "Tay cầm game" };

const F = LAB_COURSE.figure8;
const LABELS = [
  { text: "Xuất phát", x: LAB_COURSE.start.x, y: LAB_COURSE.start.y - 2.1 },
  { text: "Đường thẳng", x: LAB_COURSE.straight.x + 1.6, y: 6 },
  { text: "Hình số 8", x: F.x + F.radius + 1.9, y: F.y + 2 * F.radius },
  { text: "Đường gồ ghề", x: LAB_COURSE.bumps.x, y: LAB_COURSE.bumps.y0 - 0.9 },
];

const prefersReduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const isIOS = () => typeof DeviceOrientationEvent !== "undefined" && typeof (DeviceOrientationEvent as unknown as { requestPermission?: unknown }).requestPermission === "function";
const screenAngle = () => (typeof screen !== "undefined" && screen.orientation ? screen.orientation.angle : ((window as unknown as { orientation?: number }).orientation ?? 0));
const vibrate = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* iOS không hỗ trợ rung */
  }
};

export default function SaHinhLab() {
  const [params] = useSearchParams();
  const device: DeviceKind = DEVICE_PARAM[params.get("tb") ?? ""] ?? (matchMedia("(pointer: coarse)").matches ? "touch" : "keyboard");
  const [phase, setPhase] = useState<Phase>("setup");
  const [pauseReason, setPauseReason] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ stats: TrialStats; fps: number | null; saved: boolean | null } | null>(null);
  const [portrait, setPortrait] = useState(false);
  const [tiltOn, setTiltOn] = useState(false);
  const [tiltLive, setTiltLive] = useState<number | null>(null);
  const [tiltError, setTiltError] = useState<string | null>(null);
  const [imeWarn, setImeWarn] = useState(false);
  const [padReady, setPadReady] = useState(false);
  const [gripsReady, setGripsReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [headingUp, setHeadingUp] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [showKeys, setShowKeys] = useState(true);
  const [sensitivity, setSensitivity] = useState<number>(CONTROL.tiltFullDeg);
  const [inverted, setInverted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const hud = useRef<Record<string, HTMLElement | null>>({});
  const keyEls = useRef<Partial<Record<KeyAction, HTMLElement | null>>>({});
  const session = useRef<SaSession | null>(null);
  const trialId = useRef<string>("");
  const kb = useRef(new KeyboardAdapter());
  const touch = useRef(new TouchAdapter());
  const pad = useRef(new GamepadAdapter());
  const audio = useRef(new SaAudio());
  const cam = useRef(new Camera());
  const fps = useRef({ frames: 0, time: 0 });
  const toastTimer = useRef<number | undefined>(undefined);
  const phaseRef = useRef<Phase>("setup");
  phaseRef.current = phase;

  // ---- hướng màn hình (điện thoại phải cầm ngang) ----
  useEffect(() => {
    if (device !== "touch") return;
    const mq = matchMedia("(orientation: portrait)");
    const on = () => setPortrait(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [device]);

  // ---- cảm biến nghiêng ----
  useEffect(() => {
    if (!tiltOn) return;
    const on = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      touch.current.setTilt(tiltAngle(e.beta, e.gamma, screenAngle()));
    };
    window.addEventListener("deviceorientation", on);
    const id = window.setInterval(() => setTiltLive(touch.current.tilt), 120);
    return () => {
      window.removeEventListener("deviceorientation", on);
      window.clearInterval(id);
    };
  }, [tiltOn]);

  useEffect(() => {
    touch.current.tiltFullDeg = sensitivity;
    touch.current.inverted = inverted;
  }, [sensitivity, inverted]);

  async function enableTilt() {
    setTiltError(null);
    audio.current.start();
    try {
      const req = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
      if (req && (await req()) !== "granted") {
        setTiltError("Chưa được phép đọc cảm biến nghiêng. Vào Cài đặt → Safari → cho phép “Chuyển động & hướng”, rồi thử lại.");
        return;
      }
    } catch {
      setTiltError("Trình duyệt không cho đọc cảm biến nghiêng.");
      return;
    }
    setTiltOn(true);
    // Android: vào toàn màn hình + khoá ngang (iPhone không hỗ trợ – đã yêu cầu xoay ngang bằng tay)
    try {
      await document.documentElement.requestFullscreen?.();
      await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.("landscape");
    } catch {
      /* không bắt buộc */
    }
    window.setTimeout(() => {
      if (touch.current.tilt === null) setTiltError("Không đọc được cảm biến nghiêng trên máy này (máy không có con quay / đang mở trên máy tính).");
    }, 2500);
  }

  // ---- bàn phím ----
  useEffect(() => {
    if (device !== "keyboard") return;
    const down = (e: KeyboardEvent) => {
      if (looksLikeImeKey(e)) setImeWarn(true);
      if (e.code === "Escape" || e.code === "KeyP") {
        if (phaseRef.current === "ride") pause("Đã tạm dừng.");
        return;
      }
      if (!GAME_CODES.has(e.code)) return;
      e.preventDefault();
      kb.current.keyDown(e.code, e.repeat);
      if (phaseRef.current === "setup" && kb.current.down.has(KEYMAP.leftGrip) && kb.current.down.has(KEYMAP.rightGrip)) setGripsReady(true);
    };
    const up = (e: KeyboardEvent) => {
      if (GAME_CODES.has(e.code)) e.preventDefault();
      kb.current.keyUp(e.code);
    };
    const blur = () => kb.current.releaseAll();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [device]);

  // ---- tay cầm ----
  useEffect(() => {
    if (device !== "gamepad") return;
    const id = window.setInterval(() => setPadReady(firstGamepad() !== null), 300);
    return () => window.clearInterval(id);
  }, [device]);

  // ---- tự tạm dừng: ẩn tab, thiết bị rung / di chuyển mạnh ----
  const pause = useCallback((reason: string) => {
    if (phaseRef.current !== "ride") return;
    kb.current.releaseAll();
    touch.current.releaseAll();
    audio.current.pause();
    setPauseReason(reason);
    setPhase("paused");
  }, []);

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
      const mag = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
      shake = mag > CONTROL.shakeAccel ? shake + dt : Math.max(0, shake - dt);
      if (shake > CONTROL.shakeSec) {
        shake = 0;
        pause("Đã tạm dừng vì máy đang rung / di chuyển mạnh. Hãy ngồi yên một chỗ để chơi – không chơi khi đang đi trên xe.");
      }
    };
    if (device === "touch") window.addEventListener("devicemotion", motion);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("devicemotion", motion);
    };
  }, [device, pause]);

  // ---- bắt đầu / kết thúc lượt ----
  function startRun() {
    audio.current.start();
    if (device === "touch" && !touch.current.calibrate()) {
      setTiltError("Chưa đọc được cảm biến nghiêng – bấm “Bật điều khiển nghiêng” trước.");
      return;
    }
    session.current = new SaSession(buildLabCourse(), device);
    trialId.current = crypto.randomUUID();
    cam.current = new Camera();
    fps.current = { frames: 0, time: 0 };
    setSummary(null);
    setPauseReason(null);
    setPhase("ride");
    try {
      void (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<unknown> } }).wakeLock?.request("screen");
    } catch {
      /* không bắt buộc */
    }
  }

  function resume() {
    if (device === "touch") touch.current.calibrate();
    audio.current.start();
    setPauseReason(null);
    setPhase("ride");
  }

  async function finish() {
    const s = session.current;
    audio.current.pause();
    setPhase("summary");
    if (!s) return;
    const f = fps.current.time > 0 ? fps.current.frames / fps.current.time : null;
    setSummary({ stats: { ...s.stats }, fps: f, saved: null });
    const saved =
      s.stats.durationSec >= 5
        ? await logTrial(trialId.current, "run", {
            ...s.stats,
            fpsAvg: f,
            screen: `${Math.round(window.innerWidth)}x${Math.round(window.innerHeight)}`,
            tiltUsed: device === "touch",
            tiltInverted: inverted,
          })
        : false;
    setSummary((x) => (x ? { ...x, saved } : x));
  }

  useEffect(() => () => audio.current.close(), []);

  // ---- vòng lặp: bước mô phỏng cố định + vẽ ----
  useEffect(() => {
    if (phase !== "ride") return;
    const canvas = canvasRef.current;
    const s = session.current;
    if (!canvas || !s) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = prefersReduced();
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let bumpBuzz = 0;
    let lastBlink = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      touch.current.resize(w, h);
    };
    resize();
    window.addEventListener("resize", resize);

    const sample = (): ControlCommand => {
      if (device === "keyboard") return kb.current.sample(STEP_DT);
      if (device === "gamepad") return pad.current.sample(firstGamepad());
      return touch.current.sample(STEP_DT);
    };

    const toast = (text: string, tone: "warn" | "danger" | "info" = "warn") => {
      const el = hud.current.toast;
      if (!el) return;
      el.textContent = text;
      el.dataset.tone = tone;
      el.hidden = false;
      window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => (el.hidden = true), 1600);
    };
    const flash = () => {
      const el = hud.current.flash;
      if (!el) return;
      el.style.opacity = "1";
      window.setTimeout(() => (el.style.opacity = "0"), 160);
    };

    const frame = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      fps.current.frames += 1;
      fps.current.time += dt;
      acc += dt;
      let n = 0;
      while (acc >= STEP_DT && n < 8) {
        s.step(sample());
        acc -= STEP_DT;
        n += 1;
      }
      if (n === 8) acc = 0;

      for (const e of s.drain()) {
        if (e.kind === "lineTouch") {
          audio.current.beep();
          vibrate(60);
          flash();
          toast("Bánh xe chạm vạch!", "warn");
        } else if (e.kind === "footDown") {
          audio.current.thud();
          vibrate(120);
          toast(e.reason === "stop" ? "Dừng xe giữa đường – phải chống chân xuống đất" : "Mất thăng bằng – chạm chân xuống đất", "warn");
        } else if (e.kind === "fall") {
          audio.current.thud();
          vibrate([80, 60, 160]);
          toast("Đổ xe! Dựng lại sau 2 giây…", "danger");
        } else if (e.kind === "oneHandWarn") {
          audio.current.beep();
          if (hud.current.oneHand) hud.current.oneHand.hidden = false;
        } else if (e.kind === "oneHandClear") {
          if (hud.current.oneHand) hud.current.oneHand.hidden = true;
        } else if (e.kind === "oneHandFault") {
          toast("Lỗi: lái xe bằng một tay (khi thi thật bị trừ 5 điểm)", "danger");
        }
      }

      // rung khi qua đường gồ ghề (iPhone không rung: lắc nhẹ hình, trừ khi giảm chuyển động)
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
      if (blink !== lastBlink && blink) audio.current.tick();
      lastBlink = blink;
      audio.current.horn(s.horn);
      audio.current.setEngine(s.last?.throttle ?? 0, s.bike.v);
      cam.current.update(s.looking ? 3 : 0, dt, reduced);

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = canvas.width / Math.max(1, w);
      drawFrame(ctx, w, h, dpr, s, cam.current, { headingUp, zoom, reducedMotion: reduced }, LABELS);
      if (device === "touch") drawTouchGrips(ctx, w, h, touch.current);

      // HUD (cập nhật trực tiếp, không render lại React mỗi khung hình)
      const H = hud.current;
      if (H.speed) H.speed.textContent = `${Math.round(s.bike.v * 3.6)}`;
      if (H.time) H.time.textContent = `${Math.floor(s.t / 60)}:${String(Math.floor(s.t % 60)).padStart(2, "0")}`;
      if (H.balance) {
        H.balance.style.width = `${Math.min(100, s.bike.risk * 100)}%`;
        H.balance.style.background = s.bike.risk > 0.55 ? "#E5383B" : s.bike.risk > 0.3 ? "#FFB000" : "#2BA84A";
      }
      if (H.sigL) H.sigL.style.opacity = s.signal === "left" && blink ? "1" : "0.25";
      if (H.sigR) H.sigR.style.opacity = s.signal === "right" && blink ? "1" : "0.25";
      if (H.horn) H.horn.style.opacity = s.horn ? "1" : "0.25";
      if (H.look) H.look.textContent = s.looking ? (s.looking === "left" ? "◀ Đang ngoái trái" : "Đang ngoái phải ▶") : "";
      const c = s.last;
      if (H.gripL) H.gripL.dataset.on = String(!!c?.leftGrip);
      if (H.gripR) H.gripR.dataset.on = String(!!c?.rightGrip);
      if (device === "keyboard")
        for (const [a, el] of Object.entries(keyEls.current)) if (el) el.dataset.on = String(kb.current.down.has(KEYMAP[a as KeyAction]));

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      if (wrapRef.current) wrapRef.current.style.transform = "";
    };
  }, [phase, device, headingUp, zoom]);

  // ---- cảm ứng trên vùng chơi ----
  const onPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (e.type === "pointerdown") {
      if (touch.current.pointerDown(e.pointerId, x, y)) e.currentTarget.setPointerCapture(e.pointerId);
    } else if (e.type === "pointermove") touch.current.pointerMove(e.pointerId, x, y);
    else touch.current.pointerUp(e.pointerId);
  };

  // =========================================================================
  if (device === "touch" && portrait && phase !== "summary") {
    return (
      <Shell>
        <Smartphone className="size-16 rotate-90" aria-hidden />
        <h1 className="text-2xl">Xoay ngang điện thoại</h1>
        <p className="max-w-sm">Cầm ngang như cầm ghi đông: ngón cái trái đặt mép trái, ngón cái phải đặt mép phải. Tắt khoá xoay màn hình nếu máy không tự xoay.</p>
      </Shell>
    );
  }

  if (phase === "setup") {
    return (
      <Shell>
        <p className="text-sm font-bold uppercase tracking-wide text-muted">Sa hình A1 · Bản thử điều khiển</p>
        <h1 className="text-2xl">{DEVICE_NAME[device]}</h1>
        {device === "touch" && (
          <div className="grid max-w-md gap-3">
            <p>
              Nghiêng máy như vặn tay lái để lái. Ngón cái <strong>không nhấc lên</strong>, chỉ trượt: phải kéo xuống = ga, đẩy lên = phanh trước; trái
              đẩy lên = phanh sau, trượt ngang = xi nhan, trượt xuống = còi; vuốt chéo lên ra ngoài = ngoái đầu.
            </p>
            {!tiltOn ? (
              <Button size="lg" onClick={() => void enableTilt()}>
                Bật điều khiển nghiêng
              </Button>
            ) : (
              <>
                <TiltMeter angle={tiltLive} zero={null} />
                <p className="text-sm text-muted">Cầm máy thoải mái như lúc chơi, rồi bấm:</p>
                <Button size="lg" onClick={startRun} disabled={tiltLive === null}>
                  Đây là vị trí thẳng – Bắt đầu
                </Button>
              </>
            )}
            {isIOS() && !tiltOn && <p className="text-sm text-muted">iPhone / iPad sẽ hỏi quyền “Chuyển động & hướng” – bấm Cho phép.</p>}
            {tiltError && <p className="rounded-xl bg-danger-soft p-3 text-sm font-bold text-danger-ink">{tiltError}</p>}
            <PracticeOptions sensitivity={sensitivity} setSensitivity={setSensitivity} inverted={inverted} setInverted={setInverted} />
          </div>
        )}
        {device === "keyboard" && (
          <div className="grid max-w-2xl gap-3">
            <p>
              Đặt tay như gõ 10 ngón: ngón trỏ trái <Kbd>F</Kbd>, ngón trỏ phải <Kbd>J</Kbd> – <strong>giữ suốt khi chạy</strong> (đó là hai tay nắm).
              Không dùng chuột khi chạy.
            </p>
            <KeyGuide />
            {imeWarn && <ImeWarning />}
            <p className={`rounded-xl p-3 font-bold ${gripsReady ? "bg-safe-soft text-safe-ink" : "bg-cream"}`}>
              {gripsReady ? "Đã nắm hai tay – sẵn sàng!" : "Bấm giữ F và J cùng lúc…"}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="lg" onClick={startRun}>
                Bắt đầu
              </Button>
              <LinkButton to="/sa-hinh-a1/kiem-tra-ban-phim" variant="secondary" size="lg">
                Kiểm tra bàn phím trước
              </LinkButton>
            </div>
          </div>
        )}
        {device === "gamepad" && (
          <div className="grid max-w-md gap-3">
            <p>
              Cần trái lái · cò phải ga · vai phải phanh trước · cò trái phanh sau · mũi tên trái / phải / xuống: xi nhan trái / phải / tắt · vai trái còi ·
              cần phải sang trái / phải: ngoái đầu.
            </p>
            <p className={`rounded-xl p-3 font-bold ${padReady ? "bg-safe-soft text-safe-ink" : "bg-cream"}`}>
              {padReady ? "Đã nhận tay cầm." : "Cắm tay cầm và bấm một nút bất kỳ…"}
            </p>
            <Button size="lg" onClick={startRun} disabled={!padReady}>
              Bắt đầu
            </Button>
          </div>
        )}
        <p className="max-w-md text-sm text-muted">{SA_DISCLAIMER}</p>
        <Link to="/sa-hinh-a1" className="font-bold underline underline-offset-4">
          ← Đổi thiết bị
        </Link>
      </Shell>
    );
  }

  if (phase === "summary" && summary) return <Summary summary={summary} device={device} onAgain={() => setPhase("setup")} />;

  return (
    <div
      className="fixed inset-0 select-none overflow-hidden bg-[#A9CF8A]"
      style={{ touchAction: "none", WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div
        ref={wrapRef}
        className="absolute inset-0"
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onPointerUp={onPointer}
        onPointerCancel={onPointer}
      >
        <canvas ref={canvasRef} className="block h-full w-full" aria-label="Sân tập nhìn từ trên xuống" />
      </div>
      <div ref={(el) => void (hud.current.flash = el)} className="pointer-events-none absolute inset-0 border-[10px] border-danger opacity-0 transition-opacity" />

      {/* HUD trên */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 text-white">
        <div className="rounded-xl bg-ink/75 px-3 py-1.5 tabular-nums">
          <span ref={(el) => void (hud.current.speed = el)} className="text-2xl font-extrabold">
            0
          </span>{" "}
          km/h · <span ref={(el) => void (hud.current.time = el)}>0:00</span>
          <div className="mt-1 h-2 w-28 overflow-hidden rounded-full bg-white/25" title="Thăng bằng">
            <div ref={(el) => void (hud.current.balance = el)} className="h-full w-0 rounded-full" />
          </div>
          <span className="text-[11px] opacity-80">Chòng chành</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-3 rounded-xl bg-ink/75 px-3 py-1 text-xl font-extrabold">
            <span ref={(el) => void (hud.current.sigL = el)} className="text-[#FFB000] opacity-25">
              ◀
            </span>
            <span ref={(el) => void (hud.current.horn = el)} className="opacity-25" title="Còi">
              <Megaphone className="size-5" aria-label="Còi" />
            </span>
            <span ref={(el) => void (hud.current.sigR = el)} className="text-[#FFB000] opacity-25">
              ▶
            </span>
          </div>
          <span ref={(el) => void (hud.current.look = el)} className="rounded-lg bg-ink/60 px-2 text-sm font-bold empty:hidden" />
          <div ref={(el) => void (hud.current.oneHand = el)} hidden className="rounded-xl bg-danger px-4 py-2 text-lg font-extrabold">
            Hai tay trên tay lái!
          </div>
          <div
            ref={(el) => void (hud.current.toast = el)}
            hidden
            className="max-w-xs rounded-xl px-3 py-1.5 text-center text-sm font-bold data-[tone=danger]:bg-danger data-[tone=info]:bg-info data-[tone=warn]:bg-[#B45309]"
          />
        </div>
        <div className="pointer-events-auto flex gap-1">
          <IconBtn label={muted ? "Bật âm thanh" : "Tắt âm thanh"} onClick={() => ((audio.current.muted = !muted), setMuted(!muted))}>
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </IconBtn>
          <IconBtn label="Tạm dừng" onClick={() => pause("Đã tạm dừng.")}>
            <Pause className="size-5" />
          </IconBtn>
        </div>
      </div>

      {/* Tay nắm (bàn phím / tay cầm) + bàn phím ảo */}
      {device !== "touch" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-2">
          <div className="flex gap-2 text-sm font-bold text-white">
            <span ref={(el) => void (hud.current.gripL = el)} className="rounded-lg bg-ink/70 px-2 py-1 data-[on=true]:bg-safe">
              Tay trái
            </span>
            <span ref={(el) => void (hud.current.gripR = el)} className="rounded-lg bg-ink/70 px-2 py-1 data-[on=true]:bg-safe">
              Tay phải
            </span>
          </div>
          {device === "keyboard" && showKeys && <VirtualKeys refs={keyEls} />}
        </div>
      )}
      <p
        className={`pointer-events-none absolute bottom-1 text-[10px] leading-tight text-ink/70 ${device === "touch" ? "left-1/2 w-[26%] -translate-x-1/2 text-center" : "left-2 max-w-[40%]"}`}
      >
        Hình sân mô phỏng gần đúng · {SA_DISCLAIMER}
      </p>

      {phase === "paused" && (
        <div className="absolute inset-0 flex items-center justify-center bg-ink/60 p-4">
          <div className="card grid max-w-md gap-3 p-5 text-center">
            <h2 className="text-xl">Tạm dừng</h2>
            {pauseReason && <p>{pauseReason}</p>}
            <div className="grid gap-2 text-left text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={headingUp} onChange={(e) => setHeadingUp(e.target.checked)} /> Màn hình xoay theo hướng xe
              </label>
              <label className="flex items-center gap-2">
                Thu phóng
                <input type="range" min={0.7} max={1.4} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="flex-1" />
              </label>
              {device === "keyboard" && (
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={showKeys} onChange={(e) => setShowKeys(e.target.checked)} /> Hiện bàn phím hướng dẫn
                </label>
              )}
              {device === "touch" && <PracticeOptions sensitivity={sensitivity} setSensitivity={setSensitivity} inverted={inverted} setInverted={setInverted} />}
            </div>
            {device === "touch" && <p className="text-sm text-muted">Bấm Chạy tiếp ở tư thế cầm máy thẳng – máy hiệu chỉnh lại vị trí thẳng.</p>}
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={resume}>
                <Play className="size-5" aria-hidden /> Chạy tiếp
              </Button>
              <Button variant="secondary" onClick={() => void finish()}>
                <X className="size-5" aria-hidden /> Kết thúc buổi thử
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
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
    <button type="button" aria-label={label} title={label} onClick={onClick} className="inline-flex size-11 items-center justify-center rounded-xl bg-ink/75 text-white">
      {children}
    </button>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex min-w-8 items-center justify-center rounded-md border-2 border-ink/20 border-b-4 bg-white px-1.5 font-mono font-bold">{children}</kbd>;
}

export function ImeWarning() {
  return (
    <p className="rounded-xl bg-danger-soft p-3 text-sm font-bold text-danger-ink">
      Có vẻ bộ gõ tiếng Việt (Unikey / EVKey…) đang bật chế độ gõ dấu – các phím W, S, A, D có thể bị biến thành chữ có dấu. Hãy chuyển bộ gõ sang
      “E” (tiếng Anh) trước khi chơi.
    </p>
  );
}

export function KeyGuide() {
  const groups: { hand: "left" | "right"; title: string }[] = [
    { hand: "left", title: "Tay trái" },
    { hand: "right", title: "Tay phải" },
  ];
  return (
    <div className="grid gap-3 text-left sm:grid-cols-2">
      {groups.map((g) => (
        <ul key={g.hand} className="grid content-start gap-1 rounded-2xl bg-white p-3">
          <li className="font-bold">{g.title}</li>
          {(Object.keys(KEY_LABELS) as KeyAction[])
            .filter((a) => KEY_LABELS[a].hand === g.hand)
            .map((a) => (
              <li key={a} className="flex items-center gap-2 text-sm">
                <Kbd>{KEY_LABELS[a].key}</Kbd> {KEY_LABELS[a].text}
              </li>
            ))}
        </ul>
      ))}
    </div>
  );
}

function VirtualKeys({ refs }: { refs: React.MutableRefObject<Partial<Record<KeyAction, HTMLElement | null>>> }) {
  const rows: KeyAction[][] = [
    ["signalLeft", "signalRight", "lookLeft", "lookRight"],
    ["steerLeft", "signalOff", "steerRight", "leftGrip", "rightGrip", "throttle", "frontBrake"],
    ["rearBrake", "horn"],
  ];
  return (
    <div className="grid gap-1 rounded-xl bg-ink/60 p-1.5" aria-hidden>
      {rows.map((r, i) => (
        <div key={i} className="flex justify-center gap-1">
          {r.map((a) => (
            <span
              key={a}
              ref={(el) => void (refs.current[a] = el)}
              title={KEY_LABELS[a].text}
              className={`inline-flex h-8 items-center justify-center rounded-md bg-white/85 px-2 font-mono text-xs font-bold text-ink data-[on=true]:bg-primary ${a === "horn" ? "w-40" : "min-w-8"}`}
            >
              {KEY_LABELS[a].key}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function TiltMeter({ angle, zero }: { angle: number | null; zero: number | null }) {
  const deg = angle === null ? null : ((angle - (zero ?? 0)) * 180) / Math.PI;
  return (
    <div className="mx-auto flex h-16 w-40 items-center justify-center rounded-2xl bg-white" aria-live="polite">
      {deg === null ? (
        <span className="text-sm text-muted">Đang đọc cảm biến…</span>
      ) : (
        <span className="inline-block h-2 w-28 rounded-full bg-ink" style={{ transform: `rotate(${Math.max(-60, Math.min(60, deg))}deg)` }} />
      )}
    </div>
  );
}

function PracticeOptions(p: { sensitivity: number; setSensitivity: (n: number) => void; inverted: boolean; setInverted: (b: boolean) => void }) {
  return (
    <details className="rounded-xl bg-white p-3 text-left text-sm">
      <summary className="cursor-pointer font-bold">Tuỳ chỉnh (chế độ luyện tập)</summary>
      <label className="mt-2 flex items-center gap-2">
        Độ nhạy nghiêng
        <input
          type="range"
          min={12}
          max={40}
          step={1}
          value={52 - p.sensitivity}
          onChange={(e) => p.setSensitivity(52 - Number(e.target.value))}
          className="flex-1"
        />
      </label>
      <p className="text-muted">Nghiêng {p.sensitivity}° là lái hết cỡ (chuẩn {CONTROL.tiltFullDeg}°).</p>
      <label className="mt-2 flex items-center gap-2">
        <input type="checkbox" checked={p.inverted} onChange={(e) => p.setInverted(e.target.checked)} /> Đảo chiều nghiêng (nếu nghiêng phải mà xe rẽ trái)
      </label>
    </details>
  );
}

function Summary({ summary, device, onAgain }: { summary: { stats: TrialStats; fps: number | null; saved: boolean | null }; device: DeviceKind; onAgain: () => void }) {
  const s = summary.stats;
  const rows: [string, string][] = [
    ["Thiết bị", DEVICE_NAME[device]],
    ["Thời gian", `${Math.round(s.durationSec)} giây (đang chạy ${Math.round(s.movingSec)} giây)`],
    ["Quãng đường", `${Math.round(s.distanceM)} m · nhanh nhất ${Math.round(s.maxSpeedKmh)} km/h`],
    ["Cảnh báo “Hai tay trên tay lái”", `${s.oneHandWarnings} lần (thành lỗi: ${s.oneHandFaults})`],
    ["Mất thăng bằng", `${s.footDowns} lần chạm chân · ${s.falls} lần đổ xe`],
    ["Bánh xe chạm vạch", `${s.lineTouches} lần`],
    ["Còi · xi nhan · ngoái đầu", `${s.horns} · ${s.signals} · ${s.looks}`],
    ["Thời gian làm quen", s.familiarSec === null ? `chưa có đoạn ${CONTROL.familiarCleanSec} giây chạy “sạch”` : `${Math.round(s.familiarSec)} giây`],
    ["Khung hình / giây", summary.fps === null ? "—" : `${Math.round(summary.fps)}`],
  ];
  return (
    <Shell>
      <p className="text-sm font-bold uppercase tracking-wide text-muted">Sa hình A1 · Bản thử điều khiển</p>
      <h1 className="text-2xl">Kết quả buổi thử</h1>
      <p className="max-w-md text-sm text-muted">Bản thử CHƯA chấm điểm theo Thông tư – chỉ ghi lại để thầy cô xem cảm giác điều khiển có dễ dùng không.</p>
      <dl className="card grid w-full max-w-lg gap-1 p-4 text-left text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 border-b border-line py-1 last:border-0">
            <dt className="text-muted">{k}</dt>
            <dd className="text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm">
        {summary.saved === null
          ? "Đang gửi số liệu ẩn danh…"
          : summary.saved
            ? "Đã gửi số liệu ẩn danh cho thầy cô (không có tên, không có tài khoản)."
            : "Chưa gửi được số liệu (lượt quá ngắn hoặc chưa có mạng) – không ảnh hưởng gì tới bạn."}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="lg" onClick={onAgain}>
          <RotateCcw className="size-5" aria-hidden /> Chạy lại
        </Button>
        <LinkButton to="/sa-hinh-a1" variant="secondary" size="lg">
          Về trang Sa hình A1
        </LinkButton>
      </div>
      <p className="max-w-md text-sm text-muted">{SA_DISCLAIMER}</p>
    </Shell>
  );
}
