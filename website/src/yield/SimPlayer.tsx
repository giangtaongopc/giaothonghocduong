// "LUẬT CHẠY ĐƯỢC" GĐ2 – phần điều khiển + lời giải thích khi cho xe chạy theo luật (dùng với YieldScene3D prop `run`).
//  - useSim: chạy động cơ sim/simulate một lần cho mỗi cảnh, đồng hồ riêng (requestAnimationFrame), dừng / chạy lại / tua,
//    tốc độ 0,5× / 1×, "Tới lúc quyết định tiếp" (chạy tới lúc một xe bắt đầu dừng chờ hoặc vào nút rồi tự dừng).
//  - SimBar: thanh nút + thanh trượt thời gian.
//  - SimStatus: từng xe đang làm gì lúc này + VÌ SAO (quy tắc + căn cứ của Thuật toán E); luật không đủ xác định / xe dài
//    quay đầu → nói rõ không cho chạy. Câu do động cơ sinh ra được dựng lại từ dữ liệu (loại, xe nào) để dịch được.
import { useEffect, useMemo, useRef, useState } from "react";
import { FastForward, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { moveOf, type Scene } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { lengthOf } from "./sim/geo";
import { simulate, U_TURN_MAX, type Hold, type SimResult } from "./sim/simulate";
import type { SimRun } from "./YieldScene3D";
import type { Rename, YieldText } from "./yieldText";

export interface Sim {
  result: SimResult | null;
  /** Được cho chạy (luật xác định được thứ tự, không có xe dài quay đầu). */
  runs: boolean;
  clock: { current: number };
  t: number;
  playing: boolean;
  speed: number;
  /** Các lúc đáng dừng lại xem (xe bắt đầu chờ / vào nút), tăng dần. */
  moments: number[];
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (t: number) => void;
  next: () => void;
  setSpeed: (x: number) => void;
  /** Đưa vào YieldScene3D. */
  run: SimRun | null;
}

export function useSim(scene: Scene, on: boolean): Sim {
  const result = useMemo(() => (on ? simulate(scene) : null), [on, scene]);
  const runs = !!result && result.status !== "khong-chay";
  const moments = useMemo(() => {
    if (!result || !runs) return [];
    const xs = [
      ...result.holds.filter((h) => h.kind !== "theo-sau" && h.from > 0.05).map((h) => h.from),
      ...Object.values(result.enterAt).filter((x): x is number => x != null && x > 0.05),
    ].sort((a, b) => a - b);
    return xs.filter((x, i) => i === 0 || x - xs[i - 1] > 0.3);
  }, [result, runs]);
  const c = useClock(result, runs, moments);
  return { ...c, result, run: result ? { result, clock: c.clock, t: c.t } : null };
}

/** Đồng hồ cho xe chạy (dùng chung: ngã tư – useSim, đoạn đường – road/): chạy, dừng, tua, "tới lúc quyết định tiếp". */
export interface SimClock {
  result: { duration: number; dt: number } | null;
  runs: boolean;
  clock: { current: number };
  t: number;
  playing: boolean;
  speed: number;
  moments: number[];
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (t: number) => void;
  next: () => void;
  setSpeed: (x: number) => void;
}

export function useClock<R extends { duration: number; dt: number }>(result: R | null, runs: boolean, moments: number[]): SimClock & { result: R | null } {
  const clock = useRef(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const stopAt = useRef<number | null>(null);
  // cảnh đổi (sửa xe, đổi một điều) → chạy lại từ đầu
  useEffect(() => {
    clock.current = 0;
    stopAt.current = null;
    setT(0);
    setPlaying(runs);
  }, [result, runs]);
  useEffect(() => {
    if (!playing || !result) return;
    let raf = 0;
    let last = performance.now();
    let shown = 0;
    const step = (now: number) => {
      const d = Math.min(0.1, (now - last) / 1000);
      last = now;
      let c = Math.min(result.duration, clock.current + d * speedRef.current);
      const stop = stopAt.current;
      const end = stop != null && c >= stop ? stop : c >= result.duration ? result.duration : null;
      if (end != null) {
        c = end;
        clock.current = c;
        stopAt.current = null;
        setT(c);
        setPlaying(false);
        return;
      }
      clock.current = c;
      // chữ giải thích cập nhật ~10 lần/giây (xe vẫn chạy mượt theo đồng hồ trong cảnh 3D)
      if (now - shown > 100) {
        shown = now;
        setT(c);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, result]);

  const seek = (x: number) => {
    if (!result) return;
    clock.current = Math.max(0, Math.min(result.duration, x));
    stopAt.current = null;
    setT(clock.current);
  };
  return {
    result,
    runs,
    clock,
    t,
    playing,
    speed,
    moments,
    play: () => {
      if (!result || !runs) return;
      if (clock.current >= result.duration - 1e-6) seek(0);
      stopAt.current = null;
      setPlaying(true);
    },
    pause: () => (setPlaying(false), setT(clock.current)),
    restart: () => (seek(0), runs && setPlaying(true)),
    seek: (x) => (setPlaying(false), seek(x)),
    next: () => {
      if (!result || !runs) return;
      const m = moments.find((x) => x > clock.current + 0.05);
      stopAt.current = m ?? null;
      if (clock.current >= result.duration - 1e-6) seek(0);
      setPlaying(true);
    },
    setSpeed,
  };
}

const btn =
  "inline-flex min-h-10 items-center gap-1 rounded-full border-2 px-3 text-sm font-bold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export function SimBar({ sim, tx }: { sim: SimClock; tx: YieldText["tx"] }) {
  const r = sim.result;
  if (!r || !sim.runs) return null;
  const fmt = (x: number) => x.toFixed(1).replace(".", tx(","));
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={tx("Điều khiển xe chạy")}>
      {sim.playing ? (
        <button type="button" onClick={sim.pause} className={`${btn} border-ink bg-ink text-white`}>
          <Pause className="size-4" aria-hidden /> {tx("Tạm dừng")}
        </button>
      ) : (
        <button type="button" onClick={sim.play} className={`${btn} border-ink bg-ink text-white`}>
          <Play className="size-4" aria-hidden /> {tx("Chạy tiếp")}
        </button>
      )}
      <button type="button" onClick={sim.next} className={`${btn} border-ink bg-primary`}>
        <SkipForward className="size-4" aria-hidden /> {tx("Tới lúc quyết định tiếp")}
      </button>
      <button type="button" onClick={sim.restart} className={`${btn} border-line bg-white hover:border-ink`}>
        <RotateCcw className="size-4" aria-hidden /> {tx("Chạy lại")}
      </button>
      <button
        type="button"
        aria-pressed={sim.speed < 1}
        onClick={() => sim.setSpeed(sim.speed < 1 ? 1 : 0.5)}
        className={`${btn} ${sim.speed < 1 ? "border-ink bg-primary" : "border-line bg-white hover:border-ink"}`}
      >
        <FastForward className="size-4" aria-hidden /> {sim.speed < 1 ? tx("Chậm 0,5×") : tx("Tốc độ 1×")}
      </button>
      <label className="flex min-w-[10rem] flex-1 items-center gap-2 text-xs font-bold">
        <span className="sr-only">{tx("Thời gian")}</span>
        <input
          type="range"
          min={0}
          max={r.duration}
          step={r.dt}
          value={Math.min(sim.t, r.duration)}
          onChange={(e) => sim.seek(Number(e.target.value))}
          className="min-h-10 w-full cursor-pointer accent-ink"
        />
        <span className="w-16 shrink-0 text-right tabular-nums">{tx("{s} giây", { s: fmt(sim.t) })}</span>
      </label>
    </div>
  );
}

/** Câu giải thích một lúc dừng – dựng lại từ dữ liệu (loại + xe nào) để dịch được. */
function holdText(h: Hold, scene: Scene, yt: YieldText, nameRel: (id: string) => string, rename: Rename): string {
  const a = nameRel(h.id);
  const b = h.by ? nameRel(h.by) : "";
  switch (h.kind) {
    case "nhuong":
    case "cho-tin-hieu":
      return yt.line(h.text, scene, rename);
    case "hang-cho":
      return yt.tx("{a} đứng sau {b} trong cùng hàng chờ.", { a, b });
    case "theo-sau":
      return yt.tx("{a} chậm lại, giữ khoảng cách với {b} đi phía trước.", { a, b });
    case "tranh":
      return h.text.includes(" chậm lại để khỏi chạm ")
        ? yt.tx("{a} chậm lại để khỏi chạm {b} (luật không bắt xe nào nhường – chỉ giữ an toàn).", { a, b })
        : yt.tx("{a} chờ {b} đi qua để khỏi chạm nhau (luật không bắt xe nào nhường – chỉ giữ an toàn).", { a, b });
  }
}

const up = (x: string) => x.charAt(0).toLocaleUpperCase("vi") + x.slice(1);

export function SimStatus({
  sim,
  scene,
  yt,
  nameRel,
  rename,
  compact = false,
}: {
  sim: Sim;
  scene: Scene;
  yt: YieldText;
  nameRel: (id: string) => string;
  rename: Rename;
  /** Chỉ hiện lý do đang chờ (dưới khung cảnh). */
  compact?: boolean;
}) {
  const { tx } = yt;
  const r = sim.result;
  if (!r) return null;
  if (r.status === "khong-chay") {
    const sol = r.solution;
    const longU = sol.status === "ok" ? scene.vehicles.filter((v) => moveOf(scene, v) === "quay-dau" && lengthOf(v.kind) > U_TURN_MAX) : [];
    return (
      <div className="grid gap-1 rounded-xl border-2 border-danger-ink bg-white p-3 text-sm" aria-live="polite">
        <p className="font-extrabold text-danger-ink">{tx("Chưa cho xe chạy được.")}</p>
        {sol.status === "khong-du-xac-dinh" ? (
          <>
            <p>{tx("Luật không đủ xác định thứ tự đi của các xe – máy không tự đoán một thứ tự để cho xe chạy.")}</p>
            {sol.proof
              .filter((p) => p.includes("không đủ xác định"))
              .map((p, i) => (
                <p key={i}>{up(yt.line(p, scene, rename))}</p>
              ))}
          </>
        ) : sol.status === "khong-hop-le" ? (
          <p>{tx("Cảnh chưa hợp lệ: {ds}.", { ds: sol.errors.join("; ") })}</p>
        ) : (
          longU.map((v) => (
            <p key={v.id}>
              {tx("{a} dài khoảng {m} m – mặt đường trong cảnh này không đủ rộng để quay đầu, nên chưa cho xe chạy được.", {
                a: up(nameRel(v.id)),
                m: lengthOf(v.kind).toFixed(1).replace(".", tx(",")),
              })}
            </p>
          ))
        )}
      </div>
    );
  }
  const t = sim.t;
  const active = r.holds.filter((h) => h.from <= t && t <= h.to + 0.15);
  const holdOf = (id: string) => active.find((h) => h.id === id);
  const lines = scene.vehicles.map((v) => {
    const h = holdOf(v.id);
    const enter = r.enterAt[v.id];
    const exit = r.exitAt[v.id];
    const waits = r.solution.waiting.find((w) => w.id === v.id);
    const blocked = r.blocked.includes(v.id);
    let state: string;
    let tone: "wait" | "go" | "done" | "idle";
    if (h) {
      state = up(holdText(h, scene, yt, nameRel, rename));
      tone = "wait";
    } else if (exit != null && t >= exit) {
      state = tx("{a} đã đi qua nút giao.", { a: up(nameRel(v.id)) });
      tone = "done";
    } else if (enter != null && t >= enter) {
      state = tx("{a} đang đi qua nút giao.", { a: up(nameRel(v.id)) });
      tone = "go";
    } else if (waits) {
      state = up(yt.line(waits.text, scene, rename));
      tone = "wait";
    } else if (blocked) {
      state = tx("{a} đứng chờ trong lượt này.", { a: up(nameRel(v.id)) });
      tone = "wait";
    } else {
      state = tx("{a} đang tiến tới vạch dừng.", { a: up(nameRel(v.id)) });
      tone = "idle";
    }
    return { id: v.id, h, state, tone };
  });
  const shown = compact ? lines.filter((l) => l.tone === "wait") : lines;
  const dot = { wait: "bg-primary-dark", go: "bg-safe", done: "bg-muted/50", idle: "bg-line" } as const;
  return (
    <div className={`grid gap-1.5 text-sm ${compact ? "max-h-32 overflow-y-auto pr-1" : ""}`} aria-live="polite">
      {r.status === "ket" && (
        <p className="font-bold text-danger-ink">{tx("Các xe đứng yên quá lâu – động cơ chưa tìm được cách đi tiếp. Mô phỏng dừng ở đây.")}</p>
      )}
      {shown.length === 0 && compact && <p className="text-muted">{tx("Không xe nào đang dừng chờ.")}</p>}
      <ul className="grid gap-1.5">
        {shown.map((l) => (
          <li key={l.id} className="flex gap-2">
            <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${dot[l.tone]}`} aria-hidden />
            <span>
              {l.state}
              {!compact && l.h && l.h.basis.length > 0 && (
                <span className="block text-xs text-muted">
                  {tx("Căn cứ: {ds}", { ds: [...new Set(l.h.basis.map((b) => b.label))].map(yt.basis).join("; ") })}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {!compact &&
        r.blocked.map((id) => (
          <p key={id} className="rounded-lg bg-cream px-2 py-1 text-xs">
            {scene.vehicles.find((v) => v.id === id)?.emergency
              ? tx(
                  "{a} đứng sau một xe đang dừng: ngoài thực tế xe phía trước phải tránh để nhường đường cho xe ưu tiên – mô phỏng này chưa có bước tránh sang lề, nên xe ưu tiên đứng chờ.",
                  { a: up(nameRel(id)) },
                )
              : tx("{a} đứng sau một xe đang dừng nên chưa đi được trong lượt này.", { a: up(nameRel(id)) })}
          </p>
        ))}
    </div>
  );
}
