// Bản 2D dự phòng (canvas thường) khi máy không có WebGL: vẫn xem được giao thông từ trên cao.
// Cùng một mô phỏng, cùng bố cục đường (roadLayout) với cảnh 3D.

import { useEffect, useMemo, useRef } from "react";
import type { Network } from "../traffic/network";
import type { TrafficSim } from "../traffic/sim";
import type { VehicleType } from "../traffic/types";
import { roadLayout, type Strip } from "./roadLayout";

const TYPE_COLORS: Record<VehicleType, string> = {
  motorbike: "#E63946",
  car: "#1E5AA8",
  bus: "#2E8B57",
  truck: "#7A7F8A",
  container: "#E0A800",
};

const LIGHT_COLORS = { red: "#E5383B", yellow: "#FFC20E", green: "#2BA84A" } as const;
const CELL_COLORS = ["#FF6B6B", "#4DABF7", "#51CF66", "#FCC419", "#CC5DE8", "#FF922B", "#22B8CF", "#F06595"];

interface Props {
  sim: TrafficSim;
  net: Network;
  speed: number;
  paused: boolean;
  /** Tô các ô giữ chỗ đang bị giữ ở nút giao. */
  showCells?: boolean;
  className?: string;
}

export function TrafficCanvas2D({ sim, net, speed, paused, showCells = false, className = "" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const layout = useMemo(() => roadLayout(net), [net]);
  const live = useRef({ speed, paused, showCells });
  useEffect(() => {
    live.current = { speed, paused, showCells };
  }, [speed, paused, showCells]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!live.current.paused) sim.advance(dt * live.current.speed, 8 * live.current.speed);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const b = layout.bounds;
      const cx = (b.minX + b.maxX) / 2;
      const cy = (b.minY + b.maxY) / 2;
      const bw = b.maxX - b.minX;
      const bh = b.maxY - b.minY;
      // Màn hình ngang mà đường chạy dọc → xoay cho đường nằm ngang (hướng Bắc sang phải)
      const rotate = w > h && bh > bw;
      const s = 0.96 * Math.min(w / (rotate ? bh : bw), h / (rotate ? bw : bh));
      const X = (x: number, y: number) => w / 2 + (rotate ? (y - cy) * s : (x - cx) * s);
      const Y = (x: number, y: number) => h / 2 + (rotate ? (x - cx) * s : -(y - cy) * s);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#D8E6C2";
      ctx.fillRect(0, 0, w, h);

      const quad = (pts: number[]) => {
        ctx.beginPath();
        for (let i = 0; i < pts.length; i += 2) {
          const px = X(pts[i], pts[i + 1]);
          const py = Y(pts[i], pts[i + 1]);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      };
      const stripPts = (r: Strip) => {
        const tx = Math.cos(r.rot);
        const ty = Math.sin(r.rot);
        const ax = (tx * r.w) / 2;
        const ay = (ty * r.w) / 2;
        const bx = (ty * r.d) / 2;
        const by = (-tx * r.d) / 2;
        return [r.x + ax + bx, r.y + ay + by, r.x + ax - bx, r.y + ay - by, r.x - ax - bx, r.y - ay - by, r.x - ax + bx, r.y - ay + by];
      };
      const fillStrips = (list: Strip[], color: string) => {
        ctx.fillStyle = color;
        for (const r of list) quad(stripPts(r));
      };
      fillStrips(layout.sidewalk, "#D6D1C4");
      fillStrips(layout.asphalt, "#4A5160");
      ctx.fillStyle = "#4A5160";
      for (const j of layout.junctions) quad(j.polygon.flatMap((p) => [p.x, p.y]));
      fillStrips(layout.white, "#F5F5F0");
      fillStrips(layout.yellow, "#FFC20E");

      if (live.current.showCells) {
        ctx.globalAlpha = 0.5;
        for (const jn of sim.junctions) {
          const g = jn.g;
          const px = Math.max(1, g.cell * s * 0.86);
          for (let c = 0; c < jn.holders.length; c++) {
            if (jn.holders[c] === 0) continue;
            const cx = g.x0 + ((c % g.n) + 0.5) * g.cell;
            const cy = g.y0 + (Math.floor(c / g.n) + 0.5) * g.cell;
            ctx.fillStyle = CELL_COLORS[jn.holderConn[c] % CELL_COLORS.length];
            ctx.fillRect(X(cx, cy) - px / 2, Y(cx, cy) - px / 2, px, px);
          }
        }
        ctx.globalAlpha = 1;
      }

      const blinkOn = Math.floor(sim.time / 0.4) % 2 === 0;
      for (const v of sim.vehicles) {
        ctx.fillStyle = TYPE_COLORS[v.type];
        for (let k = 0; k < v.obbCount; k++) quad(v.corners.slice(k * 8, k * 8 + 8));
        if (v.signal !== "none" && blinkOn) {
          // Góc trước bên trái (1) hoặc bên phải (0) của OBB đầu xe
          const c = v.signal === "right" ? 0 : 1;
          ctx.fillStyle = "#FFA21A";
          ctx.beginPath();
          ctx.arc(X(v.corners[2 * c], v.corners[2 * c + 1]), Y(v.corners[2 * c], v.corners[2 * c + 1]), Math.max(2, s * 0.6), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Đèn tín hiệu: chấm màu lớn ở đầu đèn của từng hướng
      for (const sp of layout.signals) {
        const jn = sim.junctions.find((j) => j.g.id === sp.junction);
        if (!jn) continue;
        ctx.fillStyle = LIGHT_COLORS[jn.lightOfGroup(sp.group).color];
        ctx.strokeStyle = "#1F2A44";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(X(sp.hx, sp.hy), Y(sp.hx, sp.hy), Math.max(4, s * 1.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [sim, layout]);

  return <canvas ref={ref} className={`block h-full w-full ${className}`} role="img" aria-label="Sơ đồ giao thông nhìn từ trên cao (bản 2D)" />;
}
