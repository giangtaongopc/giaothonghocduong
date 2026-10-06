// Biểu tượng nhìn ngang (đầu xe quay sang phải) của 6 loại xe lớn – dùng trên nút chọn xe.
// Màu giống mô hình 3D để học sinh nhận ra ngay xe đang xem.

import type { BigVehicleId } from "../logic/bigVehicles";

const INK = "#1F2A44";
const WHITE = "#F4F5F2";

function Wheels({ xs }: { xs: number[] }) {
  return (
    <g>
      {xs.map((x) => (
        <g key={x}>
          <circle cx={x} cy={23.5} r={3.3} fill={INK} />
          <circle cx={x} cy={23.5} r={1.2} fill="#C9CED8" />
        </g>
      ))}
    </g>
  );
}

/** Cabin xe tải đầu bằng, mũi xe tại x = right. */
function Cab({ left, right, top, fill = WHITE }: { left: number; right: number; top: number; fill?: string }) {
  return (
    <g>
      <path d={`M${left} 22 V${top + 1} Q${left} ${top} ${left + 1} ${top} H${right - 1.5} L${right} ${top + 2.5} V22 Z`} fill={fill} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      <path d={`M${right - 4.2} ${top + 1.6} H${right - 1.4} L${right - 0.5} ${top + 3.4} V${top + 7} H${right - 4.2} Z`} fill={INK} opacity="0.85" />
    </g>
  );
}

export function VehicleIcon({ id, className = "" }: { id: BigVehicleId; className?: string }) {
  let art;
  switch (id) {
    case "container":
      art = (
        <>
          <rect x={3} y={5} width={44} height={15} rx={1} fill="#2D6CDF" stroke={INK} strokeWidth="1.1" />
          {[9, 15, 21, 27, 33, 39].map((x) => (
            <line key={x} x1={x} x2={x} y1={6.5} y2={18.5} stroke="#1F4FA8" strokeWidth="1" />
          ))}
          <rect x={3} y={20} width={46} height={2.2} fill={INK} />
          <Cab left={48} right={62} top={8} fill="#FFC20E" />
          <Wheels xs={[9, 15, 47, 57]} />
        </>
      );
      break;
    case "xe-tai":
      art = (
        <>
          <rect x={8} y={5} width={36} height={16} rx={0.8} fill="#C9CED8" stroke={INK} strokeWidth="1.1" />
          {[9, 12.5, 16].map((y) => (
            <line key={y} x1={9.5} x2={42.5} y1={y} y2={y} stroke="#9AA2B1" strokeWidth="0.8" />
          ))}
          <rect x={8} y={21} width={38} height={1.6} fill={INK} />
          <rect x={22} y={21.2} width={14} height={1.2} fill="#FFC20E" />
          <Cab left={45} right={59} top={9} />
          <Wheels xs={[17, 53]} />
        </>
      );
      break;
    case "xe-tron-be-tong":
      art = (
        <>
          <rect x={6} y={19.5} width={42} height={2.4} fill={INK} />
          <g transform="rotate(-8 28 13)">
            <ellipse cx={28} cy={13} rx={17} ry={7.5} fill={WHITE} stroke={INK} strokeWidth="1.1" />
            <path d="M18 7.5 L24 7 L16 19 L12 17.5 Z M30 5.6 L36 6 L28 20.4 L22 20 Z M40 7.2 L44 9.5 L39 18.5 L34 19.8 Z" fill="#D62828" />
            <ellipse cx={28} cy={13} rx={17} ry={7.5} fill="none" stroke={INK} strokeWidth="1.1" />
          </g>
          <path d="M6 9 L10 8 L10 13 L7 13 Z" fill="#5B6478" stroke={INK} strokeWidth="0.8" />
          <Cab left={48} right={62} top={7} />
          <Wheels xs={[11, 18, 56]} />
        </>
      );
      break;
    case "xe-bon-xang-dau":
      art = (
        <>
          <rect x={5} y={19.5} width={43} height={2.4} fill={INK} />
          <rect x={5} y={6} width={41} height={13.5} rx={6.5} fill={WHITE} stroke={INK} strokeWidth="1.1" />
          <path d="M5.6 13 H45.4 V13.5 Q45.4 19.5 39 19.5 H12 Q5.6 19.5 5.6 13.5 Z" fill="#1E5AA8" />
          <line x1={6} x2={45} y1={12.6} y2={12.6} stroke="#F28C28" strokeWidth="1.3" />
          <rect x={5} y={6} width={41} height={13.5} rx={6.5} fill="none" stroke={INK} strokeWidth="1.1" />
          <path d="M33 8 L35.2 10.2 L33 12.4 L30.8 10.2 Z" fill="#D62828" />
          <Cab left={47} right={61} top={8} />
          <Wheels xs={[11, 18, 55]} />
        </>
      );
      break;
    case "xe-buyt":
      art = (
        <>
          <path d="M5 21.5 V7 Q5 5 7 5 H57 Q60 5 60.5 8 L61.5 21.5 Z" fill="#FFC20E" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
          <rect x={8} y={8} width={42} height={6.5} rx={1} fill={INK} opacity="0.85" />
          <path d="M53 7.5 H57.5 Q59.3 7.5 59.6 9.5 L60.3 15 H53 Z" fill={INK} opacity="0.85" />
          <rect x={47.5} y={8} width={4} height={13} fill={INK} opacity="0.6" />
          <rect x={20} y={3.4} width={14} height={1.8} rx={0.5} fill="#E9EEF5" stroke={INK} strokeWidth="0.6" />
          <Wheels xs={[15, 52]} />
        </>
      );
      break;
    case "xe-giuong-nam":
      art = (
        <>
          <path d="M2 21.5 V4.5 Q2 2.5 4 2.5 H58 Q61 2.5 61.5 5.5 L62.5 21.5 Z" fill="#1E6FD9" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
          <rect x={4.5} y={6} width={48} height={4.5} rx={0.8} fill={INK} opacity="0.85" />
          <rect x={4.5} y={12.2} width={48} height={4.5} rx={0.8} fill={INK} opacity="0.85" />
          <path d="M55 5 H58.5 Q60.3 5 60.6 7 L61.3 15 H55 Z" fill={INK} opacity="0.85" />
          <path d="M3 18.5 Q20 15.5 34 18.5 T61 17.5" fill="none" stroke="#F4F5F2" strokeWidth="1.2" />
          <Wheels xs={[19, 51]} />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 64 28" className={className} aria-hidden>
      {art}
    </svg>
  );
}
