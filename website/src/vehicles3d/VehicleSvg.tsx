// Hình 2D vẽ tay (nhìn ngang) 17 loại xe – cùng phong cách viền mực với "Con đường đến trường". Xe ưu tiên có đèn nhấp nháy
// đúng màu theo Luật 36 Điều 27 khoản 3. Toạ độ khung 0…200 × 0…120, mặt đất y = 104. Hình MINH HOẠ.
import type { ReactNode } from "react";
import type { RoadVehicleId } from "@/content/roadVehicles";

const INK = "#3B3340";
const G = 104; // mặt đất

function Wheel({ x, r, spokes }: { x: number; r: number; spokes?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={G - r} r={r} fill="#24262B" stroke={INK} strokeWidth={1.5} />
      <circle
        cx={x}
        cy={G - r}
        r={r * (spokes ? 0.82 : 0.5)}
        fill={spokes ? "none" : "#C9CED6"}
        stroke={spokes ? "#9AA1AB" : INK}
        strokeWidth={spokes ? 1 : 1.2}
      />
      {spokes &&
        Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={x} y1={G - r} x2={x + r * 0.82 * Math.cos(a)} y2={G - r + r * 0.82 * Math.sin(a)} stroke="#9AA1AB" strokeWidth={0.8} />;
        })}
      <circle cx={x} cy={G - r} r={r * 0.15} fill="#8E949C" stroke={INK} strokeWidth={0.8} />
    </g>
  );
}

function LightBar({ x, y, w, kind }: { x: number; y: number; w: number; kind: "do" | "xanh-do" }) {
  const left = kind === "xanh-do" ? "#1E6FF0" : "#FF2A2A";
  return (
    <g stroke={INK} strokeWidth={1.2}>
      <rect x={x} y={y} width={w / 2} height={6} rx={2.5} fill={left} className="animate-blink motion-reduce:animate-none" />
      <rect
        x={x + w / 2}
        y={y}
        width={w / 2}
        height={6}
        rx={2.5}
        fill="#FF2A2A"
        className="animate-blink motion-reduce:animate-none"
        style={{ animationDelay: "0.4s" }}
      />
    </g>
  );
}

const Body = ({ d, fill }: { d: string; fill: string }) => <path d={d} fill={fill} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />;
const Win = ({ d }: { d: string }) => <path d={d} fill="#A9D8F5" stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />;
const Text = ({ x, y, s, c, children }: { x: number; y: number; s: number; c: string; children: string }) => (
  <text x={x} y={y} fontSize={s} fontWeight={800} fill={c} textAnchor="middle" fontFamily="Arial, sans-serif">
    {children}
  </text>
);

// xe chạy sang phải: đầu xe ở bên phải
function Car({ color, police }: { color: string; police?: boolean }) {
  return (
    <g>
      <Body
        d={`M22 ${G - 14} L24 ${G - 34} Q30 ${G - 38} 50 ${G - 40} L70 ${G - 58} Q78 ${G - 64} 112 ${G - 62} Q122 ${G - 60} 134 ${G - 42} L168 ${G - 36} Q178 ${G - 32} 178 ${G - 20} L178 ${G - 14} Z`}
        fill={color}
      />
      <Win d={`M58 ${G - 41} L74 ${G - 56} Q80 ${G - 59} 96 ${G - 59} L96 ${G - 41} Z`} />
      <Win d={`M101 ${G - 41} L101 ${G - 59} Q116 ${G - 58} 124 ${G - 45} L127 ${G - 41} Z`} />
      <rect x={172} y={G - 32} width={7} height={5} rx={2} fill="#FFF3B0" stroke={INK} />
      <rect x={21} y={G - 32} width={5} height={6} rx={2} fill="#E5383B" stroke={INK} />
      {police && (
        <>
          <rect x={26} y={G - 30} width={150} height={6} fill="#1E4FB3" />
          <Text x={100} y={G - 18} s={9} c="#B42318">
            CÔNG AN
          </Text>
          <LightBar x={78} y={G - 70} w={30} kind="xanh-do" />
        </>
      )}
      <Wheel x={52} r={15} />
      <Wheel x={150} r={15} />
    </g>
  );
}

