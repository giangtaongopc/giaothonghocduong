// Cảnh 2D (SVG) của chế độ "Con đường đến trường": nhìn từ chỗ người đi đường về phía trước, mặt đường chạy vào xa theo
// phối cảnh một điểm tụ. Toạ độ thế giới tính bằng mét: X sang phải, Y lên trên, z là khoảng cách phía trước.
// Cột biển "?" đứng bên phải đường; biển (canvas QCVN 41) đặt chồng lên bằng HTML để hiện đúng hình biển.
// Hình vẽ minh hoạ – không theo tỉ lệ thật, không phải sơ đồ kỹ thuật.
import { useId, type ReactNode } from "react";
import { SignIcon } from "@/signs/SignIcon";
import type { AnySign } from "@/signs/anySign";
import type { Prop, SceneArt } from "./scene";

const W = 800;
const H = 450;
const HY = 200; // đường chân trời
const F = 430; // tiêu cự (px trên mét ở z = 1)
const CAM = 2.4; // tầm nhìn hơi cao (như đứng trên bậc) để thấy rõ mặt đường phía trước
const Z0 = 4;
const ZF = 120;

type Pt = { x: number; y: number; s: number };

interface Geo {
  half: (z: number) => number;
  center: (z: number) => number;
  elev: (z: number) => number;
}

function geometry(art: SceneArt): Geo {
  const wide = art.backdrop === "pho" ? 4.2 : art.backdrop === "ngo" ? 2.2 : 3;
  const ramp = (z: number, a: number, b: number) => Math.min(1, Math.max(0, (z - a) / (b - a)));
  switch (art.road) {
    case "cua-trai":
      return { half: () => 3, center: (z) => (z > 9 ? -0.035 * (z - 9) ** 2 : 0), elev: () => 0 };
    case "doc-len":
      return { half: () => wide, center: () => 0, elev: (z) => (z > 7 ? 0.14 * (z - 7) : 0) };
    case "doc-xuong":
      return { half: () => 3, center: (z) => (z > 30 ? -0.01 * (z - 30) ** 2 : 0), elev: (z) => (z > 7 ? -0.16 * (z - 7) : 0) };
    case "cau":
      return { half: (z) => (z > 11 && z < 26 ? 1.9 : 3), center: () => 0, elev: () => 0 };
    case "mat-song":
      // mặt sông rộng 12 m, cột biển trên bờ phải
      return { half: () => 6, center: () => 0, elev: () => 0 };
    case "ngam":
      // đường trũng xuống chỗ suối (z 10…16)
      return { half: () => 3, center: () => 0, elev: (z) => -0.7 * Math.sin(Math.PI * ramp(z, 10, 16)) };
    default:
      return { half: () => wide, center: () => 0, elev: () => 0 };
  }
}

function project(X: number, z: number, Y: number): Pt {
  return { x: W / 2 + (F * X) / z, y: HY + (F * (CAM - Y)) / z, s: F / z };
}

const ZS: number[] = (() => {
  const out: number[] = [];
  for (let z = Z0; z < ZF; z *= 1.06) out.push(z);
  out.push(ZF);
  return out;
})();

const pts = (a: Pt[]) => a.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

const INK = "#3B3340"; // màu nét mực

// ── Bảng màu ────────────────────────────────────────────────────────────────────────────────────────────────────
const C = {
  sky: "#BFE6FF",
  skyTop: "#8FD0FA",
  grass: "#9DD36B",
  grassDark: "#7FBF55",
  field: "#C4E58C",
  pave: "#E9E1CF",
  curb: "#C9BFA8",
  road: "#5E6472",
  roadFar: "#7A8090",
  line: "#FFFFFF",
  yellowLine: "#FFC20E",
  water: "#62B6E8",
  waterDark: "#3E95CC",
  mud: "#A47A4E",
  ink: "#1F2A44",
  skin: "#F2C29B",
  hair: "#2B2B2B",
  shirt: "#FFFFFF",
  pants: "#2E4A86",
  bag: "#FFC20E",
  red: "#E5383B",
};

