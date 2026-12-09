import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "zustand";
import { Armchair, ArrowRight, Box, Check, CircleCheck, Eye, EyeOff, Lightbulb, Map as MapIcon, Monitor, Search, X, ZoomIn, ZoomOut } from "lucide-react";
import type { GameProps } from "../../LevelShell";
import { SafeCanvas } from "../../components/SafeCanvas";
import type { ViewChannel } from "../../drive/driverView";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { Button } from "@/components/ui";
import { LEVEL, POINTS_PER_BIKE } from "./config";
import { mistakesOf, preparedRounds, roundScore, scoreOf, type LookPreset, type MirrorId } from "./logic";
import { createGheTaiXeStore } from "./store";
import { GheTaiXeScene, type BikeStatus, type LookCommand, type SceneMode, type TapOutcome } from "./Scene";
import { GheTaiXeBoard } from "./Board2D";
import { useLevelText } from "../levelText";
import { useTx } from "@/i18n/tx";

/** Bảng dưới (điện thoại) lúc tìm xe nhỏ hơn để nhìn cabin rộng hơn; lúc xem kết quả cao hơn. */
const SHEET_LOOK = 0.34;
const SHEET_REVEAL = 0.46;

/** Thấy qua đâu – lời ngắn cho từng cách nhìn. */
export const CHANNEL_TEXT: Record<ViewChannel, string> = {
  direct: "qua kính chắn gió",
  left: "trong gương trái",
  right: "trong gương phải",
  convex: "trong gương cầu lồi",
};
const CHANNEL_CHIP: Record<ViewChannel, string> = {
  direct: "Kính chắn gió",
  left: "Gương trái",
  right: "Gương phải",
  convex: "Gương cầu lồi",
};

const PRESETS: { id: LookPreset; label: string }[] = [
  { id: "left", label: "Gương trái" },
  { id: "front", label: "Nhìn thẳng" },
  { id: "right", label: "Gương phải" },
];
const MIRROR_PRESET: Record<MirrorId, LookPreset> = { left: "left", right: "right", convex: "right" };

/** Phím tắt trên máy tính: mũi tên nhìn quanh, + − phóng to / thu nhỏ. */
const PAN_STEP = 6;
const ZOOM_IN = 0.8;

const VIEW_BTN = "inline-flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-md ring-1 ring-ink/10 hover:bg-cream";

function viewTab(on: boolean) {
  return `inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold disabled:opacity-40 ${on ? "bg-ink text-white" : "text-ink hover:bg-cream"}`;
}

type Toast = { id: number; text: string; tone: "safe" | "info" | "warn" };
/** Lệnh hướng nhìn chưa gắn số thứ tự. */
type LookInput = LookCommand extends infer T ? (T extends LookCommand ? Omit<T, "id"> : never) : never;

