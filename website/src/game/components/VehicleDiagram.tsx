// Sơ đồ vùng mù nhìn từ trên xuống cho 6 loại xe lớn, vẽ bằng SVG từ CÙNG dữ liệu đa giác mà cảnh 3D dùng
// (logic/bigVehicles.ts). Mọi xe vẽ cùng một tỉ lệ (khung 14 × 30 m, mũi xe cùng một chỗ) để so sánh được độ dài
// thân xe và độ lớn vùng mù. Dùng cho trang chủ, bài học, bảng so sánh và chế độ dự phòng khi không có WebGL.

import { useId, type ReactNode } from "react";
import { BIG_VEHICLES, zoneBounds, type BigVehicle, type BigVehicleId } from "../logic/bigVehicles";
import { ZONE_IDS, ZONE_INFO, type ZoneId } from "../logic/blindZone";
// Thẻ "xe container" của trang Điểm mù: luôn kích thước container (không theo xe của màn chơi)
import { CONTAINER as TRUCK, CONTAINER_TRAILER_RECT as TRAILER_RECT } from "../logic/heavy";
import { VEHICLE_CONTENT } from "@/content/vehicleBlindSpots";
import { useTx } from "@/i18n/tx";
import { useLang } from "@/i18n";

interface Props {
  vehicle: BigVehicleId;
  /** Vùng được làm nổi bật; "all" = tất cả; null = chỉ vẽ xe. */
  highlight?: ZoneId | "all" | null;
  labels?: boolean;
  /** Thước tỉ lệ 5 m ở góc dưới (bảng so sánh). */
  scaleBar?: boolean;
  className?: string;
}

const VIEW = { x: -6.5, y: -4.6, w: 14, h: 30 };
const INK = "#1F2A44";
const WHITE = "#F4F5F2";
const GLASS = "#1F2A44";

const LABEL_TEXT: Record<ZoneId, string> = { FRONT: "Trước", RIGHT: "Phải", LEFT: "Trái", REAR: "Sau" };
/** Nhãn đủ chữ dùng làm khoá dịch (chữ "Trước" một mình trùng với nút "Trước" = bước trước). */
const LABEL_FULL: Record<ZoneId, string> = { FRONT: "Phía trước", RIGHT: "Bên phải", LEFT: "Bên trái", REAR: "Phía sau" };

/** Toạ độ SVG: x = u, y = −v (mũi xe ở trên). */
const pts = (poly: readonly { u: number; v: number }[]) => poly.map((p) => `${p.u.toFixed(2)},${(-p.v).toFixed(2)}`).join(" ");

// Container: giữ nguyên vị trí nhãn như sơ đồ cũ (đã quen trên trang chủ)
const CONTAINER_LABELS: Record<ZoneId, { x: number; y: number }> = {
  FRONT: { x: 0.25, y: -1.4 },
  RIGHT: { x: 3.4, y: 6.5 },
  LEFT: { x: -2.05, y: 6.5 },
  REAR: { x: 0, y: 20.5 },
};

/** Nhãn luôn nằm trong khung sơ đồ (vùng mù hình học có thể trải quá khung – phần ngoài khung bị cắt). */
function labelPos(v: BigVehicle, z: ZoneId): { x: number; y: number } {
  const p = rawLabelPos(v, z);
  return { x: Math.max(VIEW.x + 1, Math.min(VIEW.x + VIEW.w - 1, p.x)), y: Math.max(VIEW.y + 1, Math.min(VIEW.y + VIEW.h - 0.6, p.y)) };
}

function rawLabelPos(v: BigVehicle, z: ZoneId): { x: number; y: number } {
  if (v.id === "container") return CONTAINER_LABELS[z];
  const b = zoneBounds(v, z);
  switch (z) {
    case "FRONT":
      // Vùng trước ngắn quá thì đặt nhãn ngay phía trên vùng
      return { x: (b.uMin + b.uMax) / 2 + 0.2, y: b.vMax >= 1.8 ? -b.vMax / 2 + 0.35 : -(b.vMax + 0.6) };
    case "RIGHT":
      return { x: (b.uMin + b.uMax) / 2 + 0.15, y: -(b.vMax - (b.vMax - b.vMin) * 0.3) + 0.35 };
    case "LEFT":
      return { x: -v.width / 2 - 2, y: -(b.vMax + b.vMin) / 2 + 0.35 };
    case "REAR":
      return { x: 0, y: -(b.vMax + b.vMin) / 2 + 0.35 };
  }
}

