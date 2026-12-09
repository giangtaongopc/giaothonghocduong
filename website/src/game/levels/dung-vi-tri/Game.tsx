import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "zustand";
import {
  Armchair,
  ArrowRight,
  Bike,
  Box,
  CircleCheck,
  FastForward,
  Lightbulb,
  Map as MapIcon,
  Monitor,
  Orbit,
  Repeat,
  RotateCcw,
  RotateCw,
  TriangleAlert,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { GameProps } from "../../LevelShell";
import { SafeCanvas } from "../../components/SafeCanvas";
import type { ViewCommand, ViewCommandKind } from "../../components/ViewControls";
import { ZONE_INFO } from "../../logic/blindZone";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { Button } from "@/components/ui";
import { fxVibrate, playSound } from "@/fx/sound";
import { LEVEL } from "./config";
import { mistakesOf, preparedScenarios, scoreOf } from "./logic";
import { createDungViTriStore } from "./store";
import { DungViTriScene, type SceneView } from "./Scene";
import { DungViTriBoard } from "./Board2D";
import { QUICK_POLAR, quickAzimuth, type QuickView } from "./camera";
import { seatView, type SeatView } from "./seatView";
import { frontSightLine } from "./sightLine";
import { useLevelText } from "../levelText";

const SMALL_BTN = "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-white px-4 text-sm font-bold hover:bg-cream disabled:opacity-40";

const VIEW_BTN = "inline-flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-md ring-1 ring-ink/10 hover:bg-cream";

const QUICK_VIEWS: { id: QuickView; label: string }[] = [
  { id: "front", label: "Trước" },
  { id: "right", label: "Hông phải" },
  { id: "rear", label: "Sau" },
  { id: "top", label: "Trên cao" },
];

/** Ngồi ghế tài xế nhìn ra: tài xế thấy bạn bằng cách nào (seatView.ts – cùng hình học cabin, gương đang vẽ). */
const SEAT_TEXT: Record<SeatView, { text: string; cls: string }> = {
  direct: { text: "Tài xế thấy bạn qua kính chắn gió", cls: "bg-safe-ink text-white" },
  right: { text: "Tài xế thấy bạn trong gương phải – nếu nhìn gương đúng lúc", cls: "bg-info text-white" },
  left: { text: "Tài xế thấy bạn trong gương trái – nếu nhìn gương đúng lúc", cls: "bg-info text-white" },
  convex: { text: "Tài xế chỉ thấy bạn rất nhỏ trong gương cầu lồi – rất dễ bỏ sót", cls: "bg-primary text-ink" },
  hidden: { text: "Tài xế KHÔNG thấy bạn", cls: "bg-danger-ink text-white" },
};

/** Phím tắt trên máy tính (thầy cô trình chiếu): mũi tên xoay / ngẩng / cúi, + − lại gần / ra xa. */
const KEYS: Record<string, ViewCommandKind> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  "+": "in",
  "=": "in",
  "-": "out",
  _: "out",
};

function viewTab(on: boolean) {
  return `inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold whitespace-nowrap disabled:opacity-40 ${on ? "bg-ink text-white" : "text-ink hover:bg-cream"}`;
}

const SIGNAL_TEXT = {
  right: "Đèn xanh! {Xe} bắt đầu rẽ phải…",
  left: "Đèn xanh! {Xe} bắt đầu rẽ trái…",
  none: "Đèn xanh! {Xe} bắt đầu chạy thẳng…",
  reverse: "{Xe} đang lùi…",
};

