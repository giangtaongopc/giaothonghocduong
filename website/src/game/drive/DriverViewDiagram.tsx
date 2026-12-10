// Sơ đồ tĩnh (SVG, không cần WebGL) vùng tài xế xe tải không thấy, nhìn từ trên xuống – dùng cho chế độ
// dự phòng của chế độ lái (máy không có WebGL / máy quá yếu). Các ô đỏ / cam tính bằng blindZoneCells, tức là từ
// CÙNG hình học tầm nhìn của buồng lái trong trò chơi (kính chắn gió, cột A, 2 gương lớn, gương cầu lồi) – không vẽ tay.

import { useMemo } from "react";
import { TRUCK } from "../logic/truck";
import { blindZoneCells, NEAR_BODY } from "./driverView";
import { useTx } from "@/i18n/tx";

const CELL = 0.5;
const LANE = 3.5;
/** Khung nhìn (m): ngang từ L0 tới L1 (dương = bên phải xe), dọc từ F1 (trước) tới F0 (sau). */
const L0 = -7;
const L1 = 8.5;
const F0 = -25;
const F1 = 8.5;

export function DriverViewDiagram({ className = "" }: { className?: string }) {
  const tx = useTx("laiXe");
  // Xe thẳng hàng, đầu xe hướng lên trên (Bắc)
  // Chỉ vùng sát xe (như khi chấm điểm) – lệch nửa ô để tâm ô không rơi đúng mép
  const cells = useMemo(
    () =>
      blindZoneCells(
        { x: 0, y: 0, h: Math.PI / 2, kx: 0, ky: TRUCK.tractor.rearAxle, th: Math.PI / 2 },
        { cell: CELL, fwd: [F0, F1], lat: [L0, L1], near: NEAR_BODY + 0.5 },
      ),
    [],
  );
  const hw = TRUCK.width / 2;
  // SVG: x = ngang (phải dương), y = −dọc (phía trước ở trên)
  const lanes = [-1.5, -0.5, 0.5, 1.5].map((k) => k * LANE);
  return (
    <svg
      viewBox={`${L0} ${-F1} ${L1 - L0} ${F1 - F0}`}
      className={className}
      role="img"
      aria-label={tx("Sơ đồ xe tải nhìn từ trên xuống: quanh thân xe, ô đỏ là chỗ tài xế không nhìn thấy xe máy, ô cam là chỗ chỉ thấy qua gương cầu lồi nhỏ")}
    >
      <rect x={L0} y={-F1} width={L1 - L0} height={F1 - F0} fill="#4A5160" />
      {/* Vỉa hè bên phải làn xe máy */}
      <rect x={1.5 * LANE + 0.25} y={-F1} width={L1 - 1.5 * LANE} height={F1 - F0} fill="#D6D1C4" />
      {lanes.map((x, i) => (
        <line
          key={x}
          x1={x}
          x2={x}
          y1={-F1}
          y2={-F0}
          stroke={i === 0 ? "#FFC20E" : "#F5F5F0"}
          strokeWidth={0.15}
          strokeDasharray={i === 0 || i === 3 ? undefined : "1.6 1.2"}
          opacity={0.85}
        />
      ))}
      {/* Vạch đứt chia 2 làn xe máy (như trên đường trong trò chơi) */}
      <line x1={LANE} x2={LANE} y1={-F1} y2={-F0} stroke="#F5F5F0" strokeWidth={0.15} strokeDasharray="1.6 1.2" opacity={0.85} />
      {cells.map((c) => (
        <rect
          key={`${c.fwd}:${c.lat}`}
          x={c.lat - CELL / 2}
          y={-c.fwd - CELL / 2}
          width={CELL}
          height={CELL}
          fill={c.vis === "hidden" ? "#E5383B" : "#FF922B"}
          opacity={c.vis === "hidden" ? 0.72 : 0.6}
        />
      ))}
      {/* Đầu kéo + rơ-moóc */}
      <rect x={-hw} y={0} width={TRUCK.width} height={-TRUCK.tractor.rear} rx={0.25} fill="#E0A800" stroke="#1F2A44" strokeWidth={0.12} />
      <rect x={-hw + 0.15} y={0.15} width={TRUCK.width - 0.3} height={0.7} fill="#1F2A44" opacity={0.75} />
      <rect
        x={-hw}
        y={-TRUCK.trailer.front}
        width={TRUCK.width}
        height={TRUCK.trailer.front - TRUCK.trailer.rear}
        rx={0.2}
        fill="#2E5AA8"
        stroke="#1F2A44"
        strokeWidth={0.12}
      />
      {/* Ghế tài xế (bên trái cabin) */}
      <circle cx={-0.55} cy={1.5} r={0.32} fill="#FFFFFF" stroke="#1F2A44" strokeWidth={0.1} />
      <text x={0} y={3.4} textAnchor="middle" fontSize={0.62} fontWeight={800} fill="#1F2A44">
        {tx("Tài xế")}
      </text>
      <text x={1.5 * LANE + 2} y={-F1 + 1.6} textAnchor="middle" fontSize={0.8} fontWeight={700} fill="#1F2A44">
        {tx("Vỉa hè")}
      </text>
      <text x={LANE} y={-F0 - 0.8} textAnchor="middle" fontSize={0.8} fontWeight={700} fill="#F5F5F0">
        {tx("Làn xe máy")}
      </text>
    </svg>
  );
}