export function VehicleDiagram({ vehicle, highlight = "all", labels = true, scaleBar = false, className = "" }: Props) {
  const v = BIG_VEHICLES[vehicle];
  const tx = useTx("diemMu");
  const lang = useLang();
  const name = tx(VEHICLE_CONTENT[vehicle].name);
  const active = (z: ZoneId) => highlight === "all" || highlight === z;
  const title =
    highlight && highlight !== "all"
      ? tx("Sơ đồ {xe} nhìn từ trên xuống, tô đỏ {vung}", { xe: name.toLowerCase(), vung: tx(ZONE_INFO[highlight].name).toLowerCase() })
      : tx("Sơ đồ 4 vùng mù của {xe} nhìn từ trên xuống", { xe: name.toLowerCase() });

  return (
    <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} className={className} role="img" aria-label={title}>
      {/* Mặt đường + vạch làn */}
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill="#4A5160" rx="0.6" />
      {[-1.75, 1.75, 5.25].map((x) => (
        <line key={x} x1={x} y1={VIEW.y} x2={x} y2={VIEW.y + VIEW.h} stroke="#fff" strokeWidth="0.15" strokeDasharray="1.6 1.2" opacity="0.7" />
      ))}

      {/* Vùng mù */}
      {v.zones.map((p, i) => (
        <polygon
          key={i}
          points={pts(p.polygon)}
          fill="#E5383B"
          opacity={active(p.zone) ? 0.55 : 0.12}
          stroke={active(p.zone) ? "#FFB3B4" : "none"}
          strokeWidth="0.12"
        />
      ))}
      {/* Lỗ thủng: chỗ thấy được lọt giữa vùng mù – tô lại màu mặt đường */}
      {v.holes.map((p, i) => (
        <polygon key={`h${i}`} points={pts(p.polygon)} fill="#4A5160" />
      ))}

      {vehicle === "container" ? <ContainerArt /> : <RigidArt v={v} />}

      {labels &&
        ZONE_IDS.filter((z) => v.zones.some((p) => p.zone === z)).map((z) => {
          const at = labelPos(v, z);
          return (
            <text
              key={z}
              x={at.x}
              y={at.y}
              fontSize="0.95"
              fontWeight="800"
              textAnchor="middle"
              fill="#fff"
              opacity={active(z) ? 1 : 0.5}
              style={{ paintOrder: "stroke" }}
              stroke={INK}
              strokeWidth="0.25"
            >
              {lang === "vi" ? LABEL_TEXT[z] : tx(LABEL_FULL[z])}
            </text>
          );
        })}

      {/* Xe kính chắn gió thấp (xe buýt, xe khách): phép dò tia không còn vùng mù phía trước với học sinh – ghi rõ thay vì để trống */}
      {labels && !v.zones.some((p) => p.zone === "FRONT") && (
        <text
          x={0}
          y={-2.3}
          fontSize="0.8"
          fontWeight="800"
          textAnchor="middle"
          fill="#7EE2A0"
          opacity={active("FRONT") ? 1 : 0.6}
          style={{ paintOrder: "stroke" }}
          stroke={INK}
          strokeWidth="0.25"
        >
          {tx("Trước: tài xế thấy bạn")}
        </text>
      )}

      {scaleBar && (
        <g aria-hidden>
          <line x1={-5.8} x2={-0.8} y1={24.4} y2={24.4} stroke="#fff" strokeWidth="0.18" />
          {[-5.8, -0.8].map((x) => (
            <line key={x} x1={x} x2={x} y1={24.0} y2={24.8} stroke="#fff" strokeWidth="0.18" />
          ))}
          <text x={-3.3} y={23.6} fontSize="0.8" fontWeight="700" textAnchor="middle" fill="#fff">
            5 m
          </text>
        </g>
      )}
    </svg>
  );
}

