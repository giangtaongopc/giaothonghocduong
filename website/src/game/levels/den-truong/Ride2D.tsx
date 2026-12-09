// Bản 2D (canvas thường) của màn "Đến trường an toàn" – máy không có WebGL / máy yếu: nhìn từ trên cao, khung nhìn bám
// theo xe đạp điện, hướng đi luôn hướng lên trên. Cùng mô phỏng, cùng điều khiển, cùng cách chấm điểm với bản 3D; vùng
// đỏ / cam quanh xe tải tính từ cùng lưới (drive/blindGrid.ts).

import { useEffect, useMemo, useRef } from "react";
import { prefersReducedMotion } from "@/lib/webgl";
import { cellToWorld, gridFor, gridKey, prewarmGrids } from "../../drive/blindGrid";
import { drawRoad, fillPoly, LIGHT_COLORS, ROAD_COLORS, TYPE_COLORS, type Project } from "../../drive/draw2d";
import type { DriveInput } from "../../drive/input";
import { hudOf, type HudState } from "../../drive/rigShared";
import { roadLayout } from "../../drive/roadLayout";
import { angleDiff } from "../../logic/geometry";
import type { DriveRun } from "../../scenario/run";
import type { DriveWorld } from "../../scenario/worlds";
import { schoolGate } from "./logic";
import { useTx } from "@/i18n/tx";

interface Props {
  world: DriveWorld;
  run: DriveRun;
  input: DriveInput;
  /** Mô phỏng chạy (đang chơi, không tạm dừng / va chạm / đổi chặng). */
  running: boolean;
  onHud: (h: HudState) => void;
  onRouteEnd: () => void;
}

const PLAYER_COLOR = "#21A0C9";