export default function GheTaiXeGame({ elapsed, onFinish, onExit }: GameProps) {
  const [store] = useState(createGheTaiXeStore);
  const state = useStore(store, (s) => s.state);
  const dispatch = useStore(store, (s) => s.dispatch);
  const rounds = useMemo(() => preparedRounds(), []);
  const current = rounds[state.round];
  const lt = useLevelText();
  const tx = lt.tx;
  const round = useMemo(() => lt.heavyObj(current.round), [lt, current]);
  const ch = (c: ViewChannel) => tx(CHANNEL_TEXT[c]);

  const [mode, setMode] = useState<"3d" | "2d">(() => (hasWebGL() ? "3d" : "2d"));
  const [view, setView] = useState<SceneMode>("cab");
  const [command, setCommand] = useState<LookCommand | null>(null);
  const [active, setActive] = useState<LookPreset | null>("front");
  const [visited, setVisited] = useState<ReadonlySet<LookPreset>>(new Set(["front"]));
  const [toast, setToast] = useState<Toast | null>(null);
  const [miss, setMiss] = useState<{ id: number; x: number; y: number } | null>(null);
  const [looked, setLooked] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true);
  const finished = useRef(false);

  useEffect(() => {
    if (state.phase === "done" && !finished.current) {
      finished.current = true;
      onFinish({ score: scoreOf(state.results), mistakes: mistakesOf(state.results) });
    }
  }, [state.phase, state.results, onFinish]);

  // Lời nhắn ngắn tự tắt
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast((t) => (t?.id === toast.id ? null : t)), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!miss) return;
    const id = window.setTimeout(() => setMiss((m) => (m?.id === miss.id ? null : m)), 1000);
    return () => window.clearTimeout(id);
  }, [miss]);

  const say = useCallback((text: string, tone: Toast["tone"]) => setToast((t) => ({ id: (t?.id ?? 0) + 1, text, tone })), []);

  const cmd = useCallback((c: LookInput) => {
    setCommand((prev) => ({ ...c, id: (prev?.id ?? 0) + 1 }) as LookCommand);
  }, []);
  const preset = useCallback(
    (p: LookPreset) => {
      cmd({ kind: "preset", preset: p });
      setActive(p);
      setVisited((v) => (v.has(p) ? v : new Set([...v, p])));
    },
    [cmd],
  );

  const onUserLook = useCallback(() => {
    setLooked(true);
    setActive(null);
  }, []);

  const lookPhase = state.phase === "look";
  const onTap = useCallback(
    (t: TapOutcome) => {
      if (!lookPhase) return;
      if (t.bike) {
        if (state.found[t.bike]) return say(tx("Xe này bạn tìm thấy rồi."), "info");
        dispatch({ type: "spot", bikeId: t.bike, via: t.channel });
        return say(tx("Thấy 1 xe máy {kenh}! +{n}", { kenh: ch(t.channel), n: POINTS_PER_BIKE }), "safe");
      }
      // Chạm vào gương chưa phóng to → nhìn gần gương đó
      if (t.mirror && active !== MIRROR_PRESET[t.mirror]) {
        preset(MIRROR_PRESET[t.mirror]);
        return say(t.mirror === "left" ? tx("Nhìn gần gương trái") : tx("Nhìn gần gương phải và gương cầu lồi"), "info");
      }
      setMiss((m) => ({ id: (m?.id ?? 0) + 1, x: t.x, y: t.y }));
      say(tx("Chỗ này không có xe máy."), "warn");
    },
    [lookPhase, state.found, dispatch, say, active, preset, tx], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Phím tắt (máy tính, thầy cô trình chiếu): mũi tên nhìn quanh, + − phóng to / thu nhỏ
  useEffect(() => {
    if (mode !== "3d" || view !== "cab") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const pan: Record<string, [number, number]> = { ArrowLeft: [-PAN_STEP, 0], ArrowRight: [PAN_STEP, 0], ArrowUp: [0, PAN_STEP], ArrowDown: [0, -PAN_STEP] };
      if (pan[e.key]) {
        e.preventDefault();
        cmd({ kind: "pan", yaw: pan[e.key][0], pitch: pan[e.key][1] });
        onUserLook();
      } else if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
        e.preventDefault();
        cmd({ kind: "zoom", factor: e.key === "+" || e.key === "=" ? ZOOM_IN : 1 / ZOOM_IN });
        onUserLook();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, view, cmd, onUserLook]);

  function finishRound() {
    dispatch({ type: "finish", t: elapsed() });
    setView("top");
    setToast(null);
  }
  function nextRound() {
    dispatch({ type: "next" });
    setView("cab");
    setActive("front");
    setVisited(new Set(["front"]));
    setToast(null);
  }
  function exit() {
    if (window.confirm(tx("Thoát màn chơi? Lượt này sẽ không được tính điểm."))) onExit();
  }

  const result = state.phase !== "look" ? state.results[state.round] : null;
  const status = useMemo(() => {
    const out: Record<string, BikeStatus> = {};
    for (const b of round.bikes) {
      if (state.phase === "look") out[b.id] = mode === "3d" && state.found[b.id] ? "found" : null;
      else out[b.id] = state.found[b.id] ? "found" : current.sights[b.id].best ? "missed" : "hidden";
    }
    return out;
  }, [round, state.phase, state.found, current, mode]);

  const liveFound = lookPhase && mode === "3d" ? Object.keys(state.found).length * POINTS_PER_BIKE : 0;
  const score = Math.min(LEVEL.maxScore, scoreOf(state.results) + liveFound);
  const isLast = state.round === rounds.length - 1;
  const foundList = Object.entries(state.found) as [string, ViewChannel][];
  const guessed = foundList.length + state.wrong.length;

  const board = (
    <GheTaiXeBoard
      prepared={current}
      phase={state.phase}
      found={state.found}
      wrong={state.wrong}
      onToggle={(id) => dispatch({ type: state.found[id] || state.wrong.includes(id) ? "unguess" : "guess", bikeId: id })}
    />
  );
  const sheetCls = lookPhase ? "max-h-[34%]" : "max-h-[46%]";
  const sceneArea = lookPhase ? "bottom-[34%]" : "bottom-[46%]";

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#E3F0F8] text-ink">
      {mode === "3d" ? (
        <SafeCanvas
          className="absolute inset-0"
          label={tx("Cảnh 3D: ngồi ghế tài xế xe tải – {ten}", { ten: round.title })}
          frameloop="demand"
          onError={() => setMode("2d")}
          fallback={<div className={`absolute inset-x-0 top-16 ${sceneArea} md:bottom-4 md:right-[432px]`}>{board}</div>}
        >
          <GheTaiXeScene
            prepared={current}
            phase={state.phase}
            status={status}
            mode={view}
            sheet={lookPhase ? SHEET_LOOK : SHEET_REVEAL}
            command={command}
            onTap={onTap}
            onUserLook={onUserLook}
            reducedMotion={reduced}
            touch={touch}
          />
        </SafeCanvas>
      ) : (
        <div className={`absolute inset-x-0 top-16 ${sceneArea} md:bottom-4 md:right-[432px]`}>{board}</div>
      )}

      {miss && (
        <span
          key={miss.id}
          aria-hidden
          className="pointer-events-none absolute z-10 inline-flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-danger-ink/85 text-white"
          style={{ left: miss.x, top: miss.y }}
        >
          <X className="size-5" />
        </span>
      )}

      {/* Điều khiển hướng nhìn – nằm trong phần cảnh còn trống */}
      {mode === "3d" && (
        <div className={`pointer-events-none absolute inset-x-0 top-16 ${sceneArea} md:bottom-0 md:right-[432px]`}>
          {view === "cab" && (
            <>
              <div role="group" aria-label={tx("Nhìn về phía")} className="pointer-events-auto absolute inset-x-3 top-3 flex justify-center gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active === p.id}
                    onClick={() => preset(p.id)}
                    className={`inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold shadow-md ring-1 ring-ink/10 ${
                      active === p.id ? "bg-ink text-white" : "bg-white/95 text-ink hover:bg-cream"
                    }`}
                  >
                    {lookPhase && visited.has(p.id) && p.id !== "front" && <Check className="size-4" aria-label={tx("đã nhìn")} />}
                    {tx(p.label)}
                  </button>
                ))}
              </div>
              {toast && (
                <p
                  key={toast.id}
                  role="status"
                  className={`absolute inset-x-3 top-[3.75rem] mx-auto w-fit max-w-[calc(100%-1.5rem)] rounded-2xl px-4 py-2 text-center text-sm font-bold shadow-md md:text-base ${
                    toast.tone === "safe" ? "bg-safe-ink text-white" : toast.tone === "warn" ? "bg-ink text-white" : "bg-white text-ink"
                  }`}
                >
                  {toast.text}
                </p>
              )}
              {!looked && lookPhase && (
                <p className="absolute bottom-3 left-3 max-w-[calc(100%-5.5rem)] rounded-2xl bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm">
                  {touch
                    ? tx("Vuốt để nhìn quanh · chụm 2 ngón để phóng to · chạm vào gương để nhìn gần")
                    : tx("Kéo chuột để nhìn quanh · lăn chuột để phóng to · bấm vào gương để nhìn gần · phím ← → ↑ ↓ + −")}
                </p>
              )}
              {!lookPhase && (
                <p className="absolute bottom-3 left-3 max-w-[calc(100%-5.5rem)] rounded-2xl bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm">
                  {tx("Màu đỏ “nhìn xuyên”: xe máy tài xế không thể thấy đang ở đó.")}
                </p>
              )}
              <div className="pointer-events-auto absolute bottom-3 right-3 flex flex-col gap-2">
                <button type="button" aria-label={tx("Phóng to")} onClick={() => cmd({ kind: "zoom", factor: ZOOM_IN })} className={VIEW_BTN}>
                  <ZoomIn className="size-5" aria-hidden />
                </button>
                <button type="button" aria-label={tx("Thu nhỏ")} onClick={() => cmd({ kind: "zoom", factor: 1 / ZOOM_IN })} className={VIEW_BTN}>
                  <ZoomOut className="size-5" aria-hidden />
                </button>
              </div>
            </>
          )}
          {view === "top" && !looked && (
            <p className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-2xl bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm">
              {touch ? tx("Vuốt để xoay 360° · chụm 2 ngón để lại gần, ra xa") : tx("Kéo chuột để xoay 360° · lăn chuột để lại gần, ra xa")}
            </p>
          )}
        </div>
      )}

      {/* Thanh trên cùng */}
      <header className="absolute inset-x-0 top-0 flex h-16 items-center gap-2 bg-gradient-to-b from-white/95 to-white/70 px-2 backdrop-blur md:px-4">
        <button
          type="button"
          onClick={exit}
          aria-label={tx("Thoát màn chơi")}
          className="inline-flex size-11 items-center justify-center rounded-full hover:bg-ink/10"
        >
          <X className="size-6" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-muted">{tx(LEVEL.title)}</p>
          <ol className="mt-1 flex gap-1.5" aria-label={tx("Tiến độ các tình huống")}>
            {rounds.map((p, i) => {
              const r = state.results[i];
              const perfect = r ? r.missed.length === 0 && r.wrong.length === 0 : false;
              const cls = r ? (perfect ? "bg-safe" : "bg-danger") : i === state.round ? "bg-primary" : "bg-line";
              return (
                <li key={p.round.id} className={`h-2 w-8 rounded-full ${cls}`}>
                  <span className="sr-only">
                    {tx("Tình huống {n}:", { n: i + 1 })}{" "}
                    {r ? (perfect ? tx("tìm đủ") : tx("còn bỏ sót")) : i === state.round ? tx("đang chơi") : tx("chưa chơi")}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <span className="rounded-full bg-primary px-3 py-1.5 text-sm font-extrabold" aria-live="polite">
          {tx("{n} điểm", { n: score })}
        </span>
        <button
          type="button"
          onClick={() => setMode(mode === "3d" ? "2d" : "3d")}
          disabled={mode === "2d" && !hasWebGL()}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-ink bg-white px-3 text-sm font-bold disabled:opacity-40"
          aria-label={mode === "3d" ? tx("Chuyển sang bản 2D nhẹ hơn") : tx("Chuyển sang bản 3D")}
        >
          {mode === "3d" ? <Monitor className="size-4" aria-hidden /> : <Box className="size-4" aria-hidden />}
          {mode === "3d" ? "2D" : "3D"}
        </button>
      </header>

      {/* Bảng điều khiển: dưới cùng (điện thoại) / bên phải (máy tính) */}
      <section
        className={`absolute inset-x-0 bottom-0 ${sheetCls} overflow-y-auto rounded-t-[28px] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(31_42_68/0.18)] md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:max-h-none md:w-[400px] md:rounded-[28px] md:p-6`}
        aria-live="polite"
      >
        <p className="text-sm font-bold text-muted">
          {tx("Tình huống {n}/{tong}", { n: state.round + 1, tong: rounds.length })} · {round.title}
        </p>

        {lookPhase && (
          <>
            <p className="mt-1 text-[15px] font-bold leading-snug md:text-[17px]">
              {mode === "3d"
                ? round.prompt
                : tx("Bản 2D: nhìn sơ đồ từ trên cao, chạm vào những xe máy mà bạn nghĩ tài xế THẤY ĐƯỢC (qua kính hoặc gương). Chạm lại để bỏ chọn.")}
            </p>
            {mode === "3d" ? (
              <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={tx("Xe máy bạn đã thấy")}>
                <span className="text-sm font-bold">
                  <Eye className="mr-1 inline size-4 align-[-3px]" aria-hidden />
                  {tx("Đã thấy {n} xe máy", { n: foundList.length })}
                </span>
                {foundList.map(([id, via]) => (
                  <span key={id} className="inline-flex items-center gap-1 rounded-full bg-safe-soft px-2 py-0.5 text-xs font-bold text-safe-ink">
                    <Check className="size-3.5" aria-hidden /> {tx(CHANNEL_CHIP[via])}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm font-bold">{tx("Đã chọn {n} xe", { n: guessed })}</p>
            )}
            <div className="sticky -bottom-4 -mx-4 mt-3 bg-white px-4 pb-1 pt-2 md:static md:mx-0 md:p-0">
              <Button className="w-full" size="lg" onClick={finishRound}>
                <Search className="size-5" aria-hidden /> {tx("Nhìn kỹ rồi – xem từ trên cao")}
              </Button>
            </div>
          </>
        )}

        {!lookPhase && result && (
          <div className="mt-2 flex flex-col gap-3">
            <RoundSummary
              found={Object.keys(result.found).length}
              visible={current.visible.length}
              hidden={current.hidden.length}
              wrong={result.wrong.length}
              points={roundScore(result)}
            />
            <ol className="grid gap-1.5" aria-label={tx("Từng xe máy")}>
              {round.bikes.map((b, i) => {
                const st = status[b.id];
                const sight = current.sights[b.id];
                const best = sight.best;
                let text: string;
                if (st === "found")
                  text =
                    mode === "3d"
                      ? tx("Bạn đã thấy {kenh}.", { kenh: ch(result.found[b.id] ?? best ?? "direct") })
                      : tx("Đúng – tài xế thấy xe này {kenh}.", { kenh: ch(best ?? "direct") });
                else if (st === "missed")
                  text =
                    best === "convex"
                      ? tx("Bỏ sót – xe này thấy được {kenh} (hình rất nhỏ).", { kenh: ch(best) })
                      : tx("Bỏ sót – xe này thấy được {kenh}.", { kenh: best ? ch(best) : "" });
                else text = [tx("Không thể thấy."), b.why ?? "", result.wrong.includes(b.id) ? tx("(Bạn đã chọn nhầm xe này.)") : ""].filter(Boolean).join(" ");
                return (
                  <li key={b.id} className="flex items-start gap-2 text-[15px] leading-snug">
                    <span
                      className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                        st === "found" ? "bg-safe-ink text-white" : st === "missed" ? "bg-primary text-ink" : "bg-danger-ink text-white"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span>{text}</span>
                  </li>
                );
              })}
            </ol>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
              <li className="inline-flex items-center gap-2">
                <span className="size-3.5 rounded-sm bg-danger/70" aria-hidden /> {tx("Tài xế không thể thấy")}
              </li>
              <li className="inline-flex items-center gap-2">
                <span className="size-3.5 rounded-sm bg-[#F28C28]/70" aria-hidden /> {tx("Chỉ thấy rất nhỏ trong gương cầu lồi")}
              </li>
            </ul>
            {mode === "3d" && (
              <div role="group" aria-label={tx("Cách xem")} className="flex w-fit gap-1 rounded-full bg-cream p-1">
                <button type="button" aria-pressed={view === "top"} onClick={() => setView("top")} className={viewTab(view === "top")}>
                  <MapIcon className="size-4" aria-hidden /> {tx("Từ trên cao")}
                </button>
                <button type="button" aria-pressed={view === "cab"} onClick={() => setView("cab")} className={viewTab(view === "cab")}>
                  <Armchair className="size-4" aria-hidden /> {tx("Ghế tài xế")}
                </button>
              </div>
            )}
            <p className="flex gap-2 rounded-2xl bg-primary-soft p-3 font-bold">
              <Lightbulb className="size-5 shrink-0" aria-hidden /> {round.takeaway}
            </p>
            <div className="sticky -bottom-4 -mx-4 bg-white px-4 pb-1 pt-2 md:static md:mx-0 md:p-0">
              <Button size="lg" className="w-full" onClick={nextRound}>
                {isLast ? tx("Xem kết quả") : tx("Tình huống tiếp")} <ArrowRight className="size-5" aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function RoundSummary({ found, visible, hidden, wrong, points }: { found: number; visible: number; hidden: number; wrong: number; points: number }) {
  const all = found === visible && wrong === 0;
  const tx = useTx("choi");
  return (
    <>
      <div className={`flex items-center gap-3 rounded-2xl p-3 ${all ? "bg-safe-soft text-safe-ink" : "bg-primary-soft text-ink"}`}>
        {all ? <CircleCheck className="size-8 shrink-0" aria-hidden /> : <Eye className="size-8 shrink-0" aria-hidden />}
        <div>
          <p className="text-lg font-extrabold leading-tight">{tx("Bạn thấy {n}/{tong} xe tài xế có thể thấy", { n: found, tong: visible })}</p>
          <p className="text-sm font-bold text-ink">
            {wrong > 0
              ? tx("+{n} điểm (trừ {tru} vì chọn nhầm {sai} xe)", { n: points, tru: wrong * POINTS_PER_BIKE, sai: wrong })
              : tx("+{n} điểm", { n: points })}
          </p>
        </div>
      </div>
      {hidden > 0 && (
        <div className="flex items-center gap-3 rounded-2xl bg-danger-soft p-3 text-danger-ink">
          <EyeOff className="size-8 shrink-0" aria-hidden />
          <p className="font-bold">{tx("{n} xe tài xế KHÔNG THỂ thấy – dù nhìn kỹ kính chắn gió và cả 3 gương.", { n: hidden })}</p>
        </div>
      )}
    </>
  );
}