/** Xe container – giữ đúng hình của sơ đồ cũ. */
function ContainerArt() {
  const kingpin = TRUCK.tractor.rearAxle;
  return (
    <g>
      <rect x={-1.2} y={2.4} width={2.4} height={3.6} fill="#2B3448" rx="0.1" />
      <rect
        x={TRAILER_RECT.uMin}
        y={-(TRAILER_RECT.vMax + kingpin)}
        width={TRAILER_RECT.uMax - TRAILER_RECT.uMin}
        height={TRAILER_RECT.vMax - TRAILER_RECT.vMin}
        fill="#2D6CDF"
        stroke={INK}
        strokeWidth="0.15"
        rx="0.15"
      />
      {[...Array(10)].map((_, i) => (
        <line key={i} x1={-1.1} x2={1.1} y1={5.3 + i * 1.05} y2={5.3 + i * 1.05} stroke="#1F4FA8" strokeWidth="0.08" />
      ))}
      <rect x={-1.25} y={0} width={2.5} height={-TRUCK.tractor.cabBack} fill="#FFC20E" stroke={INK} strokeWidth="0.15" rx="0.3" />
      <rect x={-1.0} y={0.25} width={2.0} height={0.5} fill={GLASS} opacity="0.8" rx="0.1" />
      <rect x={-1.65} y={0.5} width={0.4} height={0.25} fill={INK} />
      <rect x={1.25} y={0.5} width={0.4} height={0.25} fill={INK} />
      <circle cx={-0.55} cy={1.4} r={0.35} fill="#fff" stroke={INK} strokeWidth="0.1" />
    </g>
  );
}

