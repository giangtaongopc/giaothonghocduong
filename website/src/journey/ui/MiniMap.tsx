// Bản đồ nhỏ góc màn hình: đường quanh học sinh (xoay theo hướng đi), mũi tên học sinh, cổng trường.

import { useEffect, useRef } from "react";
import type { JourneyRun } from "../world";

const SIZE = 150;
/** Mét trên mỗi điểm ảnh. */
const SCALE = 1.5;

export function MiniMap({ run }: { run: JourneyRun }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 120) return;
      last = now;
      const c = ref.current;
      const ctx = c?.getContext("2d");
      if (!c || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== SIZE * dpr) {
        c.width = SIZE * dpr;
        c.height = SIZE * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.fillStyle = "rgba(242,238,228,0.92)";
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.clip();
      const p = run.player;
      // xoay bản đồ: hướng đi luôn hướng lên trên
      ctx.translate(SIZE / 2, SIZE / 2);
      ctx.rotate(p.h - Math.PI / 2);
      const tx = (x: number) => (x - p.x) / SCALE;
      const ty = (y: number) => -(y - p.y) / SCALE;
      ctx.strokeStyle = "#5B6270";
      ctx.lineCap = "round";
      for (const e of run.map.rn.edges) {
        ctx.lineWidth = Math.max(2, (e.left + e.right) / SCALE);
        ctx.beginPath();
        e.pts.forEach((q, i) => (i ? ctx.lineTo(tx(q.x), ty(q.y)) : ctx.moveTo(tx(q.x), ty(q.y))));
        ctx.stroke();
      }
      for (const j of run.map.rn.junctions) {
        ctx.fillStyle = "#5B6270";
        ctx.beginPath();
        j.polygon.forEach((q, i) => (i ? ctx.lineTo(tx(q.x), ty(q.y)) : ctx.moveTo(tx(q.x), ty(q.y))));
        ctx.fill();
      }
      // đường đi tới trường (phần còn lại của tuyến)
      const trip = run.trip;
      if (trip) {
        const o = run.origin;
        ctx.strokeStyle = "rgba(37, 99, 235, 0.85)";
        ctx.lineWidth = 3.5;
        ctx.lineJoin = "round";
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < trip.route.pts.length; i++) {
          if (trip.route.cum[i] < trip.progress - 20) continue;
          const q = trip.route.pts[i];
          const x = tx(q.x - o.x);
          const y = ty(q.y - o.y);
          if (!started) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          started = true;
          if (Math.abs(x) > SIZE * 2 && Math.abs(y) > SIZE * 2) break;
        }
        ctx.stroke();
      }
      // trạm xe buýt: ô vuông xanh chữ B
      for (const b of run.map.busStops) {
        const x = tx(b.px);
        const y = ty(b.py);
        if (Math.abs(x) > SIZE / 2 || Math.abs(y) > SIZE / 2) continue;
        ctx.fillStyle = "#1F5FAD";
        ctx.fillRect(x - 4.5, y - 4.5, 9, 9);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-(p.h - Math.PI / 2));
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 8px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("B", 0, 0.5);
        ctx.restore();
      }
      const g = run.gate;
      if (g) {
        ctx.fillStyle = "#FFC20E";
        ctx.strokeStyle = "#1F2A44";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx(g.x), ty(g.y), 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      // mũi tên học sinh (luôn ở giữa, hướng lên)
      ctx.fillStyle = "#E5383B";
      ctx.beginPath();
      ctx.moveTo(SIZE / 2, SIZE / 2 - 9);
      ctx.lineTo(SIZE / 2 + 6, SIZE / 2 + 6);
      ctx.lineTo(SIZE / 2, SIZE / 2 + 3);
      ctx.lineTo(SIZE / 2 - 6, SIZE / 2 + 6);
      ctx.closePath();
      ctx.fill();
      // hướng tới trường ở mép bản đồ khi trường nằm ngoài khung
      if (g) {
        const dx = g.x - p.x;
        const dy = g.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d / SCALE > SIZE / 2 - 8) {
          const a = Math.atan2(dy, dx) - p.h + Math.PI / 2;
          const r = SIZE / 2 - 8;
          const x = SIZE / 2 + Math.cos(a) * r;
          const y = SIZE / 2 - Math.sin(a) * r;
          ctx.fillStyle = "#FFC20E";
          ctx.strokeStyle = "#1F2A44";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [run]);
  return (
    <canvas
      ref={ref}
      aria-label="Bản đồ nhỏ: đường xanh là đường đi tới trường, chấm vàng là cổng trường, ô xanh chữ B là trạm xe buýt"
      className="pointer-events-none rounded-full shadow-lg ring-2 ring-white"
      style={{ width: SIZE, height: SIZE }}
    />
  );
}
