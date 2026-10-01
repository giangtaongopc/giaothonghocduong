// Sơ đồ vùng mù nhìn từ trên xuống, vẽ bằng SVG từ CÙNG dữ liệu đa giác mà game dùng.
// Dùng cho trang chủ, bài học và làm chế độ dự phòng khi máy không có WebGL.

import { BLIND_ZONE_PARTS, ZONE_INFO, type ZoneId } from "../logic/blindZone";
import { TRAILER_RECT, TRACTOR_RECT, TRUCK } from "../logic/truck";

interface Props {
  /** Vùng được làm nổi bật; "all" = tất cả; null = chỉ vẽ xe. */
  highlight?: ZoneId | "all" | null;
  labels?: boolean;
  className?: string;
}

const KINGPIN_V = TRUCK.tractor.rearAxle; // -5: gốc khung rơ-moóc trong khung xe thẳng hàng

function toSvg(u: number, v: number, body: "tractor" | "trailer") {
  const vt = body === "trailer" ? v + KINGPIN_V : v;
  return `${u.toFixed(2)},${(-vt).toFixed(2)}`;
}

const LABELS: Record<ZoneId, { x: number; y: number; text: string }> = {
  FRONT: { x: 0.25, y: -1.4, text: "Trước" },
  RIGHT: { x: 3.4, y: 6.5, text: "Phải" },
  LEFT: { x: -2.05, y: 6.5, text: "Trái" },
  REAR: { x: 0, y: 20.5, text: "Sau" },
};

export function BlindZoneDiagram({ highlight = "all", labels = true, className = "" }: Props) {
  const active = (z: ZoneId) => highlight === "all" || highlight === z;
  const title =
    highlight && highlight !== "all" ? `Sơ đồ xe container nhìn từ trên xuống, tô đỏ ${ZONE_INFO[highlight].name.toLowerCase()}` : "Sơ đồ 4 vùng mù của xe container nhìn từ trên xuống";

  return (
    <svg viewBox="-6.5 -4.6 14 30" className={className} role="img" aria-label={title}>
      {/* Mặt đường + vạch làn */}
      <rect x="-6.5" y="-4.6" width="14" height="30" fill="#4A5160" rx="0.6" />
      <line x1="-1.75" y1="-4.6" x2="-1.75" y2="25.4" stroke="#fff" strokeWidth="0.15" strokeDasharray="1.6 1.2" opacity="0.7" />
      <line x1="1.75" y1="-4.6" x2="1.75" y2="25.4" stroke="#fff" strokeWidth="0.15" strokeDasharray="1.6 1.2" opacity="0.7" />
      <line x1="5.25" y1="-4.6" x2="5.25" y2="25.4" stroke="#fff" strokeWidth="0.15" strokeDasharray="1.6 1.2" opacity="0.7" />

      {/* Vùng mù */}
      {BLIND_ZONE_PARTS.map((p, i) => (
        <polygon
          key={i}
          points={p.polygon.map((pt) => toSvg(pt.u, pt.v, p.body)).join(" ")}
          fill="#E5383B"
          opacity={active(p.zone) ? 0.55 : 0.12}
          stroke={active(p.zone) ? "#FFB3B4" : "none"}
          strokeWidth="0.12"
        />
      ))}

      {/* Khung gầm đầu kéo (nằm dưới đầu thùng) */}
      <rect x={-1.2} y={2.4} width={2.4} height={3.6} fill="#2B3448" rx="0.1" />
      {/* Rơ-moóc (container) */}
      <rect
        x={TRAILER_RECT.uMin}
        y={-(TRAILER_RECT.vMax + KINGPIN_V)}
        width={TRAILER_RECT.uMax - TRAILER_RECT.uMin}
        height={TRAILER_RECT.vMax - TRAILER_RECT.vMin}
        fill="#2D6CDF"
        stroke="#1F2A44"
        strokeWidth="0.15"
        rx="0.15"
      />
      {[...Array(10)].map((_, i) => (
        <line key={i} x1={-1.1} x2={1.1} y1={5.3 + i * 1.05} y2={5.3 + i * 1.05} stroke="#1F4FA8" strokeWidth="0.08" />
      ))}
      {/* Đầu kéo */}
      <rect x={TRACTOR_RECT.uMin} y={0} width={2.5} height={-TRUCK.tractor.cabBack} fill="#FFC20E" stroke="#1F2A44" strokeWidth="0.15" rx="0.3" />
      <rect x={-1.0} y={0.25} width={2.0} height={0.5} fill="#1F2A44" opacity="0.8" rx="0.1" />
      {/* Gương */}
      <rect x={-1.65} y={0.5} width={0.4} height={0.25} fill="#1F2A44" />
      <rect x={1.25} y={0.5} width={0.4} height={0.25} fill="#1F2A44" />
      {/* Ghế tài xế (bên trái) */}
      <circle cx={-0.55} cy={1.4} r={0.35} fill="#fff" stroke="#1F2A44" strokeWidth="0.1" />

      {labels &&
        (Object.keys(LABELS) as ZoneId[]).map((z) => (
          <text
            key={z}
            x={LABELS[z].x}
            y={LABELS[z].y}
            fontSize="0.95"
            fontWeight="800"
            textAnchor="middle"
            fill="#fff"
            opacity={active(z) ? 1 : 0.5}
            style={{ paintOrder: "stroke" }}
            stroke="#1F2A44"
            strokeWidth="0.25"
          >
            {LABELS[z].text}
          </text>
        ))}
    </svg>
  );
}