export function Ride2D({ world, run, input, running, onHud, onRouteEnd }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const layout = useMemo(() => roadLayout(world.net), [world.net]);
  const t = useTx("choi");
  const gateText = t("CỔNG TRƯỜNG");
  const live = useRef({ running, onHud, onRouteEnd, gateText });
  live.current = { running, onHud, onRouteEnd, gateText };

  useEffect(() => prewarmGrids([0, ...Array.from({ length: 16 }, (_, i) => [i + 1, -(i + 1)]).flat()]), []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { sim, player } = world;
    const steady = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();
    let lastHud = 0;
    let camH: number | null = null;
    let ended = false;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (live.current.running) {
        input.apply(player.cmd);
        sim.advance(dt);
      }
      const v = player.vehicle;
      const a = sim.alpha;
      const px = v.prev.x + (v.pose.x - v.prev.x) * a;
      const py = v.prev.y + (v.pose.y - v.prev.y) * a;
      const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * a;
      camH = camH === null ? h : camH + angleDiff(h, camH) * (1 - Math.exp(-3 * dt));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const ht = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(ht * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(ht * dpr);
      }
      // Khung nhìn: xe đạp điện ở 62% chiều cao (thấy phía trước nhiều hơn), hướng đi lên trên
      const s = Math.min(w, ht) / (w < ht ? 34 : 42);
      const r = Math.PI / 2 - camH;
      const cr = Math.cos(r);
      const sr = Math.sin(r);
      const P: Project = (x, y) => {
        const dx = x - px;
        const dy = y - py;
        return [w / 2 + (dx * cr - dy * sr) * s, ht * 0.62 - (dx * sr + dy * cr) * s];
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = ROAD_COLORS.grass;
      ctx.fillRect(0, 0, w, ht);
      drawRoad(ctx, P, layout);

      // Vùng đỏ / cam quanh xe tải gần bạn
      const budget = { left: 1 };
      const half = 0.46;
      for (const c of sim.vehicles) {
        if (c.type !== "container" || c === v) continue;
        if (Math.abs(c.pose.x - v.pose.x) > 45 || Math.abs(c.pose.y - v.pose.y) > 45) continue;
        const cells = gridFor(gridKey(c.pose.h, c.pose.th), budget);
        if (!cells) continue;
        const fx = Math.cos(c.pose.h);
        const fy = Math.sin(c.pose.h);
        ctx.globalAlpha = 0.45;
        for (const cell of cells) {
          const m = cellToWorld(cell, c.pose.x, c.pose.y, c.pose.h);
          ctx.fillStyle = cell.vis === "hidden" ? "#E5383B" : "#F28C28";
          // Ô vuông thẳng hàng với đầu kéo
          fillPoly(ctx, P, [
            m.x + (fx + fy) * half,
            m.y + (fy - fx) * half,
            m.x + (fx - fy) * half,
            m.y + (fy + fx) * half,
            m.x + (-fx - fy) * half,
            m.y + (-fy + fx) * half,
            m.x + (-fx + fy) * half,
            m.y + (-fy - fx) * half,
          ]);
        }
        ctx.globalAlpha = 1;
      }

      // Cổng trường (chặng cuối)
      const gate = schoolGate(run);
      if (gate) {
        const gx = Math.cos(gate.h);
        const gy = Math.sin(gate.h);
        ctx.fillStyle = "#FFC20E";
        fillPoly(ctx, P, [
          gate.x + gx * 3.2 + gy * 0.8,
          gate.y + gy * 3.2 - gx * 0.8,
          gate.x + gx * 3.2 - gy * 0.8,
          gate.y + gy * 3.2 + gx * 0.8,
          gate.x - gx * 3.2 - gy * 0.8,
          gate.y - gy * 3.2 + gx * 0.8,
          gate.x - gx * 3.2 + gy * 0.8,
          gate.y - gy * 3.2 - gx * 0.8,
        ]);
        const [lx, ly] = P(gate.line.x, gate.line.y);
        ctx.fillStyle = "#F5F5F0";
        ctx.beginPath();
        ctx.arc(lx, ly, Math.max(4, s * 0.8), 0, Math.PI * 2);
        ctx.fill();
        const [tx, ty] = P(gate.x, gate.y);
        ctx.font = `800 ${Math.max(12, s * 1.4)}px "Be Vietnam Pro", system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#FFFFFF";
        ctx.strokeText(live.current.gateText, tx, ty - s * 1.8);
        ctx.fillStyle = "#1F2A44";
        ctx.fillText(live.current.gateText, tx, ty - s * 1.8);
      }

      // Xe cộ (xe đạp điện của bạn tô màu riêng, viền trắng)
      const blink = steady || Math.floor(sim.time / 0.4) % 2 === 0;
      for (const o of sim.vehicles) {
        const me = o === v;
        ctx.fillStyle = me ? PLAYER_COLOR : TYPE_COLORS[o.type];
        for (let k = 0; k < o.obbCount; k++) {
          const quad = o.corners.slice(k * 8, k * 8 + 8);
          fillPoly(ctx, P, quad);
          if (me) {
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
        if (o.signal !== "none" && blink) {
          const c = o.signal === "right" ? 0 : 1;
          const [bx, by] = P(o.corners[2 * c], o.corners[2 * c + 1]);
          ctx.fillStyle = "#FFA21A";
          ctx.beginPath();
          ctx.arc(bx, by, Math.max(2.5, s * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Mũ bảo hiểm vàng trên xe đạp điện của bạn
      const [hx, hy] = P(px - Math.cos(h) * 1.05, py - Math.sin(h) * 1.05);
      ctx.fillStyle = "#FFC20E";
      ctx.strokeStyle = "#1F2A44";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(3, s * 0.3), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Đèn tín hiệu
      for (const sp of layout.signals) {
        const jn = sim.junctions.find((j) => j.g.id === sp.junction);
        if (!jn) continue;
        const [sx, sy] = P(sp.hx, sp.hy);
        ctx.fillStyle = LIGHT_COLORS[jn.lightOfGroup(sp.group).color];
        ctx.strokeStyle = "#1F2A44";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(5, s * 1.1), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      const ending = v.lane.next.length === 0 && v.s > v.lane.length - 12;
      if (ending && !ended) live.current.onRouteEnd();
      ended = ending;
      if (now - lastHud > 120) {
        lastHud = now;
        live.current.onHud(hudOf(sim, v));
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [world, run, input, layout]);

  return (
    <canvas
      ref={ref}
      className="block h-full w-full"
      role="img"
      aria-label={t("Đường phố nhìn từ trên cao (bản 2D): xe đạp điện của bạn màu xanh, mũ vàng; vùng đỏ quanh xe tải là chỗ tài xế không thấy bạn")}
    />
  );
}