export default function DungViTriGame({ elapsed, onFinish, onExit }: GameProps) {
  const [store] = useState(createDungViTriStore);
  const state = useStore(store, (s) => s.state);
  const dispatch = useStore(store, (s) => s.dispatch);
  const prepared = useMemo(() => preparedScenarios(), []);
  const current = prepared[state.round];
  const lt = useLevelText();
  const tx = lt.tx;
  const scenario = useMemo(() => lt.heavyObj(current.scenario), [lt, current]);

  const [mode, setMode] = useState<"3d" | "2d">(() => (hasWebGL() ? "3d" : "2d"));
  const [flash, setFlash] = useState(0);
  const [lowPerf, setLowPerf] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  const skipRef = useRef(false);
  const finished = useRef(false);
  // Góc nhìn 3D: toàn cảnh, nhìn gần vị trí đang chọn (kéo xoay 360°, phóng to / thu nhỏ), hay ngồi ghế tài xế
  const [view, setView] = useState<SceneView>("overview");
  const [replayKey, setReplayKey] = useState(0);
  const [viewReset, setViewReset] = useState(0);
  const [viewCommand, setViewCommand] = useState<ViewCommand | null>(null);
  const [triedControls, setTriedControls] = useState(false);
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true);

  useEffect(() => {
    if (state.phase === "done" && !finished.current) {
      finished.current = true;
      onFinish({ score: scoreOf(state.results), mistakes: mistakesOf(state.results) });
    }
  }, [state.phase, state.results, onFinish]);

  useEffect(() => {
    if (state.phase === "choose") skipRef.current = false;
  }, [state.phase, state.round]);

  const handlePlaybackDone = useCallback(
    (hit: boolean) => {
      if (hit) {
        setFlash((f) => f + 1);
        playSound("alert.crash");
        if (!reduced) fxVibrate(180);
      } else playSound("ui.correct");
      window.setTimeout(() => dispatch({ type: "animationDone" }), hit ? 900 : 450);
    },
    [dispatch, reduced],
  );

  /**
   * Chọn vị trí → camera bay tới nhìn gần vị trí đó (bấm lại đúng ô đó: về góc nhìn mặc định của ô). Đang ngồi ghế
   * tài xế thì ngồi yên để so xem tài xế thấy từng vị trí ra sao.
   */
  const select = useCallback(
    (id: string) => {
      dispatch({ type: "select", slotId: id });
      setView((v) => (v === "driver" ? v : "focus"));
      setViewReset((k) => k + 1);
    },
    [dispatch],
  );
  const onUserControl = useCallback(() => setTriedControls(true), []);

  function showView(next: SceneView) {
    setView(next);
    setViewReset((k) => k + 1);
  }
  function viewCmd(kind: ViewCommandKind) {
    setViewCommand((c) => ({ id: (c?.id ?? 0) + 1, kind }));
  }
  function quickView(where: QuickView) {
    setViewCommand((c) => ({ id: (c?.id ?? 0) + 1, kind: "preset", azimuth: quickAzimuth(scenario.front.theta, where), polar: QUICK_POLAR[where] }));
  }

  useEffect(() => {
    if (mode !== "3d" || view === "driver") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const kind = KEYS[e.key];
      if (!kind) return;
      e.preventDefault();
      setViewCommand((c) => ({ id: (c?.id ?? 0) + 1, kind }));
      setTriedControls(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, view]);
  function nextRound() {
    dispatch({ type: "next" });
    setView("overview");
  }

  function exit() {
    if (window.confirm(tx("Thoát màn chơi? Lượt này sẽ không được tính điểm."))) onExit();
  }

  const lastResult = state.results[state.round];
  const selectedSlot = scenario.slots.find((s) => s.id === state.selected);
  const evaluation = state.selected ? current.evaluations[state.selected] : null;
  const score = scoreOf(state.results);
  const isLast = state.round === prepared.length - 1;
  const turning = scenario.signal === "left" || scenario.signal === "right";
  const seat = useMemo(() => (state.selected ? seatView(current, state.selected) : null), [current, state.selected]);
  const sightShown = view === "focus" && state.selected !== null && frontSightLine(current, state.selected) !== null;

  const board = (
    <DungViTriBoard prepared={current} phase={state.phase} selected={state.selected} onSelect={select} onPlaybackDone={handlePlaybackDone} skipRef={skipRef} />
  );

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#E3F0F8] text-ink">
      {/* Khu vực cảnh */}
      {mode === "3d" ? (
        <SafeCanvas
          className="absolute inset-0"
          label={tx("Cảnh 3D ngã tư: {ten}", { ten: scenario.title })}
          frameloop="demand"
          onLowPerformance={() => setLowPerf(true)}
          onError={() => setMode("2d")}
          fallback={<div className="absolute inset-x-0 bottom-[46%] top-16 md:bottom-4 md:right-[432px]">{board}</div>}
        >
          <DungViTriScene
            prepared={current}
            phase={state.phase}
            selected={state.selected}
            onSelect={select}
            onPlaybackDone={handlePlaybackDone}
            skipRef={skipRef}
            reducedMotion={reduced}
            view={view}
            viewReset={viewReset}
            viewCommand={viewCommand}
            onUserControl={onUserControl}
            replayKey={replayKey}
          />
        </SafeCanvas>
      ) : (
        <div className="absolute inset-x-0 bottom-[46%] top-16 md:bottom-4 md:right-[432px]">{board}</div>
      )}

      {flash > 0 && <div key={flash} className="pointer-events-none absolute inset-0 bg-danger/40 opacity-0 animate-flash" aria-hidden />}

      {/* Điều khiển góc nhìn 3D – nằm trong phần cảnh còn trống (trên bảng dưới / bên trái bảng phải) */}
      {mode === "3d" && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[46%] top-16 md:bottom-0 md:right-[432px]">
          {view === "driver" ? (
            <p
              aria-live="polite"
              className={`absolute inset-x-3 top-3 mx-auto w-fit max-w-[calc(100%-1.5rem)] rounded-2xl px-4 py-2 text-center text-sm font-bold shadow-md md:text-base ${
                seat ? SEAT_TEXT[seat].cls : "bg-ink text-white"
              }`}
            >
              {seat
                ? tx("Lúc xe chưa chạy: {txt}", { txt: tx(SEAT_TEXT[seat].text) })
                : tx("Đây là chỗ tài xế ngồi: kính chắn gió và 3 gương. Chọn một vị trí để xem tài xế có thấy bạn không.")}
            </p>
          ) : (
            <>
              <div role="group" aria-label={tx("Góc nhìn nhanh")} className="pointer-events-auto absolute left-3 top-3 flex flex-wrap gap-1.5">
                {QUICK_VIEWS.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => quickView(q.id)}
                    className="inline-flex min-h-11 items-center rounded-full bg-white/95 px-3 text-sm font-bold text-ink shadow-md ring-1 ring-ink/10 hover:bg-cream"
                  >
                    {tx(q.label)}
                  </button>
                ))}
              </div>
              {sightShown && (
                <p className="absolute left-3 top-[3.75rem] max-w-[min(26rem,calc(100%-5.5rem))] rounded-2xl bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm">
                  <span className="md:hidden">{tx("Vàng: tia nhìn tài xế · đỏ: tài xế không thấy")}</span>
                  <span className="hidden md:inline">
                    {tx("Đường vàng: tia nhìn của tài xế lướt sát mép kính chắn gió. Vùng đỏ thấp hơn tia – tài xế không thấy.")}
                  </span>
                </p>
              )}
              {!triedControls && (
                <p className="absolute bottom-[4.25rem] left-3 max-w-[calc(100%-5.5rem)] rounded-2xl bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm">
                  {touch
                    ? tx("Vuốt để xoay 360° · chụm 2 ngón để lại gần, ra xa")
                    : tx("Kéo chuột để xoay 360° · lăn chuột để lại gần, ra xa · phím ← → ↑ ↓ + −")}
                </p>
              )}
              <div className="pointer-events-auto absolute bottom-[4.25rem] right-3 flex flex-col gap-2 md:bottom-3">
                <button type="button" aria-label={tx("Lại gần")} onClick={() => viewCmd("in")} className={VIEW_BTN}>
                  <ZoomIn className="size-5" aria-hidden />
                </button>
                <button type="button" aria-label={tx("Ra xa")} onClick={() => viewCmd("out")} className={VIEW_BTN}>
                  <ZoomOut className="size-5" aria-hidden />
                </button>
                <button type="button" aria-label={tx("Xoay sang trái")} onClick={() => viewCmd("left")} className={VIEW_BTN}>
                  <RotateCcw className="size-5" aria-hidden />
                </button>
                <button type="button" aria-label={tx("Xoay sang phải")} onClick={() => viewCmd("right")} className={VIEW_BTN}>
                  <RotateCw className="size-5" aria-hidden />
                </button>
              </div>
            </>
          )}
          <div
            role="group"
            aria-label={tx("Cách xem")}
            className="pointer-events-auto absolute bottom-3 left-3 flex max-w-[calc(100%-1.5rem)] gap-1 rounded-full bg-white p-1 shadow-md ring-1 ring-ink/10"
          >
            <button type="button" aria-pressed={view === "overview"} onClick={() => showView("overview")} className={viewTab(view === "overview")}>
              <MapIcon className="hidden size-4 min-[400px]:block" aria-hidden /> {tx("Toàn cảnh")}
            </button>
            <button
              type="button"
              aria-pressed={view === "focus"}
              disabled={!selectedSlot}
              onClick={() => showView("focus")}
              className={viewTab(view === "focus")}
            >
              <Bike className="hidden size-4 min-[400px]:block" aria-hidden />{" "}
              {selectedSlot ? tx("Vị trí {n}", { n: scenario.slots.indexOf(selectedSlot) + 1 }) : tx("Vị trí")}
            </button>
            <button type="button" aria-pressed={view === "driver"} onClick={() => showView("driver")} className={viewTab(view === "driver")}>
              <Armchair className="hidden size-4 min-[400px]:block" aria-hidden /> <span className="md:hidden">{tx("Ghế lái")}</span>
              <span className="hidden md:inline">{tx("Ghế tài xế")}</span>
            </button>
          </div>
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
            {prepared.map((p, i) => {
              const r = state.results[i];
              const cls = r ? (r.safe ? "bg-safe" : "bg-danger") : i === state.round ? "bg-primary" : "bg-line";
              return (
                <li key={p.scenario.id} className={`h-2 w-8 rounded-full ${cls}`}>
                  <span className="sr-only">
                    {tx("Tình huống {n}: {tt}", {
                      n: i + 1,
                      tt: r ? (r.safe ? tx("an toàn") : tx("nguy hiểm")) : i === state.round ? tx("đang chơi") : tx("chưa chơi"),
                    })}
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
          aria-label={tx(mode === "3d" ? "Chuyển sang bản 2D nhẹ hơn" : "Chuyển sang bản 3D")}
        >
          {mode === "3d" ? <Monitor className="size-4" aria-hidden /> : <Box className="size-4" aria-hidden />}
          {mode === "3d" ? "2D" : "3D"}
        </button>
      </header>

      {lowPerf && mode === "3d" && (
        <div className="absolute left-1/2 top-20 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-white shadow-lg">
          {tx("Máy hơi chậm?")}
          <button type="button" className="font-bold text-primary underline" onClick={() => setMode("2d")}>
            {tx("Chuyển sang 2D")}
          </button>
        </div>
      )}

      {/* Bảng điều khiển: dưới cùng (điện thoại) / bên phải (máy tính) */}
      <section
        className="absolute inset-x-0 bottom-0 max-h-[46%] overflow-y-auto rounded-t-[28px] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(31_42_68/0.18)] md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:max-h-none md:w-[400px] md:rounded-[28px] md:p-6"
        aria-live="polite"
      >
        <p className="text-sm font-bold text-muted">
          {tx("Tình huống {n}/{tong}", { n: state.round + 1, tong: prepared.length })} · {scenario.title}
        </p>

        {state.phase === "choose" && (
          <>
            <p className="mt-1 text-[17px] font-bold leading-snug">{scenario.prompt}</p>
            <div role="radiogroup" aria-label={tx("Chọn vị trí dừng xe")} className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-1">
              {scenario.slots.map((s, i) => {
                const on = s.id === state.selected;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={tx("Vị trí {n}: {ten}", { n: i + 1, ten: s.label })}
                    onClick={() => select(s.id)}
                    className={`flex min-h-14 items-center gap-2 rounded-2xl border-2 px-2.5 py-2 text-left text-[15px] font-medium leading-tight transition-colors md:gap-3 md:px-3 md:text-base ${
                      on ? "border-ink bg-primary" : "border-line bg-white hover:border-primary"
                    }`}
                  >
                    <span className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full font-extrabold ${on ? "bg-white" : "bg-cream"}`}>
                      {i + 1}
                    </span>
                    <span className="md:hidden">{s.short}</span>
                    <span className="hidden md:inline">{s.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="sticky -bottom-4 -mx-4 mt-3 bg-white px-4 pb-1 pt-2 md:static md:mx-0 md:p-0">
              <Button className="w-full" size="lg" disabled={!state.selected} onClick={() => dispatch({ type: "confirm", t: elapsed() })}>
                {state.selected ? tx("Xác nhận – Đèn xanh!") : tx("Chọn một vị trí trước nhé")}
              </Button>
            </div>
          </>
        )}

        {state.phase === "animating" && (
          <div className="mt-2 flex flex-col gap-3">
            <p className="text-lg font-bold">{lt.heavy(SIGNAL_TEXT[scenario.signal])}</p>
            <p className="text-muted">{lt.heavy("Vùng đỏ là nơi tài xế không nhìn thấy. Xem {xe} có đi qua chỗ bạn không!")}</p>
            <Button variant="secondary" onClick={() => (skipRef.current = true)}>
              <FastForward className="size-5" aria-hidden /> Tua nhanh
            </Button>
          </div>
        )}

        {state.phase === "feedback" && lastResult && selectedSlot && (
          <div className="mt-2 flex flex-col gap-3">
            <div className={`flex items-center gap-3 rounded-2xl p-3 ${lastResult.safe ? "bg-safe-soft text-safe-ink" : "bg-danger-soft text-danger-ink"}`}>
              {lastResult.safe ? <CircleCheck className="size-8 shrink-0" aria-hidden /> : <TriangleAlert className="size-8 shrink-0" aria-hidden />}
              <div>
                <p className="text-xl font-extrabold">{lastResult.safe ? tx("An toàn! +25 điểm") : tx("Nguy hiểm!")}</p>
                <p className="text-sm font-bold text-ink">{tx("Bạn chọn: {ten}", { ten: selectedSlot.label })}</p>
              </div>
            </div>
            <p className="text-[16px] leading-relaxed">{selectedSlot.note}</p>
            {mode === "3d" && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setReplayKey((k) => k + 1)} className={SMALL_BTN}>
                  <Repeat className="size-4" aria-hidden /> {tx("Xem lại chậm")}
                </button>
                <button type="button" disabled={view === "driver"} onClick={() => viewCmd("orbit")} className={SMALL_BTN}>
                  <Orbit className="size-4" aria-hidden /> {tx("Quay một vòng")}
                </button>
              </div>
            )}
            {evaluation && evaluation.zones.length > 0 && (
              <p className="text-[15px] text-muted">
                {tx("Bạn nằm trong:")} <strong className="text-ink">{evaluation.zones.map((z) => tx(ZONE_INFO[z].name).toLowerCase()).join(", ")}</strong>.
              </p>
            )}
            {turning && (
              <ul className="flex flex-wrap gap-3 text-sm font-bold">
                <li className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-6 rounded bg-primary" aria-hidden /> {tx("Đường đi của mũi xe")}
                </li>
                <li className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-6 rounded bg-danger" aria-hidden /> {tx("Đường đi của đuôi thùng")}
                </li>
              </ul>
            )}
            <p className="flex gap-2 rounded-2xl bg-primary-soft p-3 font-bold">
              <Lightbulb className="size-5 shrink-0" aria-hidden /> {scenario.takeaway}
            </p>
            <p className="text-sm text-muted">{tx("Vòng tròn xanh: vị trí an toàn · vòng tròn đỏ: vị trí nguy hiểm.")}</p>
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
