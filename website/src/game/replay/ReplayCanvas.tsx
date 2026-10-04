// Phát lại khoảnh khắc nguy hiểm nhất nhìn từ trên cao (GĐ5, đặc tả 9.3): canvas 2D thường (không cần WebGL),
// nội suy giữa các khung ghi 10 lần/giây, có lớp hiển thị vùng tài xế xe container không thấy – tính từ
// isVisibleToDriver (blindZoneCells), KHÔNG vẽ tay.
//  - Đỏ: tài xế không thấy xe máy ở đó; cam: chỉ thấy qua gương cầu lồi nhỏ. Chỉ tô vùng sát thân xe – chỗ trò chơi
//    chấm điểm (motorbikesNear).
//  - Khung nhìn đi theo xe người chơi, quay sao cho hướng đi của người chơi lúc nguy hiểm nhất là "lên trên".

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { angleDiff } from "../logic/geometry";
import { blindZoneCells, NEAR_BODY, type BlindCell } from "../drive/driverView";
import { bodyCorners, drawRoad, fillPoly, LIGHT_COLORS, ROAD_COLORS, TYPE_COLORS, type Project } from "../drive/draw2d";
import { roadLayout } from "../drive/roadLayout";
import type { Network } from "../traffic/network";
import type { TrafficSim } from "../traffic/sim";
import { sampleAt, type ReplayClip, type ReplayVehicle } from "./recorder";

/** Lưới vùng mù theo góc gập rơ-moóc (làm tròn 2°) – dùng chung mọi lần phát lại. */
const GRID_STEP = (2 * Math.PI) / 180;
const gridCache = new Map<number, BlindCell[]>();

function gridKey(v: ReplayVehicle): number {
  return Math.round(angleDiff(v.th, v.h) / GRID_STEP);
}

function computeGrid(k: number): BlindCell[] {
  const h = Math.PI / 2;
  const cells = blindZoneCells({ x: 0, y: 0, h, kx: 0, ky: -5, th: h + k * GRID_STEP }, { near: NEAR_BODY + 0.5 });
  gridCache.set(k, cells);
  return cells;
}

/** Lưới đã tính gần nhất với khoá k (tính thêm tối đa một lưới mỗi khung hình để không giật). */
function gridFor(v: ReplayVehicle, budget: { left: number }): BlindCell[] | null {
  const k = gridKey(v);
  const hit = gridCache.get(k);
  if (hit) return hit;
  if (budget.left > 0) {
    budget.left--;
    return computeGrid(k);
  }
  let best: BlindCell[] | null = null;
  let bestD = Infinity;
  for (const [key, cells] of gridCache) {
    if (Math.abs(key - k) < bestD) {
      bestD = Math.abs(key - k);
      best = cells;
    }
  }
  return best;
}

/** Các xe container cần tô vùng mù trong một khung. */
function focusTrucks(vehicles: readonly ReplayVehicle[], focus: ReplayCanvasProps["focus"]): ReplayVehicle[] {
  const me = vehicles.find((v) => v.player);
  if (!me) return [];
  if (focus === "player-truck") return me.type === "container" ? [me] : [];
  return vehicles.filter((v) => v.type === "container" && !v.player && Math.hypot(v.x - me.x, v.y - me.y) < 32);
}

/**
 * Tính sẵn lưới cho mọi góc gập rơ-moóc có trong đoạn phát lại, mỗi lần một lưới lúc trình duyệt rảnh – trên
 * điện thoại mỗi lưới mất vài chục ms, tính dồn lúc đang phát sẽ làm hình khựng.
 */
