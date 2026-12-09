// Bản 2D (SVG) của màn "Ngồi ghế tài xế": dùng khi máy không có WebGL hoặc máy yếu. Không ngồi được trong cabin nên
// người chơi nhìn sơ đồ từ trên cao và chọn những xe máy mà mình nghĩ tài xế THẤY ĐƯỢC; xem kết quả thì hiện lưới chỗ
// tài xế không thể thấy (cùng phép tính với bản 3D).

import { useMemo, type KeyboardEvent } from "react";
import { RoadBase2D, Truck2D } from "../../components/Road2D";
import type { ViewChannel } from "../../drive/driverView";
import { blindCells, topBox, type Phase, type PreparedRound } from "./logic";
import { useLevelText } from "../levelText";

interface Props {
  prepared: PreparedRound;
  phase: Phase;
  found: Record<string, ViewChannel>;
  wrong: readonly string[];
  onToggle: (bikeId: string) => void;
}

const DEG = 180 / Math.PI;

export function GheTaiXeBoard({ prepared, phase, found, wrong, onToggle }: Props) {
  const round = prepared.round;
  const lt = useLevelText();
  const tx = lt.tx;
  const fr = useMemo(() => topBox(prepared, 4), [prepared]);
  const reveal = phase !== "look";
  const cells = useMemo(() => (reveal ? blindCells(prepared) : []), [reveal, prepared]);
  const light = round.light === "off" ? null : round.light === "red" ? "#E5383B" : "#2BA84A";
  // Ô lưới thẳng hàng với đầu kéo (SVG quay theo chiều kim đồng hồ, trục y hướng xuống)
  const cellRot = -(prepared.pose.h * DEG) + 90;

  function key(e: KeyboardEvent, id: string) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onToggle(id);
    }
  }

  return (
    <svg
      viewBox={`${fr.minX} ${-fr.maxY} ${fr.maxX - fr.minX} ${fr.maxY - fr.minY}`}
      className="h-full w-full"
      role="group"
      aria-label={tx("Sơ đồ nhìn từ trên xuống: {ten}", { ten: lt.heavy(round.title) })}
    >
      <RoadBase2D light={light} />

      {cells.map((c, i) => (
        <rect
          key={i}
          x={c.x - 0.47}
          y={-c.y - 0.47}
          width={0.94}
          height={0.94}
          fill={c.vis === "hidden" ? "#E5383B" : "#F28C28"}
          fillOpacity={0.5}
          transform={`rotate(${cellRot} ${c.x} ${-c.y})`}
        />
      ))}

      <Truck2D state={prepared.state} signal={round.signal} />

      {round.bikes.map((b, i) => {
        const chosen = !!found[b.id] || wrong.includes(b.id);
        const visible = !!prepared.sights[b.id].best;
        let ring = chosen ? "#FFC20E" : "#FFFFFF";
        if (reveal) ring = found[b.id] ? "#1B7A35" : visible ? "#FFC20E" : "#B42318";
        const rot = -(b.theta * DEG) + 90;
        return (
          <g
            key={b.id}
            role="button"
            tabIndex={reveal ? -1 : 0}
            aria-label={tx("Xe máy {n}", { n: i + 1 })}
            aria-pressed={chosen}
            onClick={() => !reveal && onToggle(b.id)}
            onKeyDown={(e) => !reveal && key(e, b.id)}
            style={{ cursor: reveal ? "default" : "pointer" }}
          >
            <circle cx={b.x} cy={-b.y} r={1.35} fill={ring} fillOpacity={chosen || reveal ? 0.95 : 0.35} stroke="#1F2A44" strokeWidth={0.18} />
            <g transform={`translate(${b.x} ${-b.y}) rotate(${rot})`} pointerEvents="none">
              <rect x={-0.3} y={-0.9} width={0.6} height={1.8} rx={0.25} fill={b.color} stroke="#1F2A44" strokeWidth={0.1} />
              <circle cx={0} cy={0.12} r={0.3} fill={b.helmet} stroke="#1F2A44" strokeWidth={0.08} />
            </g>
            {reveal && (
              <text
                x={b.x}
                y={-b.y - 1.75}
                textAnchor="middle"
                fontSize="1.2"
                fontWeight="800"
                fill="#1F2A44"
                stroke="#FFFFFF"
                strokeWidth={0.25}
                paintOrder="stroke"
              >
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