function Van() {
  return (
    <g>
      <Body
        d={`M14 ${G - 14} L14 ${G - 86} Q14 ${G - 90} 20 ${G - 90} L140 ${G - 90} Q150 ${G - 89} 156 ${G - 70} L166 ${G - 48} Q180 ${G - 44} 182 ${G - 30} L182 ${G - 14} Z`}
        fill="#F6F7F8"
      />
      <Win d={`M143 ${G - 84} L152 ${G - 66} L160 ${G - 50} L140 ${G - 50} L140 ${G - 84} Z`} />
      <rect x={108} y={G - 80} width={26} height={22} rx={3} fill="#A9D8F5" stroke={INK} strokeWidth={1.3} />
      <rect x={16} y={G - 40} width={164} height={8} fill="#D62828" />
      <Text x={62} y={G - 52} s={13} c="#D62828">
        CẤP CỨU
      </Text>
      <path d={`M88 ${G - 76} h8 v-8 h8 v8 h8 v8 h-8 v8 h-8 v-8 h-8 Z`} fill="#D62828" stroke={INK} strokeWidth={0.8} />
      <LightBar x={110} y={G - 97} w={34} kind="do" />
      <Wheel x={44} r={15} />
      <Wheel x={152} r={15} />
    </g>
  );
}

function Bus({ coach, tint }: { coach?: boolean; tint?: string }) {
  const color = tint ?? (coach ? "#F2F2F2" : "#2BA84A");
  return (
    <g>
      <Body d={`M6 ${G - 14} L6 ${G - 84} Q6 ${G - 90} 14 ${G - 90} L180 ${G - 90} Q192 ${G - 88} 194 ${G - 72} L194 ${G - 14} Z`} fill={color} />
      {Array.from({ length: coach ? 7 : 6 }, (_, i) => (
        <rect
          key={i}
          x={14 + i * (coach ? 24 : 28)}
          y={G - 80}
          width={coach ? 20 : 22}
          height={coach ? 18 : 26}
          rx={3}
          fill={coach ? "#2B3A4A" : "#A9D8F5"}
          stroke={INK}
          strokeWidth={1.2}
        />
      ))}
      <Win d={`M182 ${G - 82} L192 ${G - 72} L192 ${G - 46} L182 ${G - 46} Z`} />
      {coach ? (
        <>
          <rect x={6} y={G - 56} width={188} height={6} fill="#1E6FD9" />
          {[30, 70, 110].map((x) => (
            <rect key={x} x={x} y={G - 42} width={30} height={20} rx={2} fill="#E3E6EA" stroke={INK} strokeWidth={1} />
          ))}
        </>
      ) : (
        <>
          <rect x={160} y={G - 52} width={16} height={36} rx={2} fill="#A9D8F5" stroke={INK} strokeWidth={1.2} />
          <rect x={168} y={G - 89} width={22} height={9} rx={2} fill="#1F2A44" />
          <Text x={179} y={G - 82} s={7} c="#FFC20E">
            18
          </Text>
        </>
      )}
      <Wheel x={40} r={14} />
      <Wheel x={158} r={14} />
    </g>
  );
}

function CabTruck({ cab, children, wheels = [36, 64, 160] }: { cab: string; children: ReactNode; wheels?: number[] }) {
  return (
    <g>
      {children}
      <rect x={10} y={G - 24} width={150} height={8} fill="#3A3D42" stroke={INK} strokeWidth={1.2} />
      <Body
        d={`M146 ${G - 14} L146 ${G - 80} Q146 ${G - 86} 154 ${G - 86} L176 ${G - 86} Q186 ${G - 84} 190 ${G - 60} L192 ${G - 30} L192 ${G - 14} Z`}
        fill={cab}
      />
      <Win d={`M166 ${G - 80} L178 ${G - 80} Q184 ${G - 78} 186 ${G - 60} L166 ${G - 60} Z`} />
      <rect x={188} y={G - 30} width={5} height={7} rx={2} fill="#FFF3B0" stroke={INK} />
      {wheels.map((x) => (
        <Wheel key={x} x={x} r={14} />
      ))}
    </g>
  );
}

