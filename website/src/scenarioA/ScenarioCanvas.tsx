// Vẽ một đoạn mô phỏng của Thuật toán A nhìn từ trên cao (2D – đặc tả: hiển thị 2D trước, 3D làm sau): mặt đường ngã tư,
// xe theo vết ghi 10 lần/giây (nội suy), vùng tài xế xe tải không thấy (tính từ isVisibleToDriver – blindGrid, không vẽ
// tay), người đi bộ, sắc trời (đêm / chiều tối / mưa). Khung nhìn quay cho hướng đi của người chơi là "lên trên".
// Chế độ hỏi: chạy tới cuối đoạn rồi dừng (lúc đặt câu hỏi).

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { VariantActor } from "../../supabase/functions/_shared/algo/scenario.ts";
import { gridFor, gridKey } from "../game/drive/blindGrid";
import { bodyCorners, drawRoad, fillPoly, ROAD_COLORS, TYPE_COLORS, type Project } from "../game/drive/draw2d";
import { roadLayout } from "../game/drive/roadLayout";
import { setHeavy } from "../game/logic/heavy";
import { sampleAt, type ReplayClip } from "../game/replay/recorder";
import { scenarioNetwork } from "./sim";
import { useDangerFx } from "../components/fx/useDangerFx";
import type { DangerLevel } from "../components/fx/DangerAlert";

export interface ScenarioCanvasProps {
  clip: ReplayClip;
  actors: readonly VariantActor[];
  layers: Readonly<Record<string, string | string[]>>;
  /** Tô vùng mù của xe tải. */
  blind?: boolean;
  caption?: string;
  /** Tự chạy khi mở. */
  autoPlay?: boolean;
  label: string;
  /** Mốc nguy hiểm của đoạn phát lại (lựa chọn sai): chạy qua mốc này thì hiện cảnh báo đỏ / cam. */
  danger?: { at: number; level: DangerLevel; detail?: string } | null;
}

