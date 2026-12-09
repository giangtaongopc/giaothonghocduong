// Một tình huống động (chế độ "Ít xe"): theo dõi kính + gương khi đèn và người đi đường chạy thật, chạm vào người mình
// thấy, tự bấm cho xe đi → xem lại từ trên cao (vệt đường đi, vùng tài xế không thể thấy, căn cứ luật). Mô phỏng tiến
// theo đồng hồ thật bằng bước cố định (sim.ts) nên "Xem lại" chạy y hệt lượt vừa chơi.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Orbit,
  RotateCw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ArrowRight,
  Box,
  Check,
  Eye,
  Footprints,
  Lightbulb,
  Map as MapIcon,
  Monitor,
  Armchair,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { SafeCanvas } from "../../components/SafeCanvas";
import type { ViewChannel } from "../../drive/driverView";
import { rectCorners, toWorld, type Vec2 } from "../../logic/geometry";
import { tractorFrame, trailerFrame, TRACTOR_RECT, TRAILER_RECT, type TruckState } from "../../logic/truck";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { Button } from "@/components/ui";
import { LawQuote } from "@/components/LawQuote";
import { blindCells, poseOf, type LookPreset, type MirrorId, type PreparedRound } from "../ghe-tai-xe/logic";
import { CHANNEL_TEXT } from "../ghe-tai-xe/Game";
import type { LookCommand } from "../ghe-tai-xe/Scene";
import { SPOT_POINTS } from "./config";
import type { ViewCommand, ViewCommandKind } from "../../components/ViewControls";
import { DynScene, WALK_SEC, type ActorLabel, type DynTap, type DynView, type SeatTarget } from "./DynScene";
import { seatName, type SeatKind } from "./SeatRig";
import type { ScenarioInfo } from "./scenarios";
import { dynMax, dynScore, type DynResult } from "./score";
import { canGo, createRun, DT, go, lightOn, stepRun, truckAt, truckAtGo, type Run } from "./sim";
import { HEAVY, setHeavy } from "../../logic/heavy";
import { guessQuality } from "../../drive/quality";
import { sightsNow } from "./pick";
import { TopDown2D } from "./TopDown2D";
import { localize, useTx } from "@/i18n/tx";

const SHEET_LOOK = 0.34;
/** Kết quả: bảng thấp như lúc theo dõi (chữ dài thì cuộn trong bảng, có nút thu gọn). */
const SHEET_REVEAL = 0.34;
/** Xe đang chạy: bảng gọn (đèn, số người đã thấy) – cảnh nhìn theo xe rộng hơn trên điện thoại. */
const SHEET_DRIVE = 0.22;
const PAN_STEP = 6;
const ZOOM_IN = 0.8;
const RANK: Record<ViewChannel, number> = { direct: 3, left: 2, right: 2, convex: 1 };
const CHIP: Record<ViewChannel, string> = { direct: "Kính chắn gió", left: "Gương trái", right: "Gương phải", convex: "Gương cầu lồi" };
const PRESETS: { id: LookPreset; label: string }[] = [
  { id: "left", label: "Gương trái" },
  { id: "front", label: "Nhìn thẳng" },
  { id: "right", label: "Gương phải" },
];
const MIRROR_PRESET: Record<MirrorId, LookPreset> = { left: "left", right: "right", convex: "right" };
const LIGHT_TEXT = { red: "Đèn đỏ", yellow: "Đèn vàng", green: "Đèn xanh", off: "" } as const;
const LIGHT_DOT = { red: "bg-danger", yellow: "bg-primary", green: "bg-safe", off: "bg-line" } as const;
const VIEW_BTN = "inline-flex size-11 items-center justify-center rounded-full bg-white text-ink shadow-md ring-1 ring-ink/10 hover:bg-cream";
/** Ghi vệt đường đi mỗi 0,2 s; cập nhật "đã từng thấy" mỗi 0,25 s (phép tính tầm nhìn khá nặng). */
const TRAIL_EVERY = 12;
const SEEN_EVERY = 15;

type Toast = { id: number; text: string; tone: "safe" | "info" | "warn" };
type LookInput = LookCommand extends infer T ? (T extends LookCommand ? Omit<T, "id"> : never) : never;

function viewTab(on: boolean) {
  return `inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold ${on ? "bg-ink text-white" : "text-ink hover:bg-cream"}`;
}

function truckCorners(s: TruckState): Vec2[] {
  return [...rectCorners(TRACTOR_RECT).map((c) => toWorld(c, tractorFrame(s))), ...rectCorners(TRAILER_RECT).map((c) => toWorld(c, trailerFrame(s)))];
}

function boxOf(pts: Vec2[], pad: number) {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return { minX: Math.min(...xs) - pad, maxX: Math.max(...xs) + pad, minY: Math.min(...ys) - pad, maxY: Math.max(...ys) + pad };
}