function usePrewarmGrids(clip: ReplayClip, focus: ReplayCanvasProps["focus"]): void {
  useEffect(() => {
    const keys: number[] = [];
    for (const f of clip.frames) for (const tr of focusTrucks(f.vehicles, focus)) {
      const k = gridKey(tr);
      if (!gridCache.has(k) && !keys.includes(k)) keys.push(k);
    }
    // Khoá gần đỉnh nguy hiểm trước
    const peak = focusTrucks(clip.frames[clip.peak].vehicles, focus).map(gridKey);
    keys.sort((a, b) => Math.min(...peak.map((p) => Math.abs(a - p)), 99) - Math.min(...peak.map((p) => Math.abs(b - p)), 99));
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let handle = 0;
    let stopped = false;
    const next = () => {
      if (stopped) return;
      const k = keys.shift();
      if (k === undefined) return;
      if (!gridCache.has(k)) computeGrid(k);
      handle = w.requestIdleCallback ? w.requestIdleCallback(next, { timeout: 500 }) : window.setTimeout(next, 30);
    };
    next();
    return () => {
      stopped = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [clip, focus]);
}

export interface ReplayCanvasProps {
  clip: ReplayClip;
  net: Network;
  sim: TrafficSim;
  /** Vùng mù của: xe container người chơi lái, hay các xe container ở gần xe máy người chơi. */
  focus: "player-truck" | "near-containers";
  /** Giảm chuyển động: không tự chạy, mở sẵn ở khoảnh khắc nguy hiểm nhất. */
  reduced: boolean;
  /** Mô tả ngắn của khoảnh khắc nguy hiểm nhất (hiện khi đang ở gần đỉnh). */
  caption: string;
}

const SPEEDS = [0.5, 1] as const;

export function ReplayCanvas({ clip, net, sim, focus, reduced, caption }: ReplayCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const layout = useMemo(() => roadLayout(net), [net]);
  const t0 = clip.frames[0].t;
  const t1 = clip.frames[clip.frames.length - 1].t;
  const [t, setT] = useState(() => (reduced ? clip.peakT : t0));
  const [playing, setPlaying] = useState(!reduced);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const live = useRef({ t, playing, speed });
  live.current.playing = playing;
  live.current.speed = speed;
  usePrewarmGrids(clip, focus);

  // Hướng nhìn cố định: hướng đi của người chơi lúc nguy hiểm nhất là "lên trên"
  const rot = useMemo(() => {
    const me = clip.frames[clip.peak].vehicles.find((v) => v.player);
    return me ? Math.PI / 2 - me.h : 0;
  }, [clip]);

  const seek = (v: number) => {
    live.current.t = v;
    setT(v);
  };

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let last = performance.now();
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const L = live.current;
      if (L.playing) {
        L.t += dt * L.speed;
        if (L.t >= t1) {
          L.t = t1;
          L.playing = false;
          setPlaying(false);
        }
        setT(L.t);
      }
      const budget = { left: 1 };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const { vehicles, simTime } = sampleAt(clip.frames, L.t);
      const me = vehicles.find((v) => v.player);
      if (!me) return;
      const mc = bodyCorners(me.type, me);
      // Tâm khung nhìn: giữa thân xe người chơi (container: giữa đầu kéo và rơ-moóc)
      let cx = 0;
      let cy = 0;
      for (const part of mc) for (let i = 0; i < 8; i += 2) {
        cx += part[i];
        cy += part[i + 1];
      }
      cx /= mc.length * 4;
      cy /= mc.length * 4;
      const s = Math.min(w, h) / (me.type === "container" ? 44 : 32);
      const P: Project = (x, y) => {
        const dx = x - cx;
        const dy = y - cy;
        return [w / 2 + (dx * cosR - dy * sinR) * s, h / 2 - (dx * sinR + dy * cosR) * s];
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = ROAD_COLORS.grass;
      ctx.fillRect(0, 0, w, h);
      drawRoad(ctx, P, layout);

      // Đèn tín hiệu
      for (const sp of layout.signals) {
        const jn = sim.junctions.find((j) => j.g.id === sp.junction);
        if (!jn) continue;
        const [px, py] = P(sp.hx, sp.hy);
        ctx.fillStyle = LIGHT_COLORS[jn.g.plan.state(sp.group, simTime).color];
        ctx.strokeStyle = "#1F2A44";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(5, s * 1.1), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Vùng tài xế container không thấy (tính từ hình học tầm nhìn)
      for (const tr of focusTrucks(vehicles, focus)) {
        const cells = gridFor(tr, budget);
        if (!cells) continue;
        const fx = Math.cos(tr.h);
        const fy = Math.sin(tr.h);
        for (const c of cells) {
          ctx.fillStyle = c.vis === "hidden" ? "rgba(229, 56, 59, 0.5)" : "rgba(255, 146, 43, 0.42)";
          const ox = tr.x + fx * c.fwd + fy * c.lat;
          const oy = tr.y + fy * c.fwd - fx * c.lat;
          const a = 0.5;
          fillPoly(ctx, P, [
            ox + (fx + fy) * a,
            oy + (fy - fx) * a,
            ox + (fx - fy) * a,
            oy + (fy + fx) * a,
            ox + (-fx - fy) * a,
            oy + (-fy + fx) * a,
            ox + (-fx + fy) * a,
            oy + (-fy - fx) * a,
          ]);
        }
      }

      // Xe
      const blink = reduced || Math.floor(simTime / 0.4) % 2 === 0;
      for (const v of vehicles) {
        const parts = bodyCorners(v.type, v);
        ctx.fillStyle = v.player ? "#FFC20E" : TYPE_COLORS[v.type];
        for (const part of parts) fillPoly(ctx, P, part);
        if (v.player) {
          ctx.strokeStyle = "#1F2A44";
          ctx.lineWidth = 3;
          for (const part of parts) {
            ctx.beginPath();
            for (let i = 0; i < 8; i += 2) {
              const [px, py] = P(part[i], part[i + 1]);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
          }
        }
        if (v.signal !== "none" && blink) {
          const c = v.signal === "right" ? 0 : 2;
          const [px, py] = P(parts[0][c], parts[0][c + 1]);
          ctx.fillStyle = "#FFA21A";
          ctx.beginPath();
          ctx.arc(px, py, Math.max(3, s * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Nhãn "Bạn"
      const [lx, ly] = P(cx, cy);
      ctx.font = `800 ${Math.round(Math.max(12, s * 0.9))}px "Be Vietnam Pro", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      const label = "Bạn";
      const ty = ly - (me.type === "container" ? 9 : 2) * s;
      ctx.strokeText(label, lx, ty);
      ctx.fillStyle = "#1F2A44";
      ctx.fillText(label, lx, ty);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [clip, layout, sim, focus, rot, t1, reduced]);

  const nearPeak = Math.abs(t - clip.peakT) < 0.8;
  const pct = (x: number) => ((x - t0) / Math.max(t1 - t0, 0.1)) * 100;

  return (
    <div className="grid gap-3">
      <div className="relative overflow-hidden rounded-2xl border border-line">
        <canvas
          ref={ref}
          className="block aspect-[4/3] w-full sm:aspect-[16/10]"
          role="img"
          aria-label="Phát lại nhìn từ trên cao: xe của bạn màu vàng viền đậm, vùng tô đỏ là chỗ tài xế xe container không nhìn thấy, vùng tô cam là chỗ chỉ thấy qua gương cầu lồi nhỏ"
        />
        {nearPeak && (
          <p className="pointer-events-none absolute inset-x-3 top-3 rounded-xl bg-ink/85 px-3 py-1.5 text-center text-sm font-bold text-white">⚠️ {caption}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (!playing && live.current.t >= t1 - 1e-3) seek(t0);
            setPlaying((p) => !p);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 font-bold text-white"
        >
          {playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
          {playing ? "Tạm dừng" : "Phát"}
        </button>
        <button
          type="button"
          onClick={() => {
            seek(t0);
            setPlaying(true);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-line bg-white px-4 font-bold"
        >
          <RotateCcw className="size-5" aria-hidden /> Xem lại
        </button>
        <button
          type="button"
          onClick={() => setSpeed((v) => (v === 1 ? 0.5 : 1))}
          aria-pressed={speed === 0.5}
          className="inline-flex min-h-11 items-center rounded-full border-2 border-line bg-white px-4 font-bold"
        >
          {speed === 0.5 ? "Chậm ×0,5" : "Tốc độ ×1"}
        </button>
        <button type="button" onClick={() => { setPlaying(false); seek(clip.peakT); }} className="inline-flex min-h-11 items-center rounded-full border-2 border-danger/40 bg-danger-soft px-4 font-bold text-danger-ink">
          Tới lúc nguy hiểm nhất
        </button>
      </div>
      <div className="relative">
        <input
          type="range"
          min={t0}
          max={t1}
          step={0.05}
          value={t}
          onChange={(e) => {
            setPlaying(false);
            seek(Number(e.target.value));
          }}
          className="w-full accent-[#1F2A44]"
          aria-label="Thời điểm phát lại"
        />
        <span aria-hidden className="pointer-events-none absolute top-0 h-2 w-1 -translate-x-1/2 rounded bg-[#E5383B]" style={{ left: `${pct(clip.peakT)}%` }} />
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <li className="flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-sm border-2 border-ink bg-[#FFC20E]" aria-hidden /> Xe của bạn
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-sm bg-[rgba(229,56,59,0.55)]" aria-hidden /> Tài xế container không thấy
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block size-3.5 rounded-sm bg-[rgba(255,146,43,0.5)]" aria-hidden /> Chỉ thấy qua gương cầu lồi nhỏ
        </li>
      </ul>
    </div>
  );
}