/** Gương: xe tải gắn hai bên cửa cabin; xe buýt, xe khách gắn kiểu "tai thỏ" vươn ra trước đầu xe. */
function Mirrors({ hw, busStyle }: { hw: number; busStyle: boolean }) {
  if (busStyle) {
    return (
      <g fill={INK}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <line x1={s * (hw - 0.2)} x2={s * (hw + 0.2)} y1={0.1} y2={-0.4} stroke={INK} strokeWidth="0.1" />
            <rect x={s > 0 ? hw + 0.05 : -hw - 0.35} y={-0.6} width={0.3} height={0.26} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g fill={INK}>
      <rect x={-hw - 0.38} y={0.4} width={0.38} height={0.24} />
      <rect x={hw} y={0.4} width={0.38} height={0.24} />
    </g>
  );
}

function RigidArt({ v }: { v: BigVehicle }) {
  // useId có ký tự đặc biệt (":", "«") – lọc bỏ để dùng được trong url(#…)
  const clip = `drum${useId().replace(/[^\w-]/g, "")}`;
  const hw = v.width / 2;
  const L = v.length;
  const bus = v.cabLength === 0;
  let body: ReactNode;
  switch (v.id) {
    case "xe-tai":
      body = (
        <>
          <rect x={-hw} y={1.9} width={v.width} height={L - 1.9} fill="#C9CED8" stroke={INK} strokeWidth="0.12" rx="0.12" />
          {[2.6, 3.4, 4.2, 5.0, 5.8].map((y) => (
            <line key={y} x1={-hw + 0.1} x2={hw - 0.1} y1={y} y2={y} stroke="#A2AAB8" strokeWidth="0.06" />
          ))}
          <rect x={-hw} y={0} width={v.width} height={v.cabLength} fill={WHITE} stroke={INK} strokeWidth="0.12" rx="0.25" />
          <rect x={-hw + 0.15} y={0.15} width={v.width - 0.3} height={0.42} fill={GLASS} opacity="0.75" rx="0.08" />
        </>
      );
      break;
    case "xe-tron-be-tong":
      body = (
        <>
          <rect x={-0.55} y={2.2} width={1.1} height={L - 2.4} fill="#2B3140" />
          <clipPath id={clip}>
            <rect x={-1.15} y={2.6} width={2.3} height={6.0} rx="1.0" />
          </clipPath>
          <rect x={-1.15} y={2.6} width={2.3} height={6.0} rx="1.0" fill={WHITE} />
          <g clipPath={`url(#${clip})`}>
            {[2.4, 4.2, 6.0, 7.8].map((y) => (
              <path key={y} d={`M -1.4 ${y + 1.1} L 1.4 ${y} L 1.4 ${y + 0.5} L -1.4 ${y + 1.6} Z`} fill="#D62828" />
            ))}
          </g>
          <rect x={-1.15} y={2.6} width={2.3} height={6.0} rx="1.0" fill="none" stroke={INK} strokeWidth="0.12" />
          <rect x={-0.5} y={8.65} width={1.0} height={0.75} fill="#5B6478" stroke={INK} strokeWidth="0.08" />
          <rect x={-hw} y={0} width={v.width} height={v.cabLength} fill={WHITE} stroke={INK} strokeWidth="0.12" rx="0.25" />
          <rect x={-hw + 0.15} y={0.15} width={v.width - 0.3} height={0.5} fill={GLASS} opacity="0.75" rx="0.08" />
        </>
      );
      break;
    case "xe-bon-xang-dau":
      body = (
        <>
          <rect x={-1.2} y={2.5} width={2.4} height={6.8} rx="0.6" fill={WHITE} stroke={INK} strokeWidth="0.12" />
          <rect x={-1.2} y={2.7} width={0.32} height={6.4} fill="#1E5AA8" />
          <rect x={0.88} y={2.7} width={0.32} height={6.4} fill="#1E5AA8" />
          <line x1={-0.85} x2={-0.85} y1={2.7} y2={9.1} stroke="#F28C28" strokeWidth="0.12" />
          <line x1={0.85} x2={0.85} y1={2.7} y2={9.1} stroke="#F28C28" strokeWidth="0.12" />
          {[3.6, 5.2, 6.8, 8.4].map((y) => (
            <circle key={y} cx={0} cy={y} r={0.28} fill="#C9CED8" stroke={INK} strokeWidth="0.06" />
          ))}
          <rect x={-hw} y={0} width={v.width} height={v.cabLength} fill={WHITE} stroke={INK} strokeWidth="0.12" rx="0.25" />
          <rect x={-hw + 0.15} y={0.15} width={v.width - 0.3} height={0.5} fill={GLASS} opacity="0.75" rx="0.08" />
        </>
      );
      break;
    case "xe-buyt":
      body = (
        <>
          <rect x={-hw} y={0} width={v.width} height={L} rx="0.35" fill="#FFC20E" stroke={INK} strokeWidth="0.12" />
          <rect x={-hw + 0.15} y={0.08} width={v.width - 0.3} height={0.5} fill={GLASS} opacity="0.8" rx="0.1" />
          <rect x={-0.75} y={2.2} width={1.5} height={2.4} rx="0.15" fill="#E9EEF5" stroke={INK} strokeWidth="0.06" />
          <rect x={-0.4} y={5.4} width={0.8} height={0.7} fill="#E0A800" />
        </>
      );
      break;
    case "xe-giuong-nam":
      body = (
        <>
          <rect x={-hw} y={0} width={v.width} height={L} rx="0.4" fill="#1E6FD9" stroke={INK} strokeWidth="0.12" />
          <rect x={-hw + 0.2} y={0.75} width={v.width - 0.4} height={L - 1.3} rx="0.3" fill="#E9EEF5" />
          <rect x={-hw + 0.15} y={0.08} width={v.width - 0.3} height={0.55} fill={GLASS} opacity="0.8" rx="0.1" />
          <rect x={-0.8} y={2.4} width={1.6} height={2.2} rx="0.15" fill="#C9CED8" stroke={INK} strokeWidth="0.06" />
        </>
      );
      break;
    default:
      body = null;
  }
  return (
    <g>
      {body}
      <Mirrors hw={hw} busStyle={bus} />
      {/* Ghế tài xế (bên trái) */}
      <circle cx={-hw + 0.5} cy={v.eye.back} r={0.3} fill="#fff" stroke={INK} strokeWidth="0.1" />
    </g>
  );
}