function Moto({ color, kind }: { color: string; kind: "mo-to" | "gan-may" | "may-dien" | "csgt" }) {
  const scooter = kind === "gan-may" || kind === "may-dien";
  return (
    <g>
      <Wheel x={52} r={scooter ? 17 : 20} />
      <Wheel x={148} r={scooter ? 17 : 20} />
      {scooter ? (
        <Body
          d={`M40 ${G - 30} Q52 ${G - 58} 80 ${G - 56} L112 ${G - 54} L118 ${G - 30} L130 ${G - 28} L140 ${G - 70} L150 ${G - 70} L148 ${G - 30} L120 ${G - 22} L56 ${G - 24} Z`}
          fill={color}
        />
      ) : (
        <Body
          d={`M46 ${G - 40} Q60 ${G - 62} 92 ${G - 60} L120 ${G - 58} L140 ${G - 78} L152 ${G - 76} L136 ${G - 44} L96 ${G - 34} L60 ${G - 34} Z`}
          fill={color}
        />
      )}
      <rect x={scooter ? 66 : 62} y={G - (scooter ? 64 : 68)} width={46} height={9} rx={4} fill="#1F2023" stroke={INK} strokeWidth={1.3} />
      <line x1={140} y1={G - (scooter ? 72 : 78)} x2={130} y2={G - (scooter ? 84 : 88)} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <circle cx={154} cy={G - (scooter ? 66 : 70)} r={4} fill="#FFF3B0" stroke={INK} />
      {kind !== "may-dien" && <rect x={44} y={G - 34} width={46} height={7} rx={3} fill="#C9CED6" stroke={INK} strokeWidth={1.2} />}
      {kind === "may-dien" && <circle cx={52} cy={G - 17} r={8} fill="#555B66" stroke={INK} />}
      {kind === "csgt" && (
        <>
          <Text x={94} y={G - 40} s={8} c="#1E4FB3">
            CSGT
          </Text>
          <LightBar x={46} y={G - 78} w={22} kind="xanh-do" />
        </>
      )}
    </g>
  );
}

