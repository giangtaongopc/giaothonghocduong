/**
 * Màn mở đầu GameStudio V2 (CINEMATIC INTRO – EARTH TO NGUYEN HUE, GDD V8.4 §7): che lúc cảnh game tải ngầm.
 *
 * - "cinematic": tự vẽ bằng Canvas 2D theo storyboard 0–3–6–9–12 s, rồi giao camera cho cảnh 3D bay xuống nhân vật (12–15 s).
 * - "video": phát video MP4/WebM do admin tải lên (phần quản trị); lỗi video → chuyển sang khung tĩnh, không chặn vào game.
 * - "static": máy yếu / mạng chậm / giảm chuyển động – một khung tĩnh tự vẽ + thanh tải.
 * Thanh tải là số tài nguyên đã tải thật / số đã biết (gs2Boot) – không phần trăm giả. Chưa tải xong thì giữ màn tải.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Boot } from "./bootStore";
import { INTRO_2D_SECONDS, bearingOfMinusZ, captionAt, enToGeo, introKeys, localToEn, stageAt, viewAt } from "./introPath";
import { drawIntro, prepareDetail, prepareIntroMap, type IntroData, type IntroMapJson, type NguyenHueJson } from "./introDraw";
import { fetchIntroMap, fetchNguyenHueJson } from "./sharedData";
import { startAdminMusic, startIntroAudio, type IntroAudio } from "./introAudio";

export type IntroMode = "cinematic" | "video" | "static";

const SCHOOL = { lat: 10.77926, lon: 106.70127 };
const FADE_MS = 750;
const SLOW_NET_MS = 25_000;

export function IntroCinematic({
  boot,
  mode: initialMode,
  video,
  lobby,
  reducedMotion,
  onDone,
}: {
  boot: Boot;
  mode: IntroMode;
  video: { url: string; poster?: string | null; credit?: string | null } | null;
  /** vị trí sảnh (toạ độ cảnh) – tâm khung hình cuối */
  lobby: { x: number; z: number };
  reducedMotion: boolean;
  onDone: () => void;
}) {
  const [mode, setMode] = useState<IntroMode>(initialMode);
  const snap = useSyncExternalStore(boot.subscribe, boot.snapshot, boot.snapshot);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState<IntroData | null>(null);
  const dataRef = useRef<IntroData | null>(null);
  const [t, setT] = useState(0);
  const [phase, setPhase] = useState<"play" | "wait" | "out">(initialMode === "static" ? "wait" : "play");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const skip = useRef(false);
  const [slow, setSlow] = useState(false);
  const mppRef = useRef(0);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const audio = useRef<IntroAudio | null>(null);
  const soundToken = useRef(0);
  const volumeRef = useRef(0.6);
  const videoRef = useRef<HTMLVideoElement>(null);

  // dữ liệu vẽ: đất liền + phố (không thiết yếu) và bản đồ Nguyễn Huệ (dùng chung với cảnh game)
  useEffect(() => {
    let alive = true;
    const base: IntroData = {
      school: SCHOOL,
      land: null,
      islands: [],
      borders: null,
      labels: [],
      city: null,
      detail: null,
      lobby: [0, 0],
      bearing: 0,
      cityRadius: 10_000,
    };
    const update = (patch: Partial<IntroData>) => {
      if (!alive) return;
      dataRef.current = { ...(dataRef.current ?? base), ...patch };
      setData(dataRef.current);
    };
    fetchIntroMap()
      .then((j) => update(prepareIntroMap(j as IntroMapJson)))
      .catch(() => undefined);
    fetchNguyenHueJson()
      .then((j) => {
        const nh = j as NguyenHueJson;
        update({ detail: prepareDetail(nh), lobby: localToEn(nh.frame, lobby.x, lobby.z), bearing: bearingOfMinusZ(nh.frame) });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [lobby.x, lobby.z]);

  const keys = useMemo(() => {
    if (!data?.detail) return null;
    const frameLobby = enToGeo(SCHOOL, data.lobby[0], data.lobby[1]);
    return { list: introKeys(SCHOOL, { ...frameLobby, bearing: data.bearing }) };
  }, [data?.detail, data?.lobby, data?.bearing]);

  // vòng vẽ
  useEffect(() => {
    if (mode === "video") return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const start = performance.now();
    let raf = 0;
    let lastUi = -1;
    const fallbackKeys = introKeys(SCHOOL, { ...SCHOOL, bearing: 0 });
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      let tt = mode === "static" ? INTRO_2D_SECONDS : (now - start) / 1000;
      if (skip.current || phaseRef.current !== "play") tt = Math.max(tt, INTRO_2D_SECONDS);
      const d = dataRef.current;
      const list = keys?.list ?? fallbackKeys;
      const view = viewAt(list, tt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (d) mppRef.current = drawIntro(ctx, view, d, { w, h, t: (now - start) / 1000 });
      else {
        ctx.fillStyle = "#050813";
        ctx.fillRect(0, 0, w, h);
      }
      const ui = Math.floor(tt * 4);
      if (ui !== lastUi) {
        lastUi = ui;
        setT(tt);
      }
      if (phaseRef.current === "play" && tt >= INTRO_2D_SECONDS) setPhase("wait");
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [mode, keys]);

  // mạng chậm
  useEffect(() => {
    const id = window.setTimeout(() => setSlow(true), SLOW_NET_MS);
    return () => window.clearTimeout(id);
  }, []);

  // giao cảnh khi đã hết phần mở đầu (hoặc bỏ qua) VÀ game sẵn sàng
  const finishing = useRef(false);
  useEffect(() => {
    if (phase !== "wait" || !snap.ready || finishing.current) return;
    finishing.current = true;
    const cv = canvasRef.current;
    const h = cv?.clientHeight ?? window.innerHeight;
    const w = cv?.clientWidth ?? window.innerWidth;
    const mpp = mode === "cinematic" && mppRef.current > 0 ? mppRef.current : 70 / (Math.min(w, h) / 2);
    boot.handoff = { x: lobby.x, z: lobby.z, metersPerPx: reducedMotion ? 0 : mpp, at: performance.now() };
    boot.covering = false;
    audio.current?.whoosh(0);
    setPhase("out");
    // không huỷ hẹn giờ khi phase đổi (effect chạy lại) – chỉ huỷ khi gỡ component
    doneTimer.current = window.setTimeout(() => {
      audio.current?.stop();
      audio.current = null;
      onDone();
    }, FADE_MS);
  }, [phase, snap.ready, boot, lobby.x, lobby.z, mode, reducedMotion, onDone]);
  const doneTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (doneTimer.current) window.clearTimeout(doneTimer.current);
    },
    [],
  );

  useEffect(() => () => audio.current?.stop(), []);

  const doSkip = useCallback(() => {
    skip.current = true;
    videoRef.current?.pause();
    setPhase((p) => (p === "play" ? "wait" : p));
  }, []);

  const tRef = useRef(0);
  tRef.current = t;
  const applySound = useCallback(
    (on: boolean, syncSite: boolean) => {
      setSoundOn(on);
      // bật / tắt tiếng chung của web (nút 🔊 trên thanh menu) – nhạc sảnh + lúc chơi đi theo lựa chọn này
      if (syncSite) void import("@/fx/store").then((s) => s.setSoundOn(on));
      if (videoRef.current) {
        videoRef.current.muted = !on;
        videoRef.current.volume = volumeRef.current;
      }
      if (mode === "video") return;
      const tk = ++soundToken.current;
      if (on && !audio.current) {
        // nhạc của nơi phát "game3d.intro" (mặc định Age of Wonder) – lỗi / quản trị tắt thì nhạc tự tổng hợp
        void startAdminMusic(volumeRef.current, () => (mode === "cinematic" ? tRef.current : 0)).then((a) => {
          if (tk !== soundToken.current || audio.current) {
            a?.stop();
            return;
          }
          audio.current = a ?? startIntroAudio(volumeRef.current);
        });
      }
      if (!on && audio.current) {
        audio.current.stop();
        audio.current = null;
      }
    },
    [mode],
  );
  const toggleSound = () => applySound(!soundOn, true);
  // học sinh đã bật tiếng trên web từ trước (nút 🔊 trên thanh menu) → phần mở đầu phát nhạc luôn
  useEffect(() => {
    let alive = true;
    void import("@/fx/store").then((s) => {
      if (alive && s.isSoundOn()) applySound(true, false);
    });
    // nạp sẵn bộ phát (nhỏ) để bấm "Âm thanh: bật" là nhạc vào gần như ngay
    void import("@/fx/sound").catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [applySound]);
  const changeVolume = (v: number) => {
    setVolume(v);
    volumeRef.current = v;
    if (videoRef.current) videoRef.current.volume = v;
    audio.current?.setVolume(v);
  };

  const caption = mode === "cinematic" ? captionAt(t) : mode === "static" ? "Hành trình của bạn bắt đầu từ đây." : null;
  const waiting = phase === "wait" && !snap.ready;
  const loadingNow = snap.items.filter((i) => i.state === "loading");
  const failed = snap.items.filter((i) => i.state === "failed" && i.essential);

  return (
    <section
      data-gsv2-intro={phase}
      aria-label="Phần mở đầu: từ Trái Đất đến phố đi bộ Nguyễn Huệ"
      className="absolute inset-0 z-40 overflow-hidden bg-[#050813] text-white transition-opacity ease-out"
      style={{ opacity: phase === "out" ? 0 : 1, transitionDuration: `${FADE_MS}ms`, pointerEvents: phase === "out" ? "none" : "auto" }}
    >
      {mode === "video" && video ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={video.url}
          poster={video.poster ?? undefined}
          autoPlay
          muted
          playsInline
          preload="auto"
          onEnded={() => setPhase((p) => (p === "play" ? "wait" : p))}
          onError={() => {
            // video lỗi: không chặn – chuyển sang khung tĩnh tự vẽ
            setMode("static");
            setPhase("wait");
          }}
        />
      ) : (
        <canvas ref={canvasRef} data-gs2-intro className="absolute inset-0 h-full w-full" aria-hidden />
      )}

      {/* chặng + lời dẫn */}
      {mode === "cinematic" && phase === "play" && (
        <p className="gs2-ph pointer-events-none absolute left-4 top-4 rounded-full bg-black/35 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur">
          {stageAt(t)}
        </p>
      )}
      {caption && (
        <p
          key={caption}
          className="gs2-ph pointer-events-none absolute inset-x-4 bottom-[max(11%,7.5rem)] mx-auto max-w-3xl animate-[gs2fade_900ms_ease-out] text-balance text-center text-xl font-extrabold leading-snug drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:text-[1.7rem]"
        >
          {caption}
        </p>
      )}
      {/* điện thoại (dọc hoặc ngang): chỉ giữ thanh + dòng trạng thái tải, bỏ nhãn chặng / lời dẫn (chủ dự án 04/12) */}
      <style>{`@keyframes gs2fade { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
      @media (max-width: 640px), (max-height: 500px) { .gs2-ph { display: none !important; } }`}</style>

      {/* điều khiển */}
      <div className="absolute right-3 top-3 flex flex-wrap items-center justify-end gap-2">
        <div className={`items-center gap-2 rounded-full bg-black/45 px-2 py-1 backdrop-blur ${mode === "static" ? "hidden" : "flex"}`}>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className="min-h-11 rounded-full px-3 text-sm font-bold text-white hover:bg-white/15"
            data-gsv2-intro-sound
          >
            {soundOn ? "🔊 Âm thanh: bật" : "🔇 Âm thanh: tắt"}
          </button>
          {soundOn && (
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              aria-label="Âm lượng phần mở đầu"
              className="w-24 accent-[#F6C945]"
            />
          )}
        </div>
        {phase === "play" && (
          <button
            type="button"
            onClick={doSkip}
            className="min-h-11 rounded-full bg-white px-4 text-sm font-extrabold text-slate-900 shadow hover:bg-[#F6C945]"
            data-gsv2-intro-skip
          >
            Bỏ qua phần mở đầu ⏭
          </button>
        )}
      </div>

      {/* thanh tải thật */}
      <div
        className={`absolute inset-x-0 bottom-0 px-4 pb-4 pt-6 transition-all ${waiting ? "bg-gradient-to-t from-black/80 to-transparent" : "bg-gradient-to-t from-black/45 to-transparent"}`}
      >
        <div className="mx-auto max-w-xl">
          {waiting && (
            <p className="mb-1 text-center text-base font-extrabold" aria-live="polite">
              {failed.length ? "Chưa tải được một số tài nguyên" : "Đang chuẩn bị sảnh phố đi bộ Nguyễn Huệ…"}
            </p>
          )}
          <div
            className="h-2 overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-label="Tiến độ tải game"
            aria-valuemin={0}
            aria-valuemax={snap.total}
            aria-valuenow={snap.done}
            aria-valuetext={`Đã tải ${snap.done}/${snap.total} tài nguyên`}
          >
            <div
              className="h-full rounded-full bg-[#F6C945] transition-[width] duration-300"
              style={{ width: `${snap.total ? (snap.done / snap.total) * 100 : 0}%` }}
            />
          </div>
          <p className="mt-1 text-center text-xs font-semibold text-white/85" data-gsv2-intro-progress>
            Đã tải {snap.done}/{snap.total} tài nguyên
            {loadingNow.length > 0 && ` · đang tải: ${loadingNow[0].label}${loadingNow.length > 1 ? ` (+${loadingNow.length - 1})` : ""}`}
            {snap.ready && phase === "play" && " · sẵn sàng"}
          </p>
          {failed.length > 0 && (
            <div className="mt-2 flex flex-col items-center gap-2 text-center text-sm">
              <p>Không tải được: {failed.map((f) => f.label).join(", ")}. Kiểm tra kết nối mạng rồi thử lại.</p>
              <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-full bg-white px-4 font-extrabold text-slate-900">
                Thử lại
              </button>
            </div>
          )}
          {waiting && slow && !failed.length && (
            <p className="mt-1 text-center text-xs text-white/80">Mạng đang chậm – game vẫn đang tải tiếp, em chờ thêm một chút nhé.</p>
          )}
          {/* ghi nguồn đầy đủ ở trang Minh bạch; tại chỗ chỉ giữ dòng ghi công tối thiểu theo giấy phép ODbL */}
          <p className="mt-1 text-center text-[10px] text-white/55">
            {mode === "video" && video?.credit ? `${video.credit} · ` : ""}
            <a href="/minh-bach#nguon-ban-do" target="_blank" rel="noreferrer" className="pointer-events-auto underline">
              © OpenStreetMap
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