export function ScenarioCanvas({ clip, actors, layers, blind = true, caption, autoPlay = true, label, danger }: ScenarioCanvasProps) {
  const fx = useDangerFx();
  const dangerRef = useRef(danger);
  dangerRef.current = danger;
  const fireRef = useRef(fx.fire);
  fireRef.current = fx.fire;
  const ref = useRef<HTMLCanvasElement>(null);
  const net = scenarioNetwork();
  const layout = useMemo(() => roadLayout(net), [net]);
  const t0 = clip.frames[0]?.t ?? 0;
  const t1 = clip.frames[clip.frames.length - 1]?.t ?? 0;
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [t, setT] = useState(() => (autoPlay && !reduced ? t0 : t1));
  const [playing, setPlaying] = useState(autoPlay && !reduced);
  const live = useRef({ t, playing });
  live.current.playing = playing;
  setHeavy("xe-tai");

  const labels = useMemo(() => new Map(actors.map((a, i) => [i + 1, a])), [actors]);
  const peds = useMemo(() => actors.filter((a) => a.lane === null), [actors]);
  const rot = useMemo(() => {
    const me = clip.frames[clip.frames.length - 1]?.vehicles.find((v) => v.player);
    return me ? Math.PI / 2 - me.h : 0;
  }, [clip]);

  useEffect(() => {
    live.current.t = autoPlay && !reduced ? t0 : t1;
    setT(live.current.t);
    setPlaying(autoPlay && !reduced);
  }, [clip, autoPlay, reduced, t0, t1]);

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
        const before = L.t;
        L.t = Math.min(t1, L.t + dt);
        const d = dangerRef.current;
        if (d && before < d.at && L.t >= d.at) fireRef.current(d.level, d.detail);
        if (L.t >= t1) setPlaying(false);
        setT(L.t);
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const { vehicles } = sampleAt(clip.frames, L.t);
      const me = vehicles.find((v) => v.player);
      if (!me) return;
      const s = Math.min(w, h) / 40;
      const cx = me.x;
      const cy = me.y;
      const P: Project = (x, y) => {
        const dx = x - cx;
        const dy = y - cy;
        return [w / 2 + (dx * cosR - dy * sinR) * s, h * 0.62 - (dx * sinR + dy * cosR) * s];
      };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = ROAD_COLORS.grass;
      ctx.fillRect(0, 0, w, h);
      drawRoad(ctx, P, layout);
      // vùng tài xế xe tải không thấy
      if (blind) {
        for (const tr of vehicles.filter((v) => v.type === "container")) {
          const cells = gridFor(gridKey(tr.h, tr.th), { left: 1 });
          if (!cells) continue;
          const fx = Math.cos(tr.h);
          const fy = Math.sin(tr.h);
          for (const c of cells) {
            ctx.fillStyle = c.vis === "hidden" ? "rgba(229, 56, 59, 0.45)" : "rgba(255, 146, 43, 0.38)";
            const ox = tr.x + fx * c.fwd + fy * c.lat;
            const oy = tr.y + fy * c.fwd - fx * c.lat;
            const a = 0.5;
            fillPoly(ctx, P, [
              ox + (fx + fy) * a,
              oy + (fy - fx) * a,
              ox + (fx - fy) * a,
              oy + (fy + fx) * a,
              ox - (fx + fy) * a,
              oy - (fy - fx) * a,
              ox - (fx - fy) * a,
              oy - (fy + fx) * a,
            ]);
          }
        }
      }
      // người đi bộ
      for (const p of peds) {
        const [px, py] = P(p.x ?? 0, p.y ?? 0);
        ctx.fillStyle = "#7B4FBF";
        ctx.beginPath();
        ctx.arc(px, py, Math.max(4, s * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      const blink = reduced || Math.floor(L.t / 0.4) % 2 === 0;
      ctx.font = `800 ${Math.round(Math.max(12, s * 0.8))}px "Be Vietnam Pro", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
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
          ctx.arc(px, py, Math.max(3, s * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
        const a = labels.get(v.id);
        if (a && a.role !== "distractor") {
          const [lx, ly] = P(v.x, v.y);
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(255,255,255,0.9)";
          ctx.strokeText(a.label, lx, ly - 6);
          ctx.fillStyle = "#1F2A44";
          ctx.fillText(a.label, lx, ly - 6);
        }
      }
      // sắc trời
      const sky = layers["anh-sang"];
      if (sky === "dem" || sky === "chieu-toi") {
        ctx.fillStyle = sky === "dem" ? "rgba(10, 20, 50, 0.35)" : "rgba(80, 40, 20, 0.18)";
        ctx.fillRect(0, 0, w, h);
      }
      if (layers["thoi-tiet"] === "mua") {
        ctx.strokeStyle = "rgba(200, 220, 255, 0.45)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 70; i++) {
          const x = ((i * 97 + L.t * 260) % (w + 40)) - 20;
          const y = ((i * 53 + L.t * 520) % (h + 40)) - 20;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 4, y + 12);
          ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [clip, layout, rot, t1, reduced, blind, labels, peds, layers]);

  const seek = (v: number) => {
    live.current.t = v;
    setT(v);
  };

  return (
    <div className="grid gap-2">
      <div ref={fx.shakeRef} className="relative overflow-hidden rounded-2xl border border-line">
        <canvas ref={ref} className="block aspect-[4/3] w-full sm:aspect-[16/10]" role="img" aria-label={label} />
        {fx.overlay}
        {caption && (
          <p className="pointer-events-none absolute inset-x-3 top-3 rounded-xl bg-ink/85 px-3 py-1.5 text-center text-sm font-bold text-white">{caption}</p>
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
          className="min-w-40 flex-1 accent-ink"
          aria-label="Tua đoạn mô phỏng"
        />
      </div>
      {blind && (
        <p className="text-sm text-muted">
          Vàng viền đậm: xe của bạn. Đỏ: chỗ tài xế xe tải không thấy; cam: chỉ thấy qua gương cầu lồi nhỏ (tính từ hình học tầm nhìn).
        </p>
      )}
    </div>
  );
}