function Bike({ electric, cyclo }: { electric?: boolean; cyclo?: boolean }) {
  return (
    <g>
      <Wheel x={cyclo ? 152 : 52} r={cyclo ? 18 : 24} spokes />
      <Wheel x={cyclo ? 42 : 150} r={24} spokes />
      {cyclo ? (
        <g>
          <path d={`M130 ${G - 40} L178 ${G - 40} L176 ${G - 52} L136 ${G - 54} Z`} fill="#B42318" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          <path d={`M132 ${G - 54} L130 ${G - 84} Q150 ${G - 98} 178 ${G - 80}`} fill="none" stroke={INK} strokeWidth={2} />
          <path
            d={`M132 ${G - 40} L92 ${G - 50} L42 ${G - 24} M92 ${G - 50} L80 ${G - 74} M118 ${G - 74} L130 ${G - 72}`}
            fill="none"
            stroke="#2E4A86"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <rect x={70} y={G - 80} width={22} height={6} rx={3} fill="#2A2C31" stroke={INK} />
        </g>
      ) : (
        <g>
          <path
            d={`M52 ${G - 24} L92 ${G - 24} L80 ${G - 62} M92 ${G - 24} Q110 ${G - 50} 136 ${G - 68} L150 ${G - 24} M80 ${G - 62} L52 ${G - 24} M136 ${G - 68} L132 ${G - 80}`}
            fill="none"
            stroke={electric ? "#1E6FD9" : "#7FCFC4"}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x={68} y={G - 70} width={24} height={6} rx={3} fill="#2A2C31" stroke={INK} />
          <path d={`M122 ${G - 82} L140 ${G - 82}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <rect x={138} y={G - 78} width={22} height={16} rx={2} fill="none" stroke="#9AA1AB" strokeWidth={1.5} />
          {electric && <rect x={28} y={G - 62} width={34} height={10} rx={3} fill="#1E3A8A" stroke={INK} strokeWidth={1.2} />}
          <circle cx={92} cy={G - 24} r={6} fill="#C9CED6" stroke={INK} />
        </g>
      )}
    </g>
  );
}

/** `tint`: tô màu thân xe theo bảng màu chung (ô tô, xe máy, xe buýt / xe khách, cabin xe tải); xe ưu tiên giữ màu thật. */
function Drawing({ id, tint }: { id: RoadVehicleId; tint?: string }) {
  switch (id) {
    case "xe-dap":
      return <Bike />;
    case "xe-dap-dien":
      return <Bike electric />;
    case "xich-lo":
      return <Bike cyclo />;
    case "xe-gan-may":
      return <Moto color={tint ?? "#E9C46A"} kind="gan-may" />;
    case "xe-mo-to":
      return <Moto color={tint ?? "#C62828"} kind="mo-to" />;
    case "xe-may-dien":
      return <Moto color="#2A9D8F" kind="may-dien" />;
    case "xe-csgt":
      return <Moto color="#F2F2F2" kind="csgt" />;
    case "xe-con":
      return <Car color={tint ?? "#B8C1CC"} />;
    case "xe-cong-an":
      return <Car color="#F4F5F6" police />;
    case "xe-cuu-thuong":
      return <Van />;
    case "xe-buyt":
      return <Bus tint={tint} />;
    case "xe-khach":
      return <Bus coach tint={tint} />;
    case "xe-tai":
      return (
        <CabTruck cab={tint ?? "#1E6FD9"}>
          <rect x={10} y={G - 84} width={132} height={62} rx={3} fill={tint ? "#FFF4CC" : "#E9EDF1"} stroke={INK} strokeWidth={1.8} />
        </CabTruck>
      );
    case "xe-container":
      return (
        <CabTruck cab="#D62828" wheels={[24, 44, 64, 162]}>
          <rect x={6} y={G - 88} width={136} height={64} rx={2} fill="#E07A1F" stroke={INK} strokeWidth={1.8} />
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1={16 + i * 13} y1={G - 84} x2={16 + i * 13} y2={G - 28} stroke="#B85E12" strokeWidth={2} />
          ))}
        </CabTruck>
      );
    case "xe-bon":
      return (
        <CabTruck cab="#F2F2F2">
          <rect x={10} y={G - 78} width={132} height={54} rx={26} fill="#C9CED6" stroke={INK} strokeWidth={1.8} />
          <rect x={10} y={G - 54} width={132} height={6} fill="#E5383B" />
        </CabTruck>
      );
    case "xe-chua-chay":
      return (
        <CabTruck cab="#C1121F">
          <rect x={10} y={G - 78} width={132} height={56} rx={3} fill="#C1121F" stroke={INK} strokeWidth={1.8} />
          {[16, 50, 84].map((x) => (
            <rect key={x} x={x} y={G - 72} width={30} height={40} rx={2} fill="#B9BEC5" stroke={INK} strokeWidth={1} />
          ))}
          <path d={`M14 ${G - 86} L150 ${G - 92} M14 ${G - 80} L150 ${G - 86}`} stroke="#C9CED6" strokeWidth={2.5} />
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={20 + i * 11} y1={G - 86 - i * 0.5} x2={20 + i * 11} y2={G - 80 - i * 0.5} stroke="#C9CED6" strokeWidth={2} />
          ))}
          <LightBar x={154} y={G - 93} w={24} kind="do" />
        </CabTruck>
      );
    case "xe-quan-su":
      return (
        <CabTruck cab="#4B5D3A">
          <path d={`M10 ${G - 24} L10 ${G - 64} Q76 ${G - 108} 142 ${G - 64} L142 ${G - 24} Z`} fill="#56663F" stroke={INK} strokeWidth={1.8} />
          <LightBar x={154} y={G - 93} w={24} kind="xanh-do" />
        </CabTruck>
      );
  }
}

/**
 * Hình xe nhúng vào một SVG khác (khung 200 × 120, mặt đất y = 104, đầu xe quay sang PHẢI) – vd. sơ đồ nút giao 2D.
 */
export function VehicleDrawing({ id, tint }: { id: RoadVehicleId; tint?: string }) {
  return (
    <g>
      <ellipse cx={100} cy={G + 2} rx={92} ry={6} fill="#000" opacity={0.18} />
      <Drawing id={id} tint={tint} />
    </g>
  );
}

export function VehicleSvg({ id, className = "", label }: { id: RoadVehicleId; className?: string; label: string }) {
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label={label}>
      <ellipse cx={100} cy={G + 2} rx={92} ry={5} fill="#000" opacity={0.08} />
      <Drawing id={id} />
    </svg>
  );
}