// ── Hình vẽ (toạ độ mét, gốc tại chân, trục y hướng xuống như SVG) ───────────────────────────────────────────────
function at(p: Pt, key: string, body: ReactNode, flip = false) {
  return (
    <g key={key} className="rs-ink" transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(flip ? -p.s : p.s).toFixed(3)} ${p.s.toFixed(3)})`}>
      {body}
    </g>
  );
}

// Phong cách hoạt hình vẽ tay: hình tròn trịa, viền mực (lớp .rs-ink), nét hơi run nhờ bộ lọc SVG của cảnh.
const House = ({ w = 6, h = 3.4, wall = "#FFF3D6", roof = "#E0703A" }: { w?: number; h?: number; wall?: string; roof?: string }) => (
  <>
    <path d={`M${-w / 2},0 L${-w / 2 + 0.1},${-h} L${w / 2 - 0.1},${-h} L${w / 2},0 Z`} fill={wall} />
    <rect x={w / 4} y={-h - 2.1} width={0.7} height={1.4} rx={0.15} fill="#B5654A" />
    <path
      d={`M${-w / 2 - 0.6},${-h + 0.15} Q${-w / 4},${-h - 2.4} 0,${-h - 2.3} Q${w / 4},${-h - 2.4} ${w / 2 + 0.6},${-h + 0.15} Q0,${-h - 0.3} ${-w / 2 - 0.6},${-h + 0.15} Z`}
      fill={roof}
    />
    <path d="M-0.55,0 L-0.55,-1.5 Q0,-2.15 0.55,-1.5 L0.55,0 Z" fill="#9C6644" />
    <circle cx={0.3} cy={-0.8} r={0.07} fill="#FFD27A" />
    <rect x={-w / 2 + 0.6} y={-h + 0.8} width={1.1} height={1} rx={0.35} fill="#9BD3F2" />
    <rect x={w / 2 - 1.7} y={-h + 0.8} width={1.1} height={1} rx={0.35} fill="#9BD3F2" />
    <path d={`M${-w / 2 + 0.5},${-h + 1.9} q0.65,0.25 1.3,0 M${w / 2 - 1.8},${-h + 1.9} q0.65,0.25 1.3,0`} fill="none" stroke="#7FB069" strokeWidth={0.18} />
  </>
);

const Tower = ({ w = 8, h = 16, color = "#F6D7A7" }: { w?: number; h?: number; color?: string }) => (
  <>
    <path
      d={`M${-w / 2},0 L${-w / 2},${-h + 1.2} Q${-w / 2},${-h} ${-w / 2 + 1.2},${-h} L${w / 2 - 1.2},${-h} Q${w / 2},${-h} ${w / 2},${-h + 1.2} L${w / 2},0 Z`}
      fill={color}
    />
    {Array.from({ length: Math.floor((h - 3) / 2.4) }, (_, r) =>
      Array.from({ length: Math.floor(w / 2.2) }, (_, c) => (
        <rect key={`${r}-${c}`} x={-w / 2 + 0.8 + c * 2.2} y={-h + 1.3 + r * 2.4} width={1.2} height={1.3} rx={0.45} fill="#A9D8F5" />
      )),
    )}
    <path d={`M${-w / 2 - 0.3},-2.4 Q0,-1.7 ${w / 2 + 0.3},-2.4 L${w / 2 + 0.3},-2.9 L${-w / 2 - 0.3},-2.9 Z`} fill="#FF8A65" />
  </>
);

const Tree = ({ h = 5, color = "#5DAA4B" }: { h?: number; color?: string }) => {
  const r = h * 0.3;
  const cy = -h * 0.62;
  return (
    <>
      <path d={`M-0.28,0 Q-0.12,${-h * 0.25} -0.18,${-h * 0.5} L0.18,${-h * 0.5} Q0.12,${-h * 0.25} 0.28,0 Z`} fill="#946043" />
      <path
        d={`M${-r * 1.1},${cy + r * 0.55} a${r * 0.55},${r * 0.55} 0 0 1 ${r * 0.1},${-r * 1.0} a${r * 0.7},${r * 0.7} 0 0 1 ${r * 1.0},${-r * 0.55} a${r * 0.65},${r * 0.65} 0 0 1 ${r * 1.0},${r * 0.45} a${r * 0.55},${r * 0.55} 0 0 1 ${r * 0.05},${r * 1.05} q${-r},${r * 0.45} ${-r * 2.15},${r * 0.05} Z`}
        fill={color}
      />
      <circle cx={-r * 0.35} cy={cy - r * 0.35} r={r * 0.22} fill="#FFFFFF33" />
    </>
  );
};

/** Khuôn mặt hoạt hình: mắt chấm, má hồng, miệng cười. */
const Face = ({ cy, r }: { cy: number; r: number }) => (
  <>
    <circle cx={-r * 0.35} cy={cy} r={r * 0.11} fill="#2B2B2B" className="rs-noink" />
    <circle cx={r * 0.35} cy={cy} r={r * 0.11} fill="#2B2B2B" className="rs-noink" />
    <circle cx={-r * 0.55} cy={cy + r * 0.32} r={r * 0.13} fill="#FF9AA2" opacity={0.8} className="rs-noink" />
    <circle cx={r * 0.55} cy={cy + r * 0.32} r={r * 0.13} fill="#FF9AA2" opacity={0.8} className="rs-noink" />
    <path
      d={`M${-r * 0.22},${cy + r * 0.3} q${r * 0.22},${r * 0.22} ${r * 0.44},0`}
      fill="none"
      stroke="#2B2B2B"
      strokeWidth={r * 0.09}
      strokeLinecap="round"
      className="rs-noink"
    />
  </>
);

const Child = ({ shirt = C.shirt, bag = C.bag, hair = C.hair }: { shirt?: string; bag?: string; hair?: string }) => (
  <>
    <path d="M-0.17,0 L-0.15,-0.5 L-0.02,-0.5 L-0.03,0 Z M0.03,0 L0.02,-0.5 L0.15,-0.5 L0.17,0 Z" fill={C.pants} />
    <ellipse cx={-0.1} cy={0} rx={0.11} ry={0.05} fill="#3B3340" />
    <ellipse cx={0.1} cy={0} rx={0.11} ry={0.05} fill="#3B3340" />
    <path d="M-0.36,-0.55 Q-0.4,-1.0 -0.3,-1.02 L0.3,-1.02 Q0.4,-1.0 0.36,-0.55 Z" fill={bag} />
    <path d="M-0.24,-0.5 Q-0.27,-0.95 -0.15,-1.0 L0.15,-1.0 Q0.27,-0.95 0.24,-0.5 Z" fill={shirt} />
    <path d="M-0.06,-0.98 L0,-0.85 L0.06,-0.98 Z" fill="#E5383B" />
    <circle cx={0} cy={-1.3} r={0.27} fill={C.skin} />
    <path d="M-0.28,-1.3 Q-0.3,-1.62 0,-1.6 Q0.3,-1.62 0.28,-1.3 Q0.12,-1.45 -0.05,-1.4 Q-0.18,-1.44 -0.28,-1.3 Z" fill={hair} />
    <Face cy={-1.27} r={0.27} />
  </>
);

const Adult = ({ shirt = "#3FA7D6", pants = "#3B3B4F", vest }: { shirt?: string; pants?: string; vest?: boolean }) => (
  <>
    <path d="M-0.2,0 L-0.18,-0.8 L-0.03,-0.8 L-0.04,0 Z M0.04,0 L0.03,-0.8 L0.18,-0.8 L0.2,0 Z" fill={pants} />
    <path d="M-0.3,-0.75 Q-0.34,-1.42 -0.18,-1.45 L0.18,-1.45 Q0.34,-1.42 0.3,-0.75 Z" fill={vest ? "#FF8A1F" : shirt} />
    {vest && <path d="M-0.31,-1.08 L0.31,-1.08" stroke="#F4F4F4" strokeWidth={0.08} className="rs-noink" />}
    <circle cx={0} cy={-1.68} r={0.24} fill={C.skin} />
    {vest ? (
      <path d="M-0.3,-1.72 Q-0.28,-2.05 0,-2.05 Q0.28,-2.05 0.3,-1.72 Z" fill="#FFC20E" />
    ) : (
      <path d="M-0.25,-1.7 Q-0.26,-1.96 0,-1.94 Q0.26,-1.96 0.25,-1.7 Q0.05,-1.82 -0.25,-1.7 Z" fill={C.hair} />
    )}
    <Face cy={-1.66} r={0.24} />
  </>
);

const Cyclist = () => (
  <>
    <circle cx={-0.55} cy={-0.35} r={0.33} fill="none" stroke={C.ink} strokeWidth={0.07} />
    <circle cx={0.55} cy={-0.35} r={0.33} fill="none" stroke={C.ink} strokeWidth={0.07} />
    <polyline points="-0.55,-0.35 -0.05,-0.35 0.35,-0.8 -0.25,-0.8 -0.55,-0.35 M0.55,-0.35 0.4,-1" fill="none" stroke="#2BA84A" strokeWidth={0.07} />
    <polyline points="-0.05,-0.35 0.35,-0.8 0.4,-1" fill="none" stroke="#2BA84A" strokeWidth={0.07} />
    <rect x={-0.35} y={-1.45} width={0.42} height={0.55} rx={0.1} fill={C.shirt} transform="rotate(12 -0.15 -1.2)" />
    <rect x={-0.48} y={-1.4} width={0.24} height={0.36} rx={0.06} fill={C.bag} />
    <circle cx={0.02} cy={-1.6} r={0.15} fill={C.skin} />
    <path d="M-0.16,-1.62 a0.18,0.16 0 0 1 0.36,0 z" fill="#2B6CB0" />
    <polyline points="-0.1,-0.95 0.05,-0.55 -0.05,-0.35" fill="none" stroke={C.pants} strokeWidth={0.1} />
  </>
);

const Cow = ({ color = "#8B5A3C" }: { color?: string }) => (
  <>
    {[-0.75, -0.5, 0.45, 0.7].map((x) => (
      <rect key={x} x={x} y={-0.75} width={0.14} height={0.75} fill={color} />
    ))}
    <ellipse cx={0} cy={-1} rx={1} ry={0.38} fill={color} />
    <ellipse cx={-0.2} cy={-1.05} rx={0.3} ry={0.18} fill="#FFFFFF55" />
    <ellipse cx={1.1} cy={-1.2} rx={0.3} ry={0.22} fill={color} />
    <path d="M1.0,-1.38 q-0.1,-0.2 0.05,-0.25 M1.2,-1.38 q0.1,-0.2 -0.05,-0.25" stroke="#F4E3C3" strokeWidth={0.06} fill="none" />
    <path d="M-1,-1.05 q-0.25,0.2 -0.2,0.5" stroke={color} strokeWidth={0.06} fill="none" />
  </>
);

const CarRear = ({ color = "#E5383B" }: { color?: string }) => (
  <>
    <rect x={-0.9} y={-1.0} width={1.8} height={0.7} rx={0.15} fill={color} />
    <path d="M-0.7,-1 L-0.55,-1.45 L0.55,-1.45 L0.7,-1 Z" fill={color} />
    <path d="M-0.6,-1.02 L-0.48,-1.36 L0.48,-1.36 L0.6,-1.02 Z" fill="#A9D8F5" />
    <rect x={-0.85} y={-0.85} width={0.3} height={0.14} fill="#FF5555" />
    <rect x={0.55} y={-0.85} width={0.3} height={0.14} fill="#FF5555" />
    <rect x={-0.8} y={-0.3} width={0.35} height={0.3} fill="#222" />
    <rect x={0.45} y={-0.3} width={0.35} height={0.3} fill="#222" />
  </>
);

const TruckRear = () => (
  <>
    <rect x={-1.25} y={-3.3} width={2.5} height={2.8} rx={0.1} fill="#F2F2F2" stroke="#9AA1AB" strokeWidth={0.06} />
    <line x1={0} y1={-3.2} x2={0} y2={-0.6} stroke="#9AA1AB" strokeWidth={0.05} />
    <rect x={-1.2} y={-0.6} width={2.4} height={0.25} fill="#555" />
    <rect x={-1.15} y={-0.75} width={0.35} height={0.15} fill="#FF5555" />
    <rect x={0.8} y={-0.75} width={0.35} height={0.15} fill="#FF5555" />
    <rect x={-1.1} y={-0.35} width={0.5} height={0.35} fill="#222" />
    <rect x={0.6} y={-0.35} width={0.5} height={0.35} fill="#222" />
  </>
);

const Bus = () => (
  <>
    <rect x={-1.25} y={-3.1} width={2.5} height={2.75} rx={0.25} fill="#2BA84A" />
    <rect x={-1.05} y={-2.85} width={2.1} height={1.0} rx={0.1} fill="#A9D8F5" />
    <rect x={-0.5} y={-3.05} width={1} height={0.25} fill="#1F2A44" />
    <text x={0} y={-2.86} fontSize={0.22} textAnchor="middle" fill="#FFC20E" fontWeight={700}>
      18
    </text>
    <rect x={-1.15} y={-0.85} width={0.35} height={0.18} fill="#FF5555" />
    <rect x={0.8} y={-0.85} width={0.35} height={0.18} fill="#FF5555" />
    <rect x={-1.05} y={-0.4} width={0.5} height={0.4} fill="#222" />
    <rect x={0.55} y={-0.4} width={0.5} height={0.4} fill="#222" />
  </>
);

const Cone = () => <path d="M-0.18,0 L-0.06,-0.7 L0.06,-0.7 L0.18,0 Z M-0.11,-0.3 h0.22 v0.1 h-0.22 Z" fill="#FF7A1A" stroke="#fff" strokeWidth={0.03} />;

const Barrier = ({ w = 3 }: { w?: number }) => (
  <>
    <rect x={-w / 2} y={-1.0} width={w} height={0.35} fill="#FFFFFF" stroke="#E5383B" strokeWidth={0.04} />
    {Array.from({ length: Math.ceil(w / 0.5) }, (_, i) => (
      <polygon
        key={i}
        points={`${-w / 2 + i * 0.5},-0.65 ${-w / 2 + i * 0.5 + 0.25},-0.65 ${-w / 2 + i * 0.5 + 0.5},-1 ${-w / 2 + i * 0.5 + 0.25},-1`}
        fill="#E5383B"
      />
    ))}
    <rect x={-w / 2 + 0.1} y={-1} width={0.12} height={1} fill="#777" />
    <rect x={w / 2 - 0.22} y={-1} width={0.12} height={1} fill="#777" />
  </>
);

const Digger = () => (
  <>
    <rect x={-1.6} y={-0.6} width={3.2} height={0.6} rx={0.3} fill="#444" />
    <rect x={-1.3} y={-1.9} width={2.2} height={1.3} rx={0.15} fill="#FFC20E" />
    <rect x={-1.1} y={-2.9} width={1.2} height={1.1} rx={0.1} fill="#FFC20E" />
    <rect x={-0.95} y={-2.75} width={0.9} height={0.6} fill="#A9D8F5" />
    <path d="M0.9,-1.6 L2.6,-3.2 L3.4,-1.6" fill="none" stroke="#E0A800" strokeWidth={0.28} strokeLinejoin="round" />
    <path d="M3.2,-1.7 l0.5,0 l-0.2,0.6 l-0.6,0 z" fill="#555" />
  </>
);

const Pile = () => <path d="M-1.4,0 Q-0.6,-1.4 0,-1.3 Q0.7,-1.3 1.4,0 Z" fill={C.mud} />;

const Shelter = () => (
  <>
    <rect x={-1.8} y={-2.6} width={3.6} height={0.2} fill="#1E6FD9" />
    <rect x={-1.7} y={-2.4} width={0.1} height={2.4} fill="#777" />
    <rect x={1.6} y={-2.4} width={0.1} height={2.4} fill="#777" />
    <rect x={-1.6} y={-2.3} width={3.2} height={1.6} fill="#A9D8F533" stroke="#A9D8F5" strokeWidth={0.05} />
    <rect x={-1.2} y={-0.55} width={2.4} height={0.12} fill="#8A5A3C" />
  </>
);

const LightPole = ({ lit = "red" as "red" | "green" }) => (
  <>
    <rect x={-0.07} y={-4.2} width={0.14} height={4.2} fill="#555" />
    <rect x={-0.28} y={-5.4} width={0.56} height={1.3} rx={0.12} fill="#1F2A44" />
    <circle cx={0} cy={-5.15} r={0.15} fill={lit === "red" ? "#FF3B30" : "#5A2222"} />
    <circle cx={0} cy={-4.77} r={0.15} fill="#5A4A12" />
    <circle cx={0} cy={-4.39} r={0.15} fill={lit === "green" ? "#34C759" : "#1F4A2A"} />
  </>
);

const School = () => (
  <>
    <rect x={-10} y={-7} width={20} height={7} fill="#FFE9A8" stroke="#E0A800" strokeWidth={0.1} />
    <polygon points="-10.6,-7 10.6,-7 9,-8.6 -9,-8.6" fill="#E0703A" />
    {Array.from({ length: 2 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => <rect key={`${r}${c}`} x={-9 + c * 2.3} y={-6.2 + r * 3} width={1.3} height={1.6} fill="#A9D8F5" />),
    )}
    <rect x={-3} y={-9.6} width={6} height={1.1} fill="#1E6FD9" />
    <text lang="vi" x={0} y={-8.8} fontSize={0.7} textAnchor="middle" fill="#fff" fontWeight={700}>
      TRƯỜNG HỌC
    </text>
    <rect x={11} y={-9} width={0.12} height={9} fill="#999" />
    <rect x={11.12} y={-9} width={1.6} height={1.1} fill={C.red} />
    <polygon points="11.92,-8.75 12.04,-8.5 12.3,-8.5 12.1,-8.35 12.18,-8.1 11.92,-8.25 11.66,-8.1 11.74,-8.35 11.54,-8.5 11.8,-8.5" fill="#FFD200" />
  </>
);

const Ferry = () => (
  <>
    <path d="M-7,-0.3 L7,-0.3 L6,0.8 L-6,0.8 Z" fill="#E5383B" />
    <rect x={-6.5} y={-0.9} width={13} height={0.6} fill="#F4F4F4" />
    <rect x={-1.5} y={-3.2} width={3} height={2.3} fill="#FFFFFF" stroke="#1E6FD9" strokeWidth={0.1} />
    <rect x={-1.2} y={-2.9} width={2.4} height={0.8} fill="#A9D8F5" />
    <g transform="translate(-4 -0.9) scale(0.9)">
      <CarRear color="#1E6FD9" />
    </g>
    <g transform="translate(4 -0.9) scale(0.9)">
      <CarRear color="#FFC20E" />
    </g>
  </>
);

const Rock = ({ r = 0.5 }: { r?: number }) => (
  <polygon points={`${-r},0 ${-r * 0.7},${-r * 0.9} ${r * 0.2},${-r * 1.1} ${r},${-r * 0.4} ${r * 0.8},0`} fill="#8C7B6B" stroke="#6B5B4B" strokeWidth={0.04} />
);

// ── Cảnh ────────────────────────────────────────────────────────────────────────────────────────────────────────
interface Sprite {
  z: number;
  node: ReactNode;
}

export function RouteScene({ art, sign, label }: { art: SceneArt; sign?: AnySign | null; label: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = geometry(art);
  const props = new Set<Prop>(art.props ?? []);
  const R = (dx: number, z: number, Y = 0) => project(g.center(z) + dx, z, Y + g.elev(z));
  const edge = (side: -1 | 1, z: number, extra = 0, Y = 0) => R(side * (g.half(z) + extra), z, Y);
  const sprites: Sprite[] = [];
  const add = (z: number, node: ReactNode) => sprites.push({ z, node });
  const nui = art.backdrop === "nui";
  const city = art.backdrop === "pho" || art.backdrop === "ngo";
  const sidewalk = art.backdrop === "pho";
  const rand = mulberry(art.backdrop.length * 97 + art.road.length * 13 + (art.props?.length ?? 0) * 7);

  // Mặt đất: dải theo từng khoảng z (đi theo độ cao mặt đường) – vẽ từ xa tới gần.
  const ground: ReactNode[] = [];
  for (let i = ZS.length - 1; i > 0; i--) {
    const z1 = ZS[i - 1];
    const z2 = ZS[i];
    const waterHere = (art.road === "cau" && z2 > 11 && z1 < 26) || (art.backdrop === "song" && z1 > 21);
    let color = city ? C.pave : C.grass;
    if ((art.backdrop === "lang" || art.backdrop === "vao-pho" || art.backdrop === "ra-pho") && Math.floor(Math.log(z1) * 5) % 2 === 0) color = C.field;
    if (art.backdrop === "vao-pho" && z1 > 18) color = C.pave;
    if (art.backdrop === "ra-pho" && z1 < 15) color = C.pave;
    if (waterHere) color = C.water;
    const xR = nui ? g.center(z1) + g.half(z1) + 1.6 : 400;
    const a = project(-400, z1, g.elev(z1));
    const b = project(xR, z1, g.elev(z1));
    const c = project(xR, z2, g.elev(z2));
    const d = project(-400, z2, g.elev(z2));
    ground.push(<polygon key={`g${i}`} points={pts([a, b, c, d])} fill={color} />);
  }

  // Mặt đường
  const zEnd = art.backdrop === "song" ? 22 : ZF; // đường dẫn xuống bến dừng ở mép nước
  const left = ZS.filter((z) => z <= zEnd).map((z) => edge(-1, z));
  const right = ZS.filter((z) => z <= zEnd).map((z) => edge(1, z));
  const river = art.road === "mat-song";
  const roadPoly = (
    <polygon points={pts([...left, ...right.slice().reverse()])} fill={river ? C.water : C.road} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
  );
  const roadBits: ReactNode[] = [];
  // vỉa hè (phố)
  if (sidewalk) {
    for (const side of [-1, 1] as const) {
      const inner = ZS.map((z) => edge(side, z));
      const outer = ZS.map((z) => edge(side, z, 0.25, 0.15));
      roadBits.push(<polygon key={`curb${side}`} points={pts([...inner, ...outer.slice().reverse()])} fill={C.curb} />);
    }
  }
  // vạch tim đường (nét đứt), vạch mép
  for (let z = 4.2; z < Math.min(70, zEnd - 1.5); z += 3.2) {
    if (river) break;
    if (art.road === "cau" && z > 11 && z < 26) continue;
    const a1 = R(-0.08, z);
    const a2 = R(0.08, z);
    const b2 = R(0.08, z + 1.5);
    const b1 = R(-0.08, z + 1.5);
    roadBits.push(<polygon key={`d${z}`} points={pts([a1, a2, b2, b1])} fill={art.backdrop === "pho" ? C.line : C.yellowLine} opacity={0.95} />);
  }
  for (const side of [-1, 1] as const) {
    if (river) break;
    const a = ZS.filter((z) => z < Math.min(80, zEnd)).map((z) => edge(side, z, -0.25));
    const b = ZS.filter((z) => z < Math.min(80, zEnd)).map((z) => edge(side, z, -0.15));
    roadBits.push(<polygon key={`e${side}`} points={pts([...a, ...b.slice().reverse()])} fill={C.line} opacity={0.85} />);
  }

  // mặt sông: gợn sóng trắng ngắn, thưa dần về phía xa
  if (river) {
    const rr = mulberry(41);
    for (let k = 0; k < 46; k++) {
      const z = 5 + rr() * 40;
      const X = (rr() * 2 - 1) * (g.half(z) - 0.8);
      const p = R(X, z);
      const w = 0.9 * p.s;
      roadBits.push(
        <path
          key={`rip${k}`}
          d={`M${p.x - w},${p.y} q${w / 2},${-w / 4} ${w},0 t${w},0`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={Math.max(1, 0.06 * p.s)}
          opacity={0.75}
          className="rs-noink"
        />,
      );
    }
  }

  // ── Nền ──
  const back: ReactNode[] = [];
  if (nui || art.road === "doc-xuong") {
    back.push(
      <path
        key="m1"
        d={`M0,${HY + 70} L0,${HY - 60} L120,${HY - 120} L230,${HY - 50} L330,${HY - 140} L470,${HY - 40} L600,${HY - 130} L800,${HY - 70} L800,${HY + 70} Z`}
        fill="#9CC3A0"
        stroke={INK}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />,
      <path
        key="m2"
        d={`M0,${HY + 70} L0,${HY - 10} L160,${HY - 70} L300,${HY - 10} L440,${HY - 80} L620,${HY - 20} L800,${HY - 60} L800,${HY + 70} Z`}
        fill="#7FB287"
        stroke={INK}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />,
    );
  } else if (city || art.backdrop === "vao-pho" || art.backdrop === "ra-pho") {
    for (let i = 0; i < 18; i++) {
      const x = i * 47 - 10;
      const h = 30 + rand() * 60;
      back.push(
        <path
          key={`sk${i}`}
          d={`M${x},${HY + 2} L${x},${HY - h + 8} Q${x},${HY - h} ${x + 8},${HY - h} L${x + 32},${HY - h} Q${x + 40},${HY - h} ${x + 40},${HY - h + 8} L${x + 40},${HY + 2} Z`}
          fill={i % 2 ? "#D7E8F5" : "#C3DBEE"}
          stroke="#9FB6CC"
          strokeWidth={1.2}
        />,
      );
    }
  } else {
    back.push(
      <path
        key="h1"
        d={`M0,${HY + 2} Q120,${HY - 40} 260,${HY - 10} T540,${HY - 18} T800,${HY - 8} L800,${HY + 2} Z`}
        fill="#A8D58A"
        stroke={INK}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />,
    );
    for (let i = 0; i < 26; i++) back.push(<circle key={`tl${i}`} cx={i * 32 + rand() * 10} cy={HY - 6 - rand() * 8} r={8 + rand() * 6} fill="#6FB257" />);
  }
  if (art.backdrop === "song") back.push(<rect key="farbank" x={0} y={HY - 2} width={W} height={4} fill="#6FB257" />);

  // ── Hai bên đường ──
  const sideX = (side: -1 | 1, z: number, off: number) => side * (g.half(z) + off);
  // khoảng đường cắt ngang (ngã tư, vòng xuyến): không đặt nhà, cây vào đây
  const cross: [number, number] | null = props.has("vong-xuyen") ? [15.5, 33.5] : props.has("nga-tu") ? [12.5, 21.5] : null;
  const inCross = (z: number) => cross !== null && z > cross[0] && z < cross[1];
  if (art.backdrop === "pho" || art.backdrop === "ngo") {
    const ngo = art.backdrop === "ngo";
    for (let z = 4; z < 70; z += ngo ? 5 : 9) {
      for (const side of [-1, 1] as const) {
        if (inCross(z)) continue;
        if (props.has("truong-hoc") && side === 1 && z > 12 && z < 40) continue;
        if (props.has("ben-xe-buyt") && side === 1 && z > 7 && z < 16) continue;
        const p = R(sideX(side, z, ngo ? 3.2 : 7), z);
        const colors = ["#F6D7A7", "#FFE3E3", "#DDEEFF", "#E6F5D8", "#FFF0C2"];
        add(
          z,
          at(
            p,
            `b${side}${z}`,
            ngo ? <House w={5} wall={colors[Math.floor(rand() * 5)]} /> : <Tower h={10 + rand() * 12} color={colors[Math.floor(rand() * 5)]} />,
          ),
        );
      }
    }
    if (art.backdrop === "pho")
      for (let z = 9; z < 60; z += 9)
        for (const side of [-1, 1] as const) {
          // cây vỉa hè: tránh đường cắt ngang và không che cột biển bên phải
          if (inCross(z) || (side === 1 && z < 13)) continue;
          add(z - 0.1, at(R(sideX(side, z, 2.0), z), `t${side}${z}`, <Tree h={3.6} color="#4E9F45" />));
        }
  } else if (art.backdrop === "vao-pho" || art.backdrop === "ra-pho") {
    const town = (z: number) => (art.backdrop === "vao-pho" ? z > 18 : z < 15);
    for (let z = 7; z < 80; z += 4.5)
      for (const side of [-1, 1] as const) {
        const p = R(sideX(side, z, 3.5), z);
        add(
          z,
          at(
            p,
            `v${side}${z}`,
            town(z) ? <House w={5.5} wall={["#FFF3D6", "#FFE3E3", "#DDEEFF"][Math.floor(rand() * 3)]} /> : z % 3 < 1.5 ? <Tree h={4} /> : null,
          ),
        );
      }
  } else if (art.backdrop === "lang" || art.backdrop === "song") {
    for (let z = 8; z < 90; z += 6) {
      for (const side of [-1, 1] as const) {
        if (art.backdrop === "song" && z > 20) continue;
        if (rand() < 0.45) add(z, at(R(sideX(side, z, 2 + rand() * 6), z), `tr${side}${z}`, <Tree h={4 + rand() * 3} />));
        else if (rand() < 0.3 && z > 14) add(z, at(R(sideX(side, z, 7 + rand() * 6), z), `ho${side}${z}`, <House w={5} wall="#FFF3D6" roof="#C8553D" />));
      }
    }
  } else if (nui) {
    // vách núi bên trái, hộ lan bên phải
    const base = ZS.filter((z) => z < 90).map((z) => edge(-1, z, 0.6));
    const top = ZS.filter((z) => z < 90).map((z) => edge(-1, z, 3, 14));
    roadBits.push(<polygon key="cliff" points={pts([...base, ...top.slice().reverse()])} fill="#A08A72" />);
    roadBits.push(
      <polygon
        key="cliffshade"
        points={pts([
          ...base,
          ...ZS.filter((z) => z < 90)
            .map((z) => edge(-1, z, 1.2, 3))
            .reverse(),
        ])}
        fill="#8C765E"
      />,
    );
    for (let z = 2.2; z < 60; z += 2.5) {
      const p = edge(1, z, 0.8);
      const q = edge(1, z, 0.8, 0.8);
      roadBits.push(<line key={`gr${z}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#C9CED6" strokeWidth={Math.max(1, 0.12 * p.s)} />);
    }
    const rail = ZS.filter((z) => z > 2 && z < 60).map((z) => edge(1, z, 0.8, 0.75));
    roadBits.push(<polyline key="rail" points={pts(rail)} fill="none" stroke="#E6E9EE" strokeWidth={4} />);
    for (let z = 8; z < 70; z += 7) add(z, at(edge(-1, z, 2.2, 13.5), `pine${z}`, <Tree h={4} color="#3F8F4A" />));
  }

  // ── Vật thể theo tình huống ──
  if (props.has("bo")) {
    add(13, at(R(-1.2, 13), "cow1", <Cow />));
    add(14.5, at(R(1.4, 14.5), "cow2", <Cow color="#5B3A29" />, true));
    add(16, at(R(3.8, 16), "cow3", <Cow color="#C9A27E" />));
    add(13.5, at(R(-4.2, 13.5), "farmer", <Adult shirt="#8FB4D9" />));
  }
  if (props.has("o-ga")) {
    for (let i = 0; i < 9; i++) {
      const z = 8 + i * 2.2;
      const dx = (rand() - 0.5) * 4;
      const p = R(dx, z);
      roadBits.push(<ellipse key={`og${i}`} cx={p.x} cy={p.y} rx={0.6 * p.s} ry={0.12 * p.s} fill="#454A55" />);
    }
  }
  if (props.has("duong-sat-rao") || props.has("duong-sat-tran")) {
    for (const zr of [13.6, 14.4]) {
      const a = project(-400, zr, g.elev(zr) + 0.02);
      const b = project(400, zr, g.elev(zr) + 0.02);
      roadBits.push(<line key={`r${zr}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#9AA1AB" strokeWidth={2.4} />);
    }
    for (let x = -30; x <= 30; x += 1.2) {
      const a = project(x, 13.3, 0.01);
      const b = project(x, 14.7, 0.01);
      roadBits.push(<line key={`sl${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8A6A4A" strokeWidth={3} />);
    }
    if (props.has("duong-sat-rao")) {
      for (const side of [-1, 1] as const) {
        const post = R(side * (g.half(12) + 0.6), 12);
        add(12, at(post, `bar${side}`, <Barrier w={0.01} />));
        const p1 = R(side * (g.half(12) + 0.6), 12, 1.0);
        const p2 = R(side * 0.2, 12, 1.0);
        roadBits.push(
          <line
            key={`arm${side}`}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#E5383B"
            strokeWidth={0.18 * p1.s}
            strokeDasharray={`${0.5 * p1.s} ${0.5 * p1.s}`}
          />,
        );
        roadBits.push(
          <line
            key={`armw${side}`}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="#FFFFFF"
            strokeWidth={0.18 * p1.s}
            strokeDasharray={`${0.5 * p1.s} ${0.5 * p1.s}`}
            strokeDashoffset={0.5 * p1.s}
          />,
        );
      }
      const lamp = R(g.half(11.5) + 1.6, 11.5);
      add(
        11.5,
        at(
          lamp,
          "lamp",
          <>
            <rect x={-0.06} y={-3} width={0.12} height={3} fill="#555" />
            <rect x={-0.5} y={-3} width={1} height={0.45} rx={0.2} fill="#1F2A44" />
            <circle cx={-0.25} cy={-2.78} r={0.15} fill="#FF3B30" className="animate-blink" />
            <circle cx={0.25} cy={-2.78} r={0.15} fill="#FF3B30" />
          </>,
        ),
      );
    }
    // đoàn tàu ở xa bên trái
    add(
      14,
      at(
        project(-26, 14, 0),
        "train",
        <>
          <rect x={-12} y={-3.6} width={11} height={3.2} rx={0.4} fill="#1E6FD9" />
          <rect x={-0.8} y={-3.6} width={4} height={3.2} rx={0.8} fill="#FFC20E" />
          {Array.from({ length: 5 }, (_, i) => (
            <rect key={i} x={-11.3 + i * 2.1} y={-3.1} width={1.5} height={1} fill="#A9D8F5" />
          ))}
        </>,
      ),
    );
  }
  if (props.has("vach-qua-duong")) {
    for (let i = -6; i <= 6; i++) {
      const w = g.half(11) / 7;
      const a = R(i * w * 1.0 - w * 0.3, 10.5);
      const b = R(i * w * 1.0 + w * 0.3, 10.5);
      const c = R(i * w * 1.0 + w * 0.3, 13);
      const d = R(i * w * 1.0 - w * 0.3, 13);
      roadBits.push(<polygon key={`zb${i}`} points={pts([a, b, c, d])} fill={C.line} />);
    }
  }
  if (props.has("tre-em-qua-duong")) {
    add(11.5, at(R(-1.5, 11.5), "k1", <Child />));
    add(11.8, at(R(-0.6, 11.8), "k2", <Child shirt="#FFFFFF" bag="#E5383B" />));
    add(11.5, at(R(0.4, 11.5), "a1", <Adult shirt="#2BA84A" />));
  }
  if (props.has("hoc-sinh-via-he")) {
    for (let i = 0; i < 6; i++)
      add(7 + i * 2.2, at(R(g.half(7 + i * 2.2) + 0.9 + (i % 2) * 0.6, 7 + i * 2.2, 0.15), `hs${i}`, <Child bag={["#FFC20E", "#E5383B", "#1E6FD9"][i % 3]} />));
  }
  if (props.has("xe-dap-nhap")) {
    // ngõ nhỏ bên phải nhập vào đường lớn
    const a = edge(1, 12, 0.3);
    const b = edge(1, 15, 0.3);
    const c = project(g.half(15) + 40, 15.5, 0);
    const d = project(g.half(12) + 40, 11.5, 0);
    roadBits.push(<polygon key="side" points={pts([a, b, c, d])} fill={C.road} />);
    add(13.2, at(R(g.half(13) + 1.2, 13.2), "cy", <Cyclist />, true));
    add(13.6, at(R(g.half(13.6) + 3.5, 13.6), "cy2", <Cyclist />, true));
  }
  if (props.has("cong-truong") || props.has("rao-giua-duong")) {
    for (let i = 0; i < 7; i++) {
      const z = 9 + i * 1.3;
      add(z, at(R(-g.half(z) + 0.4 + i * 0.55, z), `cone${i}`, <Cone />));
    }
    add(17, at(R(-g.half(17) + 1.5, 17), "bar", <Barrier w={4.5} />));
    if (props.has("cong-truong")) {
      add(20, at(R(-g.half(20) + 1.6, 20), "dig", <Digger />));
      add(16, at(R(-g.half(16) + 2.4, 16), "pile", <Pile />));
      add(15, at(R(-g.half(15) + 3.3, 15), "wk1", <Adult vest />));
      add(18, at(R(-g.half(18) + 0.2, 18), "wk2", <Adult vest />));
    } else {
      add(12.5, at(R(-g.half(12.5) + 2.2, 12.5), "barm", <Barrier w={5} />));
      add(12.6, at(R(-g.half(12.6) + 2.2, 12.6), "wk3", <Adult vest />));
    }
  }
  if (props.has("nga-tu") || props.has("vong-xuyen")) {
    const z1 = props.has("vong-xuyen") ? 17 : 14;
    const z2 = props.has("vong-xuyen") ? 32 : 20;
    const a = project(-400, z1, 0.005);
    const b = project(400, z1, 0.005);
    const c = project(400, z2, 0.005);
    const d = project(-400, z2, 0.005);
    roadBits.push(<polygon key="cross" points={pts([a, b, c, d])} fill={C.road} />);
    if (props.has("vach-dung")) {
      const s1 = R(0, z1 - 1.2, 0.01);
      const s2 = R(g.half(z1), z1 - 1.2, 0.01);
      roadBits.push(<line key="stop" x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke="#fff" strokeWidth={0.4 * s1.s} />);
    }
    if (props.has("vong-xuyen")) {
      const zc = (z1 + z2) / 2;
      const ctr = R(0, zc);
      const near = R(0, zc - 5);
      const far = R(0, zc + 5);
      const rx = 6 * ctr.s;
      const ry = (near.y - far.y) / 2;
      roadBits.push(<ellipse key="isl" cx={ctr.x} cy={(near.y + far.y) / 2} rx={rx} ry={ry} fill="#fff" />);
      roadBits.push(<ellipse key="isl2" cx={ctr.x} cy={(near.y + far.y) / 2} rx={rx * 0.9} ry={ry * 0.82} fill={C.grassDark} />);
      add(zc + 4, at(project(-14, zc + 4, 0), "carA", <CarRear color="#1E6FD9" />));
    }
    if (props.has("den-tin-hieu")) {
      add(z1 - 0.5, at(R(g.half(z1) + 0.8, z1 - 0.5), "lp1", <LightPole />));
      add(z2 + 0.5, at(R(-g.half(z2) - 0.8, z2 + 0.5), "lp2", <LightPole />));
      add(z1 - 1, at(R(g.half(z1) + 1.7, z1 - 1), "tree-cover", <Tree h={4.6} color="#3F8F4A" />));
    }
  }
  if (props.has("ben-xe-buyt")) {
    add(11, at(R(g.half(11) + 1.8, 11, 0.15), "shel", <Shelter />));
    add(13.5, at(R(g.half(13.5) - 1.3, 13.5), "bus", <Bus />));
    add(10.5, at(R(g.half(10.5) + 1.2, 10.5, 0.15), "pk1", <Child />));
    add(10.8, at(R(g.half(10.8) + 2.3, 10.8, 0.15), "pk2", <Adult shirt="#E5383B" />));
  }
  if (props.has("ben-pha")) {
    add(25, at(R(0, 25, -0.4), "ferry", <Ferry />));
    add(13, at(R(1.6, 13), "q0", <CarRear color="#FFC20E" />));
    add(16, at(R(1.6, 16), "q1", <CarRear color="#1E6FD9" />));
    add(19, at(R(-1.8, 19), "guide", <Adult vest />));
    add(17.5, at(R(-2.6, 17.5), "gk", <Child />));
  }
  if (props.has("ben-do")) {
    // cầu bến gỗ nhô ra từ bờ phải + chiếc đò đang cập bến, người mặc áo phao
    const zb = 17;
    const x0 = g.half(zb);
    const deck = [R(x0 + 0.6, zb - 1.2, 0.35), R(x0 - 2.6, zb - 1.2, 0.35), R(x0 - 2.6, zb + 1.2, 0.35), R(x0 + 0.6, zb + 1.2, 0.35)];
    roadBits.push(<polygon key="jetty" points={pts(deck)} fill="#B07A45" />);
    for (const dz of [-1.1, 1.1]) {
      const top = R(x0 - 2.5, zb + dz, 0.35);
      const bot = R(x0 - 2.5, zb + dz, -0.4);
      roadBits.push(<line key={`jp${dz}`} x1={top.x} y1={top.y} x2={bot.x} y2={bot.y} stroke="#7A5230" strokeWidth={0.15 * top.s} />);
    }
    const zd = 19;
    const c0 = R(x0 - 5, zd);
    const L = 2.2 * c0.s;
    roadBits.push(
      <g key="do" transform={`translate(${c0.x},${c0.y})`}>
        <path
          d={`M${-L},${-0.25 * c0.s} L${L},${-0.25 * c0.s} Q${L * 0.85},${0.2 * c0.s} ${L * 0.6},${0.25 * c0.s} L${-L * 0.6},${0.25 * c0.s} Q${-L * 0.85},${0.2 * c0.s} ${-L},${-0.25 * c0.s} Z`}
          fill="#8B5A2B"
        />
        {[-0.9, -0.3, 0.3, 0.9].map((k, i) => (
          <g key={i} transform={`translate(${k * c0.s},${-0.3 * c0.s})`}>
            <rect x={-0.17 * c0.s} y={-0.55 * c0.s} width={0.34 * c0.s} height={0.5 * c0.s} rx={0.08 * c0.s} fill="#FF8A1F" />
            <circle cx={0} cy={-0.7 * c0.s} r={0.14 * c0.s} fill="#F2C9A0" />
          </g>
        ))}
      </g>,
    );
  }
  if (props.has("da-lo")) {
    for (let i = 0; i < 10; i++) {
      const z = 9 + i * 1.6;
      add(z, at(edge(-1, z, -0.2 - rand() * 1.2), `rk${i}`, <Rock r={0.25 + rand() * 0.5} />));
    }
    for (let i = 0; i < 5; i++) add(12 + i, at(edge(-1, 12 + i, 1.6, 4 + i * 1.5), `rf${i}`, <Rock r={0.35} />));
  }
  if (props.has("cau-vuot")) {
    const zb = 18;
    const a = project(-30, zb, 5.2);
    const b = project(30, zb, 5.2);
    const c = project(30, zb + 1.8, 5.2);
    const d = project(-30, zb + 1.8, 5.2);
    roadBits.push(<polygon key="fb" points={pts([a, b, c, d])} fill="#1E6FD9" />);
    const e = project(-30, zb, 4.6);
    const f = project(30, zb, 4.6);
    roadBits.push(<polygon key="fb2" points={pts([e, f, b, a])} fill="#1559B0" />);
    for (const X of [-g.half(zb) - 1, g.half(zb) + 1]) {
      const p = project(X, zb, 0);
      const q = project(X, zb, 4.6);
      roadBits.push(<line key={`fp${X}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#9AA1AB" strokeWidth={0.4 * p.s} />);
    }
    for (let i = 0; i < 8; i++) {
      const p = project(g.half(zb) + 2 + i * 0.6, zb - 4 + i * 0.5, i * 0.6);
      roadBits.push(<rect key={`st${i}`} x={p.x - 1.5 * p.s} y={p.y} width={1.5 * p.s} height={0.25 * p.s} fill="#C9CED6" />);
    }
    add(zb + 0.5, at(project(-3, zb + 0.5, 5.2), "fbk", <Child />));
    for (let i = 0; i < 3; i++)
      add(9 + i * 5, at(R(-2 + i * 1.8, 9 + i * 5), `fc${i}`, i === 1 ? <TruckRear /> : <CarRear color={i ? "#1E6FD9" : "#E5383B"} />));
  }
  if (props.has("ham-chui")) {
    const z1 = 8;
    const z2 = 12;
    const a = edge(1, z1, 0.8, 0.16);
    const b = edge(1, z1, 3.2, 0.16);
    const c = edge(1, z2, 3.2, 0.16);
    const d = edge(1, z2, 0.8, 0.16);
    roadBits.push(<polygon key="hc" points={pts([a, b, c, d])} fill="#3A3F4B" />);
    for (let i = 1; i < 6; i++) {
      const p = edge(1, z1 + i * 0.7, 0.8, 0.16);
      const q = edge(1, z1 + i * 0.7, 3.2, 0.16);
      roadBits.push(<line key={`hs${i}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#6B7280" strokeWidth={0.12 * p.s} />);
    }
    for (const off of [0.8, 3.2]) {
      const p1 = edge(1, z1, off, 1.1);
      const p2 = edge(1, z2, off, 1.1);
      roadBits.push(<line key={`hr${off}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#FFC20E" strokeWidth={0.1 * p1.s} />);
    }
    add(13, at(edge(1, 13, 2, 0.16), "hck", <Child />));
    for (let i = 0; i < 3; i++) add(10 + i * 6, at(R(-1.5 + i * 1.5, 10 + i * 6), `hc${i}`, <CarRear color={["#E5383B", "#1E6FD9", "#2BA84A"][i]} />));
  }
  if (props.has("pho-di-bo")) {
    for (let i = 0; i < 9; i++) {
      const z = 7 + i * 2.6;
      add(
        z,
        at(
          R((rand() - 0.5) * 2 * g.half(z) * 0.8, z),
          `pw${i}`,
          i % 3 === 0 ? <Child bag={["#FFC20E", "#E5383B"][i % 2]} /> : <Adult shirt={["#3FA7D6", "#E5383B", "#2BA84A", "#9B59B6"][i % 4]} />,
        ),
      );
    }
    for (const side of [-1, 1] as const)
      add(5.5, at(R(side * (g.half(5.5) - 0.6), 5.5), `pl${side}`, <rect x={-0.5} y={-0.8} width={1} height={0.8} rx={0.15} fill="#C9A27E" />));
  }
  if (props.has("xe-chay-nhanh")) {
    add(11, at(R(-1.6, 11), "fc1", <CarRear color="#1E6FD9" />));
    add(17, at(R(1.6, 17), "fc2", <TruckRear />));
    add(26, at(R(-1.2, 26), "fc3", <CarRear color="#E5383B" />));
    if (art.road === "doc-len")
      for (const side of [-1, 1] as const) {
        const a = ZS.filter((z) => z > 7 && z < 90).map((z) => edge(side, z, 0.1, 0));
        const b = ZS.filter((z) => z > 7 && z < 90).map((z) => edge(side, z, 0.1, 1.1));
        roadBits.push(<polygon key={`par${side}`} points={pts([...a, ...b.slice().reverse()])} fill="#D4D8DF" stroke="#B5BAC3" strokeWidth={1} />);
      }
  }
  if (props.has("truong-hoc")) add(26, at(R(g.half(26) + 12, 26), "school", <School />));
  if (props.has("nuoc-tran") || props.has("lu-quet")) {
    const flood = props.has("lu-quet");
    const z1 = 10.5;
    const z2 = 15.5;
    const a = project(-60, z1, -0.25);
    const b = project(60, z1, -0.25);
    const c = project(60, z2, -0.25);
    const d = project(-60, z2, -0.25);
    roadBits.push(<polygon key="wt" points={pts([a, b, c, d])} fill={flood ? "#A07A50" : C.water} opacity={flood ? 0.95 : 0.85} />);
    for (let i = 0; i < 14; i++) {
      const z = z1 + 0.3 + (i % 5) * 1;
      const p = project(-12 + i * 2, z, -0.24);
      roadBits.push(
        <path
          key={`wv${i}`}
          d={`M${p.x - 0.8 * p.s},${p.y} q${0.4 * p.s},${-0.2 * p.s} ${0.8 * p.s},0 t${0.8 * p.s},0`}
          stroke="#ffffffaa"
          strokeWidth={Math.max(1, 0.06 * p.s)}
          fill="none"
        />,
      );
    }
  }
  if (art.road === "cau") {
    for (const side of [-1, 1] as const) {
      const a = ZS.filter((z) => z > 11 && z < 26).map((z) => edge(side, z, 0, 0));
      const b = ZS.filter((z) => z > 11 && z < 26).map((z) => edge(side, z, 0, 0.9));
      roadBits.push(<polygon key={`br${side}`} points={pts([...a, ...b.slice().reverse()])} fill="#E8D9B5" stroke="#B89B6A" strokeWidth={1.2} />);
    }
  }
  if (art.road === "doc-xuong") {
    // thung lũng phía xa
    back.push(<rect key="valley" x={0} y={HY} width={W} height={50} fill="#B7D9A8" />);
  }

  // bụi cỏ, hoa nhỏ ven đường – nét vẽ tay
  if (!city) {
    for (let k = 0; k < 26; k++) {
      const z = 4.5 + rand() * 22;
      const side = rand() < 0.5 ? -1 : 1;
      if (nui && side === -1) continue;
      const p = R(side * (g.half(z) + 0.6 + rand() * 6), z);
      const flower = rand() < 0.35;
      add(
        z - 0.05,
        at(
          p,
          `tuft${k}`,
          flower ? (
            <>
              <path d="M0,0 L0,-0.35" stroke="#4E9F45" strokeWidth={0.05} className="rs-noink" />
              <circle cx={0} cy={-0.4} r={0.09} fill={["#FFFFFF", "#FFD200", "#FF9AA2"][k % 3]} />
            </>
          ) : (
            <path d="M-0.3,0 Q-0.25,-0.3 -0.12,-0.42 Q-0.08,-0.2 0,-0.1 Q0.05,-0.5 0.12,-0.55 Q0.15,-0.25 0.3,0 Z" fill="#6FB257" />
          ),
        ),
      );
    }
  }

  // cột biển "?" – đủ xa để nằm trong khung
  const POST_Z = Math.max(6.5, ((g.half(8) + 1.1) * F) / 300);
  const post = R(g.half(POST_Z) + 1.1, POST_Z, sidewalk ? 0.15 : 0);
  const postTop = R(g.half(POST_Z) + 1.1, POST_Z, 2.7);
  // trụ biển: viền mực + thân xám, gốc có chân đế; biển gắn ở đỉnh trụ (tâm biển = đỉnh trụ)
  sprites.push({
    z: POST_Z,
    node: (
      <g key="post">
        <line x1={post.x} y1={post.y} x2={postTop.x} y2={postTop.y} stroke={INK} strokeWidth={0.13 * post.s} strokeLinecap="round" />
        <line x1={post.x} y1={post.y} x2={postTop.x} y2={postTop.y} stroke="#B8BEC7" strokeWidth={0.08 * post.s} strokeLinecap="round" />
        <ellipse cx={post.x} cy={post.y} rx={0.22 * post.s} ry={0.06 * post.s} fill="#8A9099" stroke={INK} strokeWidth={1.2} />
      </g>
    ),
  });

  sprites.sort((a, b) => b.z - a.z);
  const signSize = 17; // % chiều rộng khung

  return (
    <figure className="relative m-0 self-start overflow-hidden rounded-2xl border border-line bg-cream shadow-card" aria-label={label}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-hidden>
        <defs>
          <filter id={`hand${uid}`} x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id={`paper${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
            <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.09 0" />
          </filter>
          <style>{`.rs-ink :is(rect,circle,ellipse,path,polygon):not(.rs-noink){stroke:${INK};stroke-width:1.3px;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}`}</style>
          <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={art.rain ? "#8C9BAE" : C.skyTop} />
            <stop offset="1" stopColor={art.rain ? "#C3CCD8" : C.sky} />
          </linearGradient>
        </defs>
        <g filter={`url(#hand${uid})`}>
          <rect width={W} height={HY + 60} fill={`url(#sky${uid})`} />
          {!art.rain && (
            <g fill="#FFFFFF" stroke={INK} strokeWidth={1.5} strokeLinejoin="round">
              <path d="M84,74 a16,16 0 0 1 14,-24 a22,22 0 0 1 38,-8 a18,18 0 0 1 30,12 a13,13 0 0 1 2,20 Z" />
              <path d="M520,98 a14,14 0 0 1 12,-20 a20,20 0 0 1 34,-6 a16,16 0 0 1 26,10 a11,11 0 0 1 2,16 Z" />
            </g>
          )}
          {!art.rain && (
            <g stroke={INK} strokeWidth={1.5} strokeLinecap="round">
              {Array.from({ length: 10 }, (_, k) => {
                const a = (k * Math.PI) / 5;
                return (
                  <line
                    key={k}
                    x1={700 + 31 * Math.cos(a)}
                    y1={56 + 31 * Math.sin(a)}
                    x2={700 + 40 * Math.cos(a)}
                    y2={56 + 40 * Math.sin(a)}
                    stroke="#F2B400"
                    strokeWidth={3}
                  />
                );
              })}
              <circle cx={700} cy={56} r={24} fill="#FFE07A" />
            </g>
          )}
          {back}
          <rect x={0} y={HY} width={W} height={10} fill={city || art.backdrop === "vao-pho" ? C.pave : C.grass} />
          {ground}
          {roadPoly}
          {roadBits}
          {sprites.map((s) => s.node)}
          {river && (
            // mũi đò em đang ngồi (tiền cảnh)
            <path
              d={`M${W / 2 - 150},${H + 4} Q${W / 2 - 60},${H - 70} ${W / 2},${H - 92} Q${W / 2 + 60},${H - 70} ${W / 2 + 150},${H + 4} Z`}
              fill="#8B5A2B"
            />
          )}
        </g>
        <rect width={W} height={H} filter={`url(#paper${uid})`} pointerEvents="none" />
        {art.rain && (
          <g stroke="#FFFFFF" strokeWidth={1.4} opacity={0.55}>
            {Array.from({ length: 70 }, (_, i) => {
              const x = (i * 53) % W;
              const y = (i * 97) % H;
              return <line key={i} x1={x} y1={y} x2={x - 7} y2={y + 20} />;
            })}
          </g>
        )}
      </svg>
      <div
        className="absolute flex items-center justify-center"
        style={{
          left: `${(postTop.x / W) * 100 - signSize / 2}%`,
          top: `${(postTop.y / H) * 100 - (signSize * W) / H / 2}%`,
          width: `${signSize}%`,
          aspectRatio: "1",
        }}
      >
        {sign ? (
          // key: đổi biển thì gắn lại (hiện dần) – như vừa treo biển mới lên trụ
          <div key={sign} className="w-full animate-hang drop-shadow-md motion-reduce:animate-none">
            <SignIcon code={sign} size={160} fluid />
          </div>
        ) : (
          <div className="flex size-[58%] animate-float motion-reduce:animate-none items-center justify-center rounded-full border-[3px] border-ink bg-white text-2xl font-black text-ink shadow-card sm:text-4xl">
            ?
          </div>
        )}
      </div>
    </figure>
  );
}

/** Số giả ngẫu nhiên cố định theo cảnh (cây, nhà… không nhảy chỗ khi vẽ lại). */
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
