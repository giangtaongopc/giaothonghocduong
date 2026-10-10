// Sơ đồ 2D (SVG) dùng chung cho bản 2D các màn: ngã tư (đường, vỉa hè, vạch kẻ, đèn tín hiệu) và xe container.
// Toạ độ SVG: x = x bản đồ, y = −y bản đồ (Bắc ở trên).

import { rectCorners, toWorld, type Vec2 } from "../logic/geometry";
import { TRACTOR_RECT, TRAILER_RECT, tractorFrame, trailerFrame, type TruckState } from "../logic/truck";
import { CROSSWALK, LANE, QUADRANTS, quadrantPolygon, ROAD_EXTENT, ROAD_HALF, SIDEWALK, STOP_LINE, STOP_LINE_WIDTH, TRAFFIC_LIGHT_NB } from "../logic/world";

/** Danh sách điểm bản đồ → thuộc tính `points` của SVG. */
export const svgPoints = (list: Vec2[]) => list.map((p) => `${p.x.toFixed(2)},${(-p.y).toFixed(2)}`).join(" ");

/** Nền: đường, vỉa hè, đất, vạch kẻ; đèn tín hiệu hướng Bắc (null = không vẽ đèn). */
export function RoadBase2D({ light }: { light: string | null }) {
  return (
    <>
      <rect x={-ROAD_EXTENT} y={-ROAD_EXTENT} width={ROAD_EXTENT * 2} height={ROAD_EXTENT * 2} fill="#4A5160" />
      {QUADRANTS.map(([sx, sy]) => (
        <g key={`${sx}${sy}`}>
          <polygon points={svgPoints(quadrantPolygon(sx, sy, 0))} fill="#D6D1C4" />
          <polygon points={svgPoints(quadrantPolygon(sx, sy, SIDEWALK))} fill="#CFE3B0" />
        </g>
      ))}
      <g stroke="#FFC20E" strokeWidth="0.12">
        {[-0.15, 0.15].map((o) => (
          <g key={o}>
            <line x1={o} y1={STOP_LINE} x2={o} y2={ROAD_EXTENT} />
            <line x1={o} y1={-STOP_LINE} x2={o} y2={-ROAD_EXTENT} />
            <line x1={STOP_LINE} y1={o} x2={ROAD_EXTENT} y2={o} />
            <line x1={-STOP_LINE} y1={o} x2={-ROAD_EXTENT} y2={o} />
          </g>
        ))}
      </g>
      <g stroke="#F5F5F0" strokeWidth="0.15" strokeDasharray="3 3">
        {[-LANE, LANE].map((o) => (
          <g key={o}>
            <line x1={o} y1={STOP_LINE} x2={o} y2={ROAD_EXTENT} />
            <line x1={o} y1={-STOP_LINE} x2={o} y2={-ROAD_EXTENT} />
            <line x1={STOP_LINE} y1={o} x2={ROAD_EXTENT} y2={o} />
            <line x1={-STOP_LINE} y1={o} x2={-ROAD_EXTENT} y2={o} />
          </g>
        ))}
      </g>
      <g fill="#F5F5F0">
        <rect x={0} y={STOP_LINE - STOP_LINE_WIDTH / 2} width={ROAD_HALF} height={STOP_LINE_WIDTH} />
        {Array.from({ length: 14 }, (_, k) => (
          <rect key={k} x={-ROAD_HALF + 0.25 + k} y={CROSSWALK.far} width={0.5} height={CROSSWALK.near - CROSSWALK.far} />
        ))}
      </g>
      {light && <circle cx={TRAFFIC_LIGHT_NB.x} cy={-TRAFFIC_LIGHT_NB.y} r={0.9} fill={light} stroke="#1F2A44" strokeWidth="0.3" />}
    </>
  );
}

/** Xe container nhìn từ trên xuống: thùng xanh, đầu kéo, cabin vàng; đèn xi nhan nhấp nháy. */
export function Truck2D({ state, signal }: { state: TruckState; signal: "left" | "right" | "reverse" | "none" }) {
  const tf = tractorFrame(state);
  const rf = trailerFrame(state);
  const blinkLeft = signal === "left" || signal === "reverse";
  const blinkRight = signal === "right" || signal === "reverse";
  const corner = (u: number) => toWorld({ u, v: 0 }, tf);
  return (
    <>
      <polygon points={svgPoints(rectCorners(TRAILER_RECT).map((c) => toWorld(c, rf)))} fill="#2D6CDF" stroke="#1F2A44" strokeWidth={0.15} />
      <polygon points={svgPoints(rectCorners(TRACTOR_RECT).map((c) => toWorld(c, tf)))} fill="#2B3448" stroke="#1F2A44" strokeWidth={0.15} />
      <polygon
        points={svgPoints(
          [
            { u: -1.25, v: 0 },
            { u: 1.25, v: 0 },
            { u: 1.25, v: -2.4 },
            { u: -1.25, v: -2.4 },
          ].map((c) => toWorld(c, tf)),
        )}
        fill="#FFC20E"
        stroke="#1F2A44"
        strokeWidth={0.15}
      />
      {blinkLeft && <circle className="motion-safe:animate-blink" cx={corner(-1.25).x} cy={-corner(-1.25).y} r={0.4} fill="#FF9F1C" />}
      {blinkRight && <circle className="motion-safe:animate-blink" cx={corner(1.25).x} cy={-corner(1.25).y} r={0.4} fill="#FF9F1C" />}
    </>
  );
}