interface Props {
  sc: ScenarioInfo;
  /** Chữ nhỏ trên thanh trên cùng (tên trang / nhóm tình huống). */
  partLabel: string;
  elapsed: () => number;
  onDone: (r: DynResult) => void;
  onExit: () => void;
}

export function DynGame({ sc: raw, partLabel, elapsed, onDone, onExit }: Props) {
  const tx = useTx("gocNhin");
  // chữ của tình huống (tên, lời dẫn, tên người đi đường, giải thích) dịch theo thứ tiếng – id, số đo giữ nguyên
  const sc = useMemo(() => localize(raw, tx), [raw, tx]);
  // Mỗi tình huống một loại xe lớn (kích thước, cabin, gương dùng chung toàn web) – đặt trước khi cảnh đọc thông số
  setHeavy(sc.heavy);
  // Tạo lượt một lần (chế độ Nhiều xe: tạo lượt có chạy trước dòng xe nền – không làm lại mỗi lần vẽ)
  const runRef = useRef<Run>(null as unknown as Run);
  if (!runRef.current) runRef.current = createRun(sc);
  const [seat, setSeat] = useState<SeatTarget | null>(null);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  // Nhìn từ trên cao: nút xoay 360°, ngẩng / cúi, lại gần / ra xa, quay một vòng (như màn "Đứng đúng vị trí")
  const [viewCommand, setViewCommand] = useState<ViewCommand | null>(null);
  const viewCmd = useCallback((kind: ViewCommandKind) => setViewCommand((c) => ({ id: (c?.id ?? 0) + 1, kind })), []);
  // Đồ hoạ nhẹ: máy cảm ứng yếu ngay từ đầu, hoặc khi khung hình tụt kéo dài (SafeCanvas báo)
  const [lowGfx, setLowGfx] = useState(() => guessQuality() === "low");
  const lowRef = useRef(lowGfx);
  const finalRun = useRef<Run | null>(null);
  const [mode, setMode] = useState<"3d" | "2d">(() => (hasWebGL() ? "3d" : "2d"));
  const [phase, setPhase] = useState<"watch" | "drive" | "reveal">("watch");
  const [view, setView] = useState<DynView>("cab");
  const [command, setCommand] = useState<LookCommand | null>(null);
  const [active, setActive] = useState<LookPreset | null>("front");
  const [, setTick] = useState(0);
  const [spotted, setSpotted] = useState<Record<string, ViewChannel>>({});
  const [checked, setChecked] = useState(false);
  const [checkUntil, setCheckUntil] = useState(0);
  const [result, setResult] = useState<DynResult | null>(null);
  const [replaying, setReplaying] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [miss, setMiss] = useState<{ id: number; x: number; y: number } | null>(null);
  const [looked, setLooked] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  const [touch] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true);
  const seen = useRef<Record<string, ViewChannel | null>>(Object.fromEntries(sc.actors.map((a) => [a.id, null])));
  const trails = useRef<Record<string, Vec2[]>>(Object.fromEntries(sc.actors.map((a) => [a.id, []])));
  const replayGo = useRef<number | null>(null);
  const spottedRef = useRef(spotted);
  spottedRef.current = spotted;
  const checkedRef = useRef(checked);
  checkedRef.current = checked;

  const say = useCallback((text: string, tone: Toast["tone"]) => setToast((t) => ({ id: (t?.id ?? 0) + 1, text, tone })), []);
  const goLow = useCallback(() => {
    if (lowRef.current) return;
    lowRef.current = true;
    setLowGfx(true);
    say(tx("Máy hơi chậm – đã giảm độ nét gương cho mượt hơn."), "info");
  }, [say]);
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

  const finish = useCallback(
    (run: Run) => {
      finalRun.current = run;
      const r: DynResult = {
        scenarioId: sc.id,
        outcome: run.outcome ?? "timeout",
        spotted: spottedRef.current,
        seen: { ...seen.current },
        checked: checkedRef.current,
        went: run.goStep !== null,
        t: elapsed(),
      };
      setResult(r);
      setPhase("reveal");
      setView("top");
      setLooked(false);
      setToast(null);
      setCheckUntil(0);
    },
    [sc.id, elapsed],
  );

  // ---- Vòng lặp mô phỏng theo đồng hồ thật (bước cố định DT) -----------------------------------------------------
  const playing = phase !== "reveal" || replaying;
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let lastUi = 0;
    const loop = (now: number) => {
      acc += Math.min(0.1, (now - last) / 1000);
      last = now;
      const run = runRef.current;
      while (acc >= DT && !run.outcome) {
        if (replaying && replayGo.current !== null && run.step === replayGo.current) go(run);
        stepRun(run);
        acc -= DT;
        if (!replaying) {
          if (run.step % TRAIL_EVERY === 0) run.actors.forEach((a) => trails.current[a.id].push({ x: a.x, y: a.y }));
          if (run.step % SEEN_EVERY === 0) {
            const s = sightsNow(run);
            for (const a of sc.actors) {
              const b = s[a.id].best;
              const prev = seen.current[a.id];
              if (b && (!prev || RANK[b] > RANK[prev])) seen.current[a.id] = b;
            }
          }
        }
      }
      if (run.outcome) {
        if (replaying) setReplaying(false);
        else finish(run);
        setTick((x) => x + 1);
        return;
      }
      // Cập nhật giao diện (đồng hồ đèn, nút) 4 lần/giây – cảnh 3D tự đọc mô phỏng mỗi khung hình, không cần vẽ lại React
      if (now - lastUi > 250) {
        lastUi = now;
        setTick((x) => x + 1);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, replaying, finish, sc.actors]);

  const cmd = useCallback((c: LookInput) => setCommand((prev) => ({ ...c, id: (prev?.id ?? 0) + 1 }) as LookCommand), []);
  const preset = useCallback(
    (p: LookPreset) => {
      cmd({ kind: "preset", preset: p });
      setActive(p);
    },
    [cmd],
  );
  const onUserLook = useCallback(() => {
    setLooked(true);
    setActive(null);
  }, []);

  const tapEnabled = phase !== "reveal";
  const onTap = useCallback(
    (t: DynTap) => {
      if (!tapEnabled) return;
      if (t.actor) {
        const a = sc.actors.find((x) => x.id === t.actor)!;
        if (spottedRef.current[t.actor]) return say(tx("{ten}: bạn thấy rồi.", { ten: a.label }), "info");
        if (!t.sights[t.actor].channels.includes(t.channel)) return;
        // Chạm trúng = tài xế đang thấy người này qua kênh đó → chắc chắn đã "từng thấy"
        const prev = seen.current[t.actor];
        if (!prev || RANK[t.channel] > RANK[prev]) seen.current[t.actor] = t.channel;
        setSpotted((s) => ({ ...s, [t.actor!]: t.channel }));
        return say(tx("Thấy {ten} {kenh}! +{n}", { ten: a.label.toLowerCase(), kenh: tx(CHANNEL_TEXT[t.channel]), n: SPOT_POINTS }), "safe");
      }
      if (t.mirror && active !== MIRROR_PRESET[t.mirror]) {
        preset(MIRROR_PRESET[t.mirror]);
        return say(t.mirror === "left" ? tx("Nhìn gần gương trái") : tx("Nhìn gần gương phải và gương cầu lồi"), "info");
      }
      setMiss((m) => ({ id: (m?.id ?? 0) + 1, x: t.x, y: t.y }));
      say(tx("Chỗ này không có ai."), "warn");
    },
    [tapEnabled, sc.actors, say, active, preset, tx],
  );

  // Phím tắt khi nhìn từ trên cao: ← → xoay, ↑ ↓ ngẩng / cúi, + − lại gần / ra xa
  useEffect(() => {
    if (mode !== "3d" || view !== "top") return;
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
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tg = e.target as HTMLElement | null;
      if (tg && (tg.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(tg.tagName))) return;
      const kind = KEYS[e.key];
      if (!kind) return;
      e.preventDefault();
      viewCmd(kind);
      setLooked(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, view, viewCmd]);

  // Phím tắt máy tính: mũi tên nhìn quanh, + − phóng to / thu nhỏ
  useEffect(() => {
    if (mode !== "3d" || view !== "cab") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tg = e.target as HTMLElement | null;
      if (tg && (tg.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(tg.tagName))) return;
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

  function pressGo() {
    if (go(runRef.current)) {
      setPhase("drive");
      setCheckUntil(0);
      // Bắt đầu thực hiện: góc nhìn trở về mặc định (nhìn thẳng ra kính chắn gió, bỏ phóng to / xoay của lúc quan sát)
      preset("front");
      // Xe đã chạy: ẩn dòng gợi ý thao tác cho đỡ che cảnh (người chơi đã biết cách nhìn quanh)
      setLooked(true);
    }
  }
  function checkBehind() {
    setChecked(true);
    setCheckUntil(performance.now() + (mode === "3d" ? WALK_SEC * 1000 + 300 : 3200));
  }
  function replay() {
    const f = finalRun.current;
    if (!f) return;
    replayGo.current = f.goStep;
    runRef.current = createRun(sc);
    setReplaying(true);
  }
  function exit() {
    if (result) onDone(result);
    else if (window.confirm(tx("Bỏ tình huống này và quay về danh sách tình huống?"))) onExit();
  }

  const run = runRef.current;
  const light = lightOn(sc.light, sc.axis, run.t);
  const showCheck = checkUntil > performance.now();
  const can = canGo(run);
  const lookPhase = phase !== "reveal";

  // ---- Xem lại: hộp camera, vùng không thể thấy lúc đứng chờ, nhãn -------------------------------------------------
  // Xe đứng chờ: tư thế lúc đầu; xe đang chạy chậm (chuyển làn): tư thế lúc bấm đi – để vẽ vùng không thể thấy khi xem lại
  const startTruck = useMemo(() => (phase === "reveal" && finalRun.current ? truckAtGo(finalRun.current) : truckAt(sc, 0)), [sc, phase]);
  const blind = useMemo(() => (phase === "reveal" ? blindCells({ pose: poseOf(startTruck) } as PreparedRound) : null), [phase, startTruck]);
  const box = useMemo(() => {
    const f = finalRun.current;
    // Khung quanh xe lớn (lúc chờ + lúc dừng) và đoạn đường đi của người đi đường gần xe (≤ 12 m) – vệt xa hơn vẽ ra ngoài khung
    const truckPts: Vec2[] = [...truckCorners(startTruck), ...(f ? truckCorners(f.truck) : [])];
    const near = (p: Vec2) => truckPts.some((q) => Math.hypot(p.x - q.x, p.y - q.y) <= 12);
    const pts: Vec2[] = [...truckPts];
    if (phase === "reveal") for (const a of sc.actors) pts.push(...trails.current[a.id].filter(near));
    return boxOf(pts, 3);
    // Hộp camera chỉ tính lại khi đổi giai đoạn
  }, [phase, sc, startTruck]);
  const box2d = useMemo(() => {
    const c = sc.move.cruise?.stopS ?? 0;
    return boxOf([...truckCorners(truckAt(sc, 0)), ...truckCorners(truckAt(sc, c + sc.move.length, c))], 7);
  }, [sc]);
  // Ngồi vào xe khác: xe hai bánh của tình huống + tối đa 6 xe nền gần xe lớn nhất lúc kết thúc
  const seatOptions = useMemo(() => {
    if (phase !== "reveal") return [];
    const f = finalRun.current ?? runRef.current;
    const out: { target: SeatTarget; label: string }[] = [];
    sc.actors.forEach((a, i) => {
      if (a.kind !== "di-bo") out.push({ target: { source: "actor", index: i }, label: a.label });
    });
    const fr = tractorFrame(f.truck);
    (sc.traffic ?? [])
      .map((d, i) => ({ d, i, st: f.traffic[i] }))
      .filter((x) => x.st.on)
      .sort((a, b) => Math.hypot(a.st.x - fr.x, a.st.y - fr.y) - Math.hypot(b.st.x - fr.x, b.st.y - fr.y))
      .slice(0, 6)
      .forEach((x) =>
        out.push({ target: { source: "traffic", index: x.i }, label: tx(seatName(x.d.kind as SeatKind, x.d.heavy)).replace(/^./, (c) => c.toUpperCase()) }),
      );
    return out;
  }, [phase, sc, result, tx]);
  const hitId = (finalRun.current ?? run).hit?.id ?? null;
  const labels = useMemo<Record<string, ActorLabel> | null>(() => {
    if (!result) return null;
    const out: Record<string, ActorLabel> = {};
    sc.actors.forEach((a, i) => {
      const st = result.spotted[a.id] ? "found" : result.seen[a.id] ? "missed" : "hidden";
      out[a.id] = {
        n: i + 1,
        variant: st === "found" ? "safe" : st === "missed" ? "selected" : "danger",
        tag: a.id === hitId ? { text: tx("Va chạm"), tone: "danger" } : st === "hidden" ? { text: tx("Không thể thấy"), tone: "danger" } : undefined,
      };
    });
    return out;
  }, [result, sc.actors, hitId, tx]);

  const spottedSet = useMemo(() => new Set(Object.keys(spotted)), [spotted]);
  // Xem lại: bảng giải thích thu gọn được (như trang Điểm mù xe lớn) – cảnh 3D dùng cả màn hình
  const sheetMin = phase === "reveal" && sheetCollapsed;
  const driving = phase === "drive";
  const sheetCls = driving ? "max-h-[22%]" : "max-h-[34%]";
  const sceneArea = sheetMin ? "bottom-0" : driving ? "bottom-[22%]" : "bottom-[34%]";
  // Màn thấp (điện thoại xoay ngang): bảng hẹp 296 px – khớp SHORT_PANEL_PX bên DynScene
  const rightCls = sheetMin ? "md:right-0" : "md:right-[432px] md:[@media(max-height:500px)]:right-[316px]";
  const goHint = sc.requireGreen && light.state !== "green" ? tx("Chờ đèn xanh") : null;

  const plan2d = (
    <div className={`absolute inset-x-0 top-16 ${sceneArea} flex items-center justify-center p-3 md:bottom-4 ${rightCls}`}>
      <TopDown2D run={run} sc={sc} box={phase === "reveal" ? box : box2d} className="h-full max-h-full w-full max-w-full rounded-2xl" />
    </div>
  );

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#E3F0F8] text-ink">
      {mode === "3d" ? (
        <SafeCanvas
          className="absolute inset-0"
          label={tx("Cảnh 3D: ngồi ghế tài xế {xe} – {ten}", { xe: tx(HEAVY[sc.heavy].name), ten: sc.title })}
          frameloop="always"
          onError={() => setMode("2d")}
          onLowPerformance={goLow}
          fallback={plan2d}
        >
          <DynScene
            runRef={runRef}
            sc={sc}
            view={showCheck ? "walk" : view}
            sheet={sheetMin ? 0 : driving ? SHEET_DRIVE : lookPhase ? SHEET_LOOK : SHEET_REVEAL}
            panel={!sheetMin}
            command={command}
            tapEnabled={tapEnabled}
            onTap={onTap}
            onUserLook={onUserLook}
            spotted={spottedSet}
            labels={labels}
            trails={phase === "reveal" ? trails.current : null}
            blind={blind}
            blindHeading={poseOf(startTruck).h}
            box={box}
            hitId={phase === "reveal" ? hitId : null}
            seat={seat}
            viewCommand={viewCommand}
            lowGfx={lowGfx}
            onSlow={lowGfx ? undefined : goLow}
            reducedMotion={reduced}
            touch={touch}
          />
        </SafeCanvas>
      ) : (
        plan2d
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

      {/* Xuống xe kiểm tra phía sau: sơ đồ quanh xe (đang diễn ra) trong 3 giây */}
      {showCheck && mode === "3d" && (
        <p className="pointer-events-none absolute inset-x-3 top-[4.5rem] z-20 mx-auto flex w-fit items-center gap-2 rounded-2xl bg-ink/85 px-4 py-2 text-sm font-extrabold text-white md:text-base">
          <Footprints className="size-5" aria-hidden /> {tx("Bạn xuống xe, đi ra sau đuôi xe nhìn…")}
        </p>
      )}
      {showCheck && mode === "2d" && (
        <div className={`absolute inset-x-0 top-16 z-20 ${sceneArea} flex items-center justify-center bg-ink/40 p-3 md:bottom-4 ${rightCls}`}>
          <div className="w-full max-w-md rounded-3xl bg-white p-3 shadow-xl">
            <p className="flex items-center gap-2 px-1 pb-2 font-extrabold">
              <Footprints className="size-5" aria-hidden /> {tx("Bạn xuống xe nhìn quanh phía sau…")}
            </p>
            <TopDown2D run={run} sc={sc} box={boxOf(truckCorners(run.truck), 6)} className="mx-auto block h-[min(44vh,26rem)] w-full rounded-2xl" />
            <p className="px-1 pt-2 text-sm text-muted">{tx("Nhìn từ trên xuống · đầu xe hướng lên trên · chấm tròn: người đi bộ.")}</p>
          </div>
        </div>
      )}

      {mode === "3d" && (
        <div className={`pointer-events-none absolute inset-x-0 top-16 ${sceneArea} md:bottom-0 ${rightCls}`}>
          {view === "cab" && !showCheck && (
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
                  {/* Màn thấp (điện thoại xoay ngang): gợi ý một dòng ngắn cho đỡ che cảnh */}
                  <span className="[@media(max-height:500px)]:hidden">
                    {touch
                      ? tx("Vuốt để nhìn quanh · chụm 2 ngón để phóng to · chạm vào người bạn thấy (cả trong gương)")
                      : tx("Kéo chuột để nhìn quanh · lăn chuột để phóng to · bấm vào người bạn thấy (cả trong gương) · phím ← → ↑ ↓ + −")}
                  </span>
                  <span className="hidden [@media(max-height:500px)]:inline">
                    {touch ? tx("Vuốt để nhìn quanh · chạm vào người bạn thấy") : tx("Kéo để nhìn quanh · bấm vào người bạn thấy")}
                  </span>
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
          {view === "seat" && seat && (
            <p
              className={`absolute ${sheetMin ? "bottom-20" : "bottom-3"} left-3 max-w-[calc(100%-1.5rem)] rounded-2xl bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm`}
            >
              {tx("Đang ngồi trên {xe}", {
                xe: seatOptions.find((o) => o.target.source === seat.source && o.target.index === seat.index)?.label.toLowerCase() ?? tx("xe khác"),
              })}
              <span className="[@media(max-height:500px)]:hidden"> {tx("– ảnh trong gương là ảnh thật từ vị trí gương của xe này")}</span>
            </p>
          )}
          {view === "top" && !looked && (
            <p
              className={`absolute ${sheetMin ? "bottom-20" : "bottom-3"} left-3 max-w-[calc(100%-7.5rem)] rounded-2xl [@media(max-height:500px)]:max-w-[calc(100%-14rem)] bg-ink/85 px-3 py-1.5 text-xs font-medium text-white md:text-sm`}
            >
              {tx("Ô đỏ: chỗ tài xế không thể thấy lúc xe đứng chờ")}
              <span className="[@media(max-height:500px)]:hidden">
                {" "}
                · {touch ? tx("vuốt để xoay 360°, chụm 2 ngón để lại gần") : tx("kéo chuột để xoay 360°, lăn chuột để lại gần · phím ← → ↑ ↓ + −")}
              </span>
            </p>
          )}
          {view === "top" && (
            <div
              role="group"
              aria-label={tx("Điều khiển góc nhìn")}
              className={`pointer-events-auto absolute right-3 ${sheetMin ? "bottom-20" : "bottom-3"} grid grid-cols-2 gap-2 [@media(max-height:500px)]:grid-cols-4`}
            >
              {(
                [
                  ["in", "Lại gần", ZoomIn],
                  ["out", "Ra xa", ZoomOut],
                  ["left", "Xoay sang trái", RotateCcw],
                  ["right", "Xoay sang phải", RotateCw],
                  ["up", "Ngẩng lên", ChevronUp],
                  ["down", "Cúi xuống", ChevronDown],
                ] as const
              ).map(([k, label, Icon]) => (
                <button
                  key={k}
                  type="button"
                  aria-label={tx(label)}
                  title={tx(label)}
                  onClick={() => {
                    viewCmd(k);
                    setLooked(true);
                  }}
                  className={VIEW_BTN}
                >
                  <Icon className="size-5" aria-hidden />
                </button>
              ))}
              <button
                type="button"
                aria-label={tx("Quay một vòng 360 độ")}
                title={tx("Quay một vòng 360°")}
                onClick={() => {
                  viewCmd("orbit");
                  setLooked(true);
                }}
                className="col-span-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-sm font-bold text-ink shadow-md ring-1 ring-ink/10 hover:bg-cream"
              >
                <Orbit className="size-5" aria-hidden /> 360°
              </button>
            </div>
          )}
        </div>
      )}

      {/* Thanh trên cùng */}
      <header className="absolute inset-x-0 top-0 flex h-16 items-center gap-2 bg-gradient-to-b from-white/95 to-white/70 px-2 backdrop-blur md:px-4">
        <button
          type="button"
          onClick={exit}
          aria-label={tx("Về danh sách tình huống")}
          className="inline-flex size-11 items-center justify-center rounded-full hover:bg-ink/10"
        >
          <X className="size-6" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-muted">{tx(partLabel)}</p>
          <p className="truncate font-extrabold">{sc.short}</p>
        </div>
        {sc.light && lookPhase && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-sm font-extrabold tabular-nums text-white" aria-live="off">
            <span className={`size-3 rounded-full ${LIGHT_DOT[light.state]}`} aria-hidden />
            {Math.ceil(light.remain)}
            <span className="sr-only">{tx("{den} còn {n} giây", { den: tx(LIGHT_TEXT[light.state]), n: Math.ceil(light.remain) })}</span>
          </span>
        )}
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

      {/* Bảng điều khiển */}
      {sheetMin && (
        <button
          type="button"
          onClick={() => setSheetCollapsed(false)}
          aria-label={tx("Mở phần giải thích")}
          aria-controls="dyn-sheet"
          aria-expanded={false}
          title={tx("Mở phần giải thích")}
          className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-20 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-4 font-extrabold text-ink shadow-[var(--shadow-card)] hover:bg-cream md:right-4"
        >
          <ChevronUp className="size-5 md:hidden" aria-hidden />
          <ChevronLeft className="hidden size-5 md:block" aria-hidden /> {tx("Xem giải thích")}
        </button>
      )}
      <section
        id="dyn-sheet"
        className={`absolute inset-x-0 bottom-0 ${sheetMin ? "hidden" : ""} ${sheetCls} overflow-y-auto rounded-t-[28px] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(31_42_68/0.18)] md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:max-h-none md:w-[400px] md:rounded-[28px] md:p-6 md:[@media(max-height:500px)]:top-[4.25rem] md:[@media(max-height:500px)]:right-3 md:[@media(max-height:500px)]:bottom-3 md:[@media(max-height:500px)]:w-[296px] md:[@media(max-height:500px)]:rounded-3xl md:[@media(max-height:500px)]:p-4`}
        aria-live="polite"
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-bold text-muted">
            {sc.traffic ? tx("Nhiều xe") : tx("Ít xe")}
            {sc.rain ? ` · ${tx("trời mưa")}` : ""} · {sc.title}
          </p>
          {phase === "reveal" && (
            <button
              type="button"
              onClick={() => setSheetCollapsed(true)}
              aria-label={tx("Thu gọn phần giải thích")}
              aria-controls="dyn-sheet"
              aria-expanded
              title={tx("Thu gọn phần giải thích – xem cảnh 3D cả màn hình")}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-cream text-ink hover:bg-primary focus-visible:outline-info"
            >
              <ChevronDown className="size-5 md:hidden" aria-hidden />
              <ChevronRight className="hidden size-5 md:block" aria-hidden />
            </button>
          )}
        </div>

        {lookPhase && (
          <>
            <p
              className={`mt-1 text-[15px] font-bold leading-snug md:block md:text-[17px] md:[@media(max-height:500px)]:text-sm ${driving ? "hidden md:[@media(max-height:500px)]:hidden" : ""}`}
            >
              {mode === "3d" ? sc.prompt : tx("Bản 2D: sơ đồ từ trên cao (không chạm tìm người được). Tự quyết định lúc nào cho xe đi.")}
              {mode === "3d" && sc.rain && ` ${tx("Trời đang mưa: kính và gương khó nhìn hơn – quan sát chậm và kỹ hơn.")}`}
            </p>
            {sc.light && (
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-cream px-3 py-1 text-sm font-bold">
                <span className={`size-3 rounded-full ${LIGHT_DOT[light.state]}`} aria-hidden />{" "}
                {tx("{den} · còn {n} giây", { den: tx(LIGHT_TEXT[light.state]), n: Math.ceil(light.remain) })}
              </p>
            )}
            {mode === "3d" && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={tx("Người đi đường bạn đã thấy")}>
                <span className="text-sm font-bold">
                  <Eye className="mr-1 inline size-4 align-[-3px]" aria-hidden />
                  {tx("Đã thấy {n} người", { n: Object.keys(spotted).length })}
                </span>
                {Object.entries(spotted).map(([id, via]) => (
                  <span key={id} className="inline-flex items-center gap-1 rounded-full bg-safe-soft px-2 py-0.5 text-xs font-bold text-safe-ink">
                    <Check className="size-3.5" aria-hidden /> {tx(CHIP[via])}
                  </span>
                ))}
              </div>
            )}
            {phase === "watch" ? (
              <div className="sticky -bottom-4 -mx-4 mt-3 grid gap-2 bg-white px-4 pb-1 pt-2 md:static md:mx-0 md:p-0">
                {sc.checkBehind && (
                  <Button variant="secondary" className="w-full" onClick={checkBehind} disabled={showCheck}>
                    <Footprints className="size-5" aria-hidden /> {checked ? tx("Xuống xe kiểm tra lại") : tx("Xuống xe kiểm tra phía sau")}
                  </Button>
                )}
                <Button className="w-full" size="lg" onClick={pressGo} disabled={!can}>
                  <ArrowRight className="size-5" aria-hidden /> {goHint ?? sc.goLabel}
                </Button>
              </div>
            ) : (
              <p className="mt-3 rounded-2xl bg-primary-soft p-3 font-bold">{tx("Xe đang {viec}… tiếp tục theo dõi gương.", { viec: sc.move.verb })}</p>
            )}
          </>
        )}

        {phase === "reveal" && result && <Reveal sc={sc} result={result} hitId={hitId} replaying={replaying} onReplay={replay} />}
        {phase === "reveal" && result && mode === "3d" && seatOptions.length > 0 && (
          <div className="mt-3 rounded-2xl border-2 border-line p-3">
            <p className="font-extrabold">{tx("Ngồi vào xe khác – xem gương của họ")}</p>
            <p className="mt-0.5 text-sm text-muted">
              {tx("Chọn một xe rồi bấm “Xem lại”: thấy lại cả tình huống từ chỗ ngồi đó, qua gương chiếu hậu của chính xe đó.")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {seatOptions.map((o) => {
                const on = view === "seat" && seat?.source === o.target.source && seat.index === o.target.index;
                return (
                  <button
                    key={`${o.target.source}:${o.target.index}`}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setSeat(o.target);
                      setView("seat");
                      setLooked(false);
                    }}
                    className={`min-h-11 rounded-full border-2 px-3 text-sm font-bold ${on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-primary"}`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {phase === "reveal" && result && (
          <div className="mt-3 flex flex-col gap-3">
            {mode === "3d" && (
              <div role="group" aria-label={tx("Cách xem")} className="flex w-fit gap-1 rounded-full bg-cream p-1">
                <button type="button" aria-pressed={view === "top"} onClick={() => setView("top")} className={viewTab(view === "top")}>
                  <MapIcon className="size-4" aria-hidden /> {tx("Từ trên cao")}
                </button>
                <button type="button" aria-pressed={view === "cab"} onClick={() => setView("cab")} className={viewTab(view === "cab")}>
                  <Armchair className="size-4" aria-hidden /> {tx("Ghế tài xế")}
                </button>
                {view === "seat" && (
                  <span className={viewTab(true)}>
                    <Armchair className="size-4" aria-hidden /> {tx("Xe khác")}
                  </span>
                )}
              </div>
            )}
            <div className="sticky -bottom-4 -mx-4 grid gap-2 bg-white px-4 pb-1 pt-2 sm:grid-cols-2 md:static md:mx-0 md:p-0">
              <Button variant="secondary" onClick={replay} disabled={replaying}>
                <RotateCcw className="size-5" aria-hidden /> {replaying ? tx("Đang xem lại…") : tx("Xem lại")}
              </Button>
              <Button onClick={() => onDone(result)}>
                {tx("Về danh sách tình huống")} <ArrowRight className="size-5" aria-hidden />
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Reveal({ sc, result, hitId }: { sc: ScenarioInfo; result: DynResult; hitId: string | null; replaying: boolean; onReplay: () => void }) {
  const tx = useTx("gocNhin");
  const hit = sc.actors.find((a) => a.id === hitId);
  const hitTraffic = sc.traffic?.find((d) => d.id === hitId);
  const banner =
    result.outcome === "hit" && hitTraffic
      ? {
          cls: "bg-danger-soft text-danger-ink",
          Icon: TriangleAlert,
          title: tx("Va chạm! Xe đã chạm vào {xe} trong dòng xe.", { xe: tx(seatName(hitTraffic.kind as SeatKind, hitTraffic.heavy)) }),
          sub: tx("Đông xe: ngoài người trong tình huống, còn phải để ý cả dòng xe xung quanh qua kính và gương."),
        }
      : result.outcome === "hit"
        ? {
            cls: "bg-danger-soft text-danger-ink",
            Icon: TriangleAlert,
            title: tx("Va chạm! Xe đã chạm vào {ten}.", { ten: hit?.label.toLowerCase() ?? tx("người đi đường") }),
            sub: tx("Người đó đang ở chỗ tài xế không thể thấy."),
          }
        : result.outcome === "near"
          ? { cls: "bg-primary-soft text-ink", Icon: TriangleAlert, title: tx("Suýt va chạm!"), sub: tx("Thân xe đi sượt qua người đi đường chưa tới 1 m.") }
          : result.outcome === "safe"
            ? {
                cls: "bg-safe-soft text-safe-ink",
                Icon: ShieldCheck,
                title: tx("An toàn – bạn cho xe đi đúng lúc."),
                sub: tx("Bạn đã chờ người đi đường đi qua hết."),
              }
            : {
                cls: "bg-cream text-ink",
                Icon: Lightbulb,
                title: tx("Bạn chờ quá lâu."),
                sub: sc.requireGreen ? tx("Đèn đã hết xanh mà xe vẫn đứng yên.") : tx("Hết thời gian mà xe chưa đi."),
              };
  const pts = dynScore(sc, result);
  const max = dynMax(sc, result);
  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className={`flex items-center gap-3 rounded-2xl p-3 ${banner.cls}`}>
        <banner.Icon className="size-8 shrink-0" aria-hidden />
        <div>
          <p className="text-lg font-extrabold leading-tight">{banner.title}</p>
          <p className="text-sm font-bold text-ink">
            {banner.sub} · {tx("{n}/{max} điểm", { n: pts, max })}
          </p>
        </div>
      </div>
      <ol className="grid gap-1.5" aria-label={tx("Từng người đi đường")}>
        {sc.actors.map((a, i) => {
          const via = result.spotted[a.id];
          const best = result.seen[a.id];
          const text = via
            ? tx("{ten}: bạn đã thấy {kenh}.", { ten: a.label, kenh: tx(CHANNEL_TEXT[via]) })
            : best
              ? tx("{ten}: bỏ sót – lúc bạn theo dõi, người này hiện {kenh}.", { ten: a.label, kenh: tx(CHANNEL_TEXT[best]) })
              : `${tx("{ten}: suốt lúc chờ, tài xế không thể thấy.", { ten: a.label })} ${sc.why[a.id] ?? ""}`;
          return (
            <li key={a.id} className="flex items-start gap-2 text-[15px] leading-snug">
              <span
                className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                  via ? "bg-safe-ink text-white" : best ? "bg-primary text-ink" : "bg-danger-ink text-white"
                }`}
              >
                {i + 1}
              </span>
              <span>
                {text}
                {via || best ? ` ${sc.why[a.id] ?? ""}` : ""}
              </span>
            </li>
          );
        })}
      </ol>
      {sc.checkBehind && result.went && (
        <p className={`rounded-2xl p-3 text-sm font-bold ${result.checked ? "bg-safe-soft text-safe-ink" : "bg-danger-soft text-danger-ink"}`}>
          {result.checked
            ? tx("Bạn đã xuống xe kiểm tra phía sau trước khi lùi. +5")
            : tx("Bạn lùi mà chưa xuống xe kiểm tra phía sau – gương không thấy được ngay sau đuôi xe.")}
        </p>
      )}
      <p className="flex gap-2 rounded-2xl bg-primary-soft p-3 font-bold">
        <Lightbulb className="size-5 shrink-0" aria-hidden /> {sc.takeaway}
      </p>
      <div>
        <p className="text-sm font-bold">{tx("Căn cứ luật")}</p>
        {sc.laws.map((k) => (
          <LawQuote key={k} k={k} />
        ))}
        <p className="mt-1 text-sm text-muted">
          <strong>{tx("Kỹ năng an toàn (lời khuyên, không phải câu chữ của luật):")}</strong> {sc.advice}
        </p>
      </div>
    </div>
  );
}
