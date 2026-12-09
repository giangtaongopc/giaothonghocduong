// Sơ đồ nhìn từ trên cao (SVG): mặt đường, vạch dừng, đèn, thân xe lớn, người đi đường – vẽ theo mô phỏng lúc đó.
// Dùng cho bản 2D (máy không có 3D) và khi "xuống xe kiểm tra phía sau" ở tình huống lùi xe.

import { rectCorners, toWorld } from "../../logic/geometry";
import { tractorFrame, trailerFrame, TRACTOR_RECT, TRAILER_RECT } from "../../logic/truck";
import { ROAD_HALF, STOP_LINE } from "../../logic/world";
import type { ScenarioInfo } from "./scenarios";
import { ACTOR_SIZE, lightOn, type Run } from "./sim";
import { useTx } from "@/i18n/tx";

const LIGHT_FILL = { red: "#E5383B", yellow: "#FFC20E", green: "#2BA84A", off: "#9AA3B2" } as const;

export function TopDown2D({
  run,
  sc,
  box,
  className = "",
  hideIds = [],
}: {
  run: Run;
  sc: ScenarioInfo;
  box: { minX: number; maxX: number; minY: number; maxY: number };
  className?: string;
  /** Không vẽ những người này (vd. bản 2D lúc theo dõi: người tài xế không thể thấy thì cũng không hiện). */
  hideIds?: readonly string[];
}) {
  const tx = useTx("gocNhin");
  const w = box.maxX - box.minX;
  const h = box.maxY - box.minY;
  // SVG: y hướng xuống → lật trục y
  const pt = (x: number, y: number) => `${(x - box.minX).toFixed(2)},${(box.maxY - y).toFixed(2)}`;
  const poly = (corners: { x: number; y: number }[]) => corners.map((c) => pt(c.x, c.y)).join(" ");
  const tf = tractorFrame(run.truck);
  const rf = trailerFrame(run.truck);
  const light = lightOn(sc.light, sc.axis, run.t).state;
  // Cột đèn của hướng xe lớn đang đi (hướng Tây: cột hướng Bắc xoay 90°)
  const lp = sc.axis === "ew" ? { x: 12.2, y: 8.6 } : { x: 8.6, y: -12.2 };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label={tx("Sơ đồ từ trên cao: {ten}", { ten: sc.title })}>
      <rect x={0} y={0} width={w} height={h} fill="#D8E6C2" />
      {/* đường Bắc – Nam và Đông – Tây */}
      <polygon
        points={poly([
          { x: -ROAD_HALF, y: box.minY },
          { x: ROAD_HALF, y: box.minY },
          { x: ROAD_HALF, y: box.maxY },
          { x: -ROAD_HALF, y: box.maxY },
        ])}
        fill="#4A5160"
      />
      <polygon
        points={poly([
          { x: box.minX, y: -ROAD_HALF },
          { x: box.maxX, y: -ROAD_HALF },
          { x: box.maxX, y: ROAD_HALF },
          { x: box.minX, y: ROAD_HALF },
        ])}
        fill="#4A5160"
      />
      <line
        x1={pt(0, box.minY).split(",")[0]}
        y1={pt(0, box.minY).split(",")[1]}
        x2={pt(0, -ROAD_HALF).split(",")[0]}
        y2={pt(0, -ROAD_HALF).split(",")[1]}
        stroke="#FFC20E"
        strokeWidth={0.15}
      />
      <polygon
        points={poly([
          { x: 0, y: -STOP_LINE - 0.225 },
          { x: ROAD_HALF, y: -STOP_LINE - 0.225 },
          { x: ROAD_HALF, y: -STOP_LINE + 0.225 },
          { x: 0, y: -STOP_LINE + 0.225 },
        ])}
        fill="#F5F5F0"
      />
      {sc.props?.map((p, i) => (
        <circle key={i} cx={Number(pt(p.x, p.y).split(",")[0])} cy={Number(pt(p.x, p.y).split(",")[1])} r={0.3} fill="#F28C28" />
      ))}
      {sc.light && (
        <circle
          cx={Number(pt(lp.x, lp.y).split(",")[0])}
          cy={Number(pt(lp.x, lp.y).split(",")[1])}
          r={0.8}
          fill={LIGHT_FILL[light]}
          stroke="#1F2A44"
          strokeWidth={0.2}
        />
      )}
      {/* xe lớn */}
      <polygon points={poly(rectCorners(TRAILER_RECT).map((c) => toWorld(c, rf)))} fill="#E9EDF3" stroke="#1F2A44" strokeWidth={0.15} />
      <polygon points={poly(rectCorners(TRACTOR_RECT).map((c) => toWorld(c, tf)))} fill="#FFC20E" stroke="#1F2A44" strokeWidth={0.15} />
      {/* dòng xe nền (chế độ Nhiều xe) */}
      {(sc.traffic ?? []).map((d, i) => {
        const st = run.traffic[i];
        if (!st?.on) return null;
        const c = [
          [d.length / 2, -d.width / 2],
          [d.length / 2, d.width / 2],
          [-d.length / 2, d.width / 2],
          [-d.length / 2, -d.width / 2],
        ].map(([al, sd]) => ({ x: st.x + d.dir.x * al + d.dir.y * sd, y: st.y + d.dir.y * al - d.dir.x * sd }));
        return <polygon key={d.id} points={poly(c)} fill={d.color} stroke="#1F2A44" strokeWidth={0.08} opacity={0.85} />;
      })}
      {/* người đi đường */}
      {sc.actors.map((a, i) => {
        if (hideIds.includes(a.id)) return null;
        const st = run.actors[i];
        const { length, width } = ACTOR_SIZE[a.kind];
        const fx = Math.cos(st.theta);
        const fy = Math.sin(st.theta);
        const c = [
          [length / 2, -width / 2],
          [length / 2, width / 2],
          [-length / 2, width / 2],
          [-length / 2, -width / 2],
        ].map(([al, sd]) => ({ x: st.x + fx * al + fy * sd, y: st.y + fy * al - fx * sd }));
        return a.kind === "di-bo" ? (
          <circle
            key={a.id}
            cx={Number(pt(st.x, st.y).split(",")[0])}
            cy={Number(pt(st.x, st.y).split(",")[1])}
            r={0.35}
            fill={a.color}
            stroke="#1F2A44"
            strokeWidth={0.1}
          />
        ) : (
          <polygon key={a.id} points={poly(c)} fill={a.color} stroke="#1F2A44" strokeWidth={0.1} />
        );
      })}
    </svg>
  );
}
