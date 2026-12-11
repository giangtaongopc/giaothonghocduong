// HUY HIỆU HÌNH KHIÊN: vẽ SVG theo bộ màu của hạng (quản trị sửa ở /admin/huy-hieu) – viền kim loại, thân khiên đổ dốc
// sáng → tối, ruy băng tên hạng + bậc, tên người chơi, dòng chứng nhận. Hiện lên: xoay 360° lần lượt theo trục Y → X → Z
// (mặt sau là biểu tượng lớn) → một vệt sáng loé qua → lơ lửng nhẹ, đổ bóng + hào quang theo màu hạng. Kéo để xoay tự do,
// bấm để xem lại.
// Giảm chuyển động: đứng yên.
// SECURITY: tên / chữ in bằng phần tử <text> (React tự thoát ký tự) – không chèn HTML.
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ComponentType } from "react";
import {
  ArrowLeftRight,
  Backpack,
  BeerOff,
  Bike,
  BookOpen,
  Car,
  Crosshair,
  Crown,
  Eye,
  FireExtinguisher,
  Footprints,
  Gamepad2,
  Gauge,
  Gem,
  HeartHandshake,
  House,
  Infinity as InfinityIcon,
  ListOrdered,
  Medal,
  Motorbike,
  Puzzle,
  RotateCw,
  Route,
  School,
  Shield,
  Signpost,
  Siren,
  Split,
  SquareParking,
  Star,
  TrafficCone,
  TrainFront,
  TriangleAlert,
  Trophy,
  Truck,
} from "lucide-react";
import { MotoHelmet, Roundabout, StraightLane, TrafficLight, YieldSign, type IconProps } from "./customIcons";
import { stepLabel, type BadgeColors, type BadgeIcon } from "@/lib/badgeApi";
import { useTx } from "@/i18n/tx";

const ICONS: Record<BadgeIcon, ComponentType<IconProps>> = {
  shield: Shield,
  star: Star,
  book: BookOpen,
  road: Route,
  helmet: MotoHelmet,
  trophy: Trophy,
  diamond: Gem,
  crown: Crown,
  bike: Bike,
  signpost: Signpost,
  gamepad: Gamepad2,
  motorbike: Motorbike,
  warning: TriangleAlert,
  yield: YieldSign,
  cone: TrafficCone,
  lanes: ArrowLeftRight,
  gauge: Gauge,
  parking: SquareParking,
  siren: Siren,
  fire: FireExtinguisher,
  handshake: HeartHandshake,
  nodrink: BeerOff,
  truck: Truck,
  roundabout: Roundabout,
  house: House,
  light: TrafficLight,
  school: School,
  train: TrainFront,
  fork: Split,
  backpack: Backpack,
  eye: Eye,
  target: Crosshair,
  footprints: Footprints,
  puzzle: Puzzle,
  list: ListOrdered,
  car: Car,
  straight: StraightLane,
  circle: RotateCw,
  eight: InfinityIcon,
  medal: Medal,
};

// khiên bo góc: viền ngoài + thân trong (cùng dáng, thu vào ~14 đơn vị); phần dưới đầy đặn để có chỗ cho chữ
/** Trộn 2 màu #RRGGBB: t = 0 → a, t = 1 → b. */
function mixHex(a: string, b: string, t: number): string {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}
/** Viền ngoài khiên (đúng các đoạn của OUTER) chia đều thành n đoạn: tâm (x, y), độ dài, góc, pháp tuyến hướng ra ngoài. */
function outline(n: number): { x: number; y: number; len: number; deg: number; nx: number; ny: number }[] {
  type P = [number, number];
  const cub =
    (a: P, b: P, c: P, d: P) =>
    (t: number): P => {
      const u = 1 - t;
      return [
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
      ];
    };
  const quad =
    (a: P, b: P, c: P) =>
    (t: number): P => {
      const u = 1 - t;
      return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
    };
  const line =
    (a: P, b: P) =>
    (t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const segs = [
    cub([120, 6], [146, 20], [178, 26], [212, 26]),
    quad([212, 26], [228, 26], [228, 42]),
    line([228, 42], [228, 150]),
    cub([228, 150], [228, 222], [182, 264], [120, 293]),
    cub([120, 293], [58, 264], [12, 222], [12, 150]),
    line([12, 150], [12, 42]),
    quad([12, 42], [12, 26], [28, 26]),
    cub([28, 26], [62, 26], [94, 20], [120, 6]),
  ];
  const pts: P[] = [];
  for (const f of segs) for (let i = 0; i < 60; i++) pts.push(f(i / 60));
  pts.push(pts[0]);
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acc[acc.length - 1];
  const at = (d: number): P => {
    let i = 1;
    while (i < acc.length - 1 && acc[i] < d) i++;
    const t = (d - acc[i - 1]) / Math.max(acc[i] - acc[i - 1], 1e-6);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  };
  return Array.from({ length: n }, (_, i) => {
    const a = at((total * i) / n);
    const b = at((total * (i + 1)) / n);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    // viền chạy theo chiều kim đồng hồ (y hướng xuống) → pháp tuyến ra ngoài = (dy, -dx)
    return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, len, deg: (Math.atan2(dy, dx) * 180) / Math.PI, nx: dy / len, ny: -dx / len };
  });
}

/** Một biểu tượng huy hiệu đứng riêng (danh sách chọn ở trang quản trị). */
export function BadgeIconGlyph({ icon, size = 24 }: { icon: BadgeIcon; size?: number }) {
  const Icon = ICONS[icon] ?? Shield;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <Icon x={0} y={0} width={24} height={24} color="currentColor" strokeWidth={2} />
    </svg>
  );
}

const OUTER = "M120 6 C146 20 178 26 212 26 Q228 26 228 42 L228 150 C228 222 182 264 120 293 C58 264 12 222 12 150 L12 42 Q12 26 28 26 C62 26 94 20 120 6 Z";
const INNER = "M120 22 C143 34 172 40 202 40 Q214 40 214 52 L214 150 C214 214 172 250 120 277 C68 250 26 214 26 150 L26 52 Q26 40 38 40 C68 40 97 34 120 22 Z";

export interface BadgeView {
  name: string;
  icon: BadgeIcon;
  colors: BadgeColors;
  cert_text: string;
  steps: number;
  /** Chữ trên ruy băng thay cho "tên hạng + bậc La Mã" (huy hiệu chủ đề: "BIỂN BÁO 2"). */
  label?: string;
}

/** Nửa bề rộng thân khiên ở độ cao y (đường cong dưới của INNER: (214,150) (214,214) (172,250) (120,277)). */
function halfWidth(y: number): number {
  if (y <= 150) return 94;
  let best = 0;
  let bestDy = Infinity;
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const u = 1 - t;
    const py = u * u * u * 150 + 3 * u * u * t * 214 + 3 * u * t * t * 250 + t * t * t * 277;
    const px = u * u * u * 214 + 3 * u * u * t * 214 + 3 * u * t * t * 172 + t * t * t * 120;
    if (Math.abs(py - y) < bestDy) {
      bestDy = Math.abs(py - y);
      best = px - 120;
    }
  }
  return best;
}
/** Bề rộng dùng được cho một dòng chữ có chân chữ ở y (lấy chỗ hẹp nhất của dòng, chừa lề 9 mỗi bên). */
const room = (y: number, size: number) => 2 * (Math.min(halfWidth(y), halfWidth(y - size * 0.8)) - 9);

// đo bề rộng chữ thật bằng canvas với font của trang (Be Vietnam Pro); không có canvas → ước lượng dư
let ctx: CanvasRenderingContext2D | null | undefined;
function measure(text: string, size: number, weight: number, spacing = 0): number {
  if (ctx === undefined) ctx = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
  const extra = spacing * Math.max(text.length - 1, 0);
  if (!ctx) return text.length * size * (weight >= 800 ? 0.66 : 0.6) + extra;
  ctx.font = `${weight} ${size}px "Be Vietnam Pro", system-ui, sans-serif`;
  return ctx.measureText(text).width + extra;
}

/** Một dòng: cỡ chữ lớn nhất (≤ max, ≥ min) vừa bề rộng; vẫn không vừa thì ép khít bằng textLength. */
function fitLine(text: string, width: number, max: number, min: number, weight: number, spacing = 0): { size: number; squeeze?: number } {
  for (let size = max; size >= min; size -= 0.5) if (measure(text, size, weight, spacing) <= width) return { size };
  return { size: min, squeeze: width };
}

type Line = { text: string; y: number; squeeze?: number };

/** Tên người chơi: 1 dòng nếu vừa ở cỡ ≥ 15; tên dài xuống 2 dòng (chia đều theo từ) cỡ 16 → 12; không vừa thì ép khít. */
const NAME_Y = 185;
function fitName(text: string): { size: number; lines: Line[]; bottom: number } {
  const one = fitLine(text, room(NAME_Y, 21), 21, 15, 800);
  if (!one.squeeze) return { size: one.size, lines: [{ text, y: NAME_Y }], bottom: NAME_Y };
  const words = text.split(/\s+/);
  if (words.length > 1) {
    // chỗ ngắt cho 2 dòng dài gần bằng nhau
    let cut = 1;
    for (let k = 1; k < words.length; k++) {
      const d = (a: number) => Math.abs(words.slice(0, a).join(" ").length - words.slice(a).join(" ").length);
      if (d(k) < d(cut)) cut = k;
    }
    const parts = [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
    for (let size = 16; size >= 12; size -= 0.5) {
      const ys = [NAME_Y - size * 0.15, NAME_Y - size * 0.15 + size * 1.12];
      if (parts.every((t, i) => measure(t, size, 800) <= room(ys[i], size)))
        return { size, lines: parts.map((t, i) => ({ text: t, y: ys[i] })), bottom: ys[1] };
    }
    const size = 12;
    const ys = [NAME_Y - 2, NAME_Y - 2 + size * 1.12];
    return {
      size,
      lines: parts.map((t, i) => ({ text: t, y: ys[i], squeeze: measure(t, size, 800) > room(ys[i], size) ? room(ys[i], size) : undefined })),
      bottom: ys[1],
    };
  }
  const f = fitLine(text, room(NAME_Y, 21), 21, 11, 800);
  return { size: f.size, lines: [{ text, y: NAME_Y, squeeze: f.squeeze }], bottom: NAME_Y };
}

/** Dòng chứng nhận: bắt đầu dưới tên, tối đa 4 dòng (chân chữ không quá y 258), mỗi dòng theo bề rộng khiên ở độ cao đó;
 *  dài quá thì nhỏ chữ dần, cuối cùng cắt "…". */
const CERT_LH = 1.25;
/** Chữ Hán / kana (tiếng Trung, Nhật không có dấu cách): mỗi chữ một "từ"; tiếng Việt, Anh, Hàn ngắt theo dấu cách. */
const CJK = "\u2E80-\u30FF\u3400-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF";
const CJK_END = new RegExp(`[${CJK}]$`);
const TOKEN = new RegExp(`(\\s*)([${CJK}][、。，）」]?|[^\\s${CJK}]+)`, "g");
type Token = { t: string; sp: boolean };
function certTokens(text: string): Token[] {
  return [...text.trim().matchAll(TOKEN)].map((m) => ({ t: m[2], sp: m[1].length > 0 }));
}
const join = (w: Token) => (w.sp ? ` ${w.t}` : w.t);
const CERT_MAX_Y = 258;
function fitCert(text: string, y0: number): { size: number; lines: Line[] } {
  const words = certTokens(text);
  const place = (size: number, cut: boolean): Line[] | null => {
    const lines: Line[] = [];
    let i = 0;
    const maxLines = Math.min(4, Math.floor((CERT_MAX_Y - y0) / (size * CERT_LH)) + 1);
    for (let n = 0; n < maxLines && i < words.length; n++) {
      const y = y0 + n * size * CERT_LH;
      const width = room(y, size);
      let line = words[i++].t;
      while (i < words.length && measure(line + join(words[i]), size, 600) <= width) line += join(words[i++]);
      if (n === maxLines - 1 && i < words.length) {
        if (!cut) return null;
        while (line.length > 1 && measure(`${line}…`, size, 600) > width) line = CJK_END.test(line) ? line.slice(0, -1) : line.replace(/\s*\S+$/, "");
        line += "…";
        i = words.length;
      }
      lines.push({ text: line, y, squeeze: measure(line, size, 600) > width ? width : undefined });
    }
    return i >= words.length ? lines : null;
  };
  for (let size = 10.5; size >= 7; size -= 0.5) {
    const lines = place(size, false);
    if (lines) return { size, lines };
  }
  return { size: 7, lines: place(7, true) ?? [] };
}

function FitText({
  x = 120,
  y,
  text,
  size,
  squeeze,
  ...rest
}: { x?: number; y: number; text: string; size: number; squeeze?: number } & Omit<React.SVGProps<SVGTextElement>, "ref">) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={size} textLength={squeeze} lengthAdjust={squeeze ? "spacingAndGlyphs" : undefined} {...rest}>
      {text}
    </text>
  );
}

function Face({ tier, step, player, ids, back }: { tier: BadgeView; step: number; player: string; ids: Record<string, string>; back?: boolean }) {
  const tx = useTx("huyHieu");
  const c = tier.colors;
  const Icon = ICONS[tier.icon] ?? Shield;
  const label = (tier.label ?? `${tier.name}${stepLabel(step, tier.steps) ? ` ${stepLabel(step, tier.steps)}` : ""}`).toUpperCase();
  const nm = player.trim().slice(0, 40) || tx("Tên của em");
  const ribbon = fitLine(label, 184, 18, 10, 900, 1.2);
  const name = fitName(nm);
  const ruleY = name.bottom + 7;
  const cert = fitCert(tier.cert_text, ruleY + 13);
  const brand = fitLine("GIAO THÔNG HỌC ĐƯỜNG", room(204, 14), 14, 9, 900, 2);
  const mottoText = tx("AN TOÀN GIAO THÔNG HỌC ĐƯỜNG");
  const motto = fitLine(mottoText, room(222, 9), 9, 6, 700, 0.6);
  return (
    <svg viewBox="0 0 240 300" className="block h-full w-full overflow-visible" aria-hidden>
      {/* viền kim loại */}
      <path d={OUTER} fill={`url(#${ids.rim})`} />
      <path d={OUTER} fill="none" stroke={c.dark} strokeOpacity=".55" strokeWidth="1.5" />
      {/* thân khiên */}
      <path d={INNER} fill={`url(#${ids.body})`} />
      <path d={INNER} fill={`url(#${ids.shine})`} />
      <path d={INNER} fill="none" stroke={c.dark} strokeOpacity=".45" strokeWidth="2" />
      <path d={INNER} fill="none" stroke={c.light} strokeOpacity=".7" strokeWidth="1" transform="translate(0 1.5)" />
      {back ? (
        <>
          <circle cx="120" cy="118" r="54" fill={c.dark} fillOpacity=".35" stroke={c.rim} strokeWidth="3" />
          <Icon x={86} y={84} width={68} height={68} color={c.rim} strokeWidth={1.6} />
          <FitText y={204} text="GIAO THÔNG HỌC ĐƯỜNG" {...brand} fontWeight="900" letterSpacing="2" fill={c.text} opacity=".9" />
          <FitText y={222} text={mottoText} {...motto} fontWeight="700" letterSpacing="0.6" fill={c.text} opacity=".75" />
        </>
      ) : (
        <>
          {/* huy chương biểu tượng */}
          <circle cx="120" cy="74" r="28" fill={`url(#${ids.medal})`} stroke={c.rim} strokeWidth="3" />
          <circle cx="120" cy="74" r="22.5" fill="none" stroke={c.light} strokeOpacity=".5" strokeWidth="1" />
          <Icon x={103} y={57} width={34} height={34} color={c.rim} strokeWidth={2} />
          {/* bậc: số sao nhỏ */}
          {tier.steps > 1 && (
            <g>
              {Array.from({ length: tier.steps }, (_, i) => {
                const x = 120 + (i - (tier.steps - 1) / 2) * 15;
                return (
                  <path
                    key={i}
                    d="M0 -5 L1.5 -1.5 L5 -1.2 L2.3 1.1 L3.1 4.7 L0 2.8 L-3.1 4.7 L-2.3 1.1 L-5 -1.2 L-1.5 -1.5 Z"
                    transform={`translate(${x} 115)`}
                    fill={i < step ? c.rim : c.dark}
                    fillOpacity={i < step ? 1 : 0.45}
                  />
                );
              })}
            </g>
          )}
          {/* ruy băng tên hạng */}
          <path d="M0 134 L22 130 L22 166 L0 170 L9 152 Z" fill={c.dark} />
          <path d="M240 134 L218 130 L218 166 L240 170 L231 152 Z" fill={c.dark} />
          <path d="M16 126 L224 126 L224 162 L16 162 Z" fill={`url(#${ids.ribbon})`} stroke={c.rim} strokeOpacity=".8" strokeWidth="1.5" />
          <FitText
            y={144 + ribbon.size * 0.36}
            text={label}
            {...ribbon}
            fontWeight="900"
            letterSpacing="1.2"
            fill="#FFFFFF"
            stroke={c.dark}
            strokeWidth="3"
            paintOrder="stroke"
          />
          {/* tên người chơi */}
          {name.lines.map((l, i) => (
            <FitText
              key={i}
              y={l.y}
              text={l.text}
              size={name.size}
              squeeze={l.squeeze}
              fontWeight="800"
              fill={c.text}
              style={{ filter: `drop-shadow(0 1px 0 ${c.dark}55)` }}
            />
          ))}
          <line x1="70" x2="170" y1={ruleY} y2={ruleY} stroke={c.text} strokeOpacity=".35" strokeWidth="1" />
          {cert.lines.map((l, i) => (
            <FitText key={i} y={l.y} text={l.text} size={cert.size} squeeze={l.squeeze} fontWeight="600" fill={c.text} opacity=".92" />
          ))}
        </>
      )}
      {/* vệt sáng loé qua (cắt theo dáng khiên) */}
      <g clipPath={`url(#${ids.clip})`}>
        <rect className="badge3d-sweep" x="-100" y="-20" width="70" height="340" fill={`url(#${ids.sweep})`} transform="skewX(-18)" />
      </g>
    </svg>
  );
}

/** Định nghĩa gradient dùng chung cho 2 mặt (một <svg> ẩn – id riêng cho từng huy hiệu trên trang). */
function Defs({ c, ids }: { c: BadgeColors; ids: Record<string, string> }) {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
      <defs>
        <linearGradient id={ids.rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.rim} />
          <stop offset=".35" stopColor={c.light} />
          <stop offset=".55" stopColor={c.dark} />
          <stop offset=".8" stopColor={c.rim} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
        <linearGradient id={ids.body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset=".45" stopColor={c.base} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
        <radialGradient id={ids.shine} cx=".3" cy=".18" r=".6">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={ids.medal} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor={c.base} />
          <stop offset="1" stopColor={c.dark} />
        </radialGradient>
        <linearGradient id={ids.ribbon} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.base} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
        <linearGradient id={ids.sweep} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".95" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <clipPath id={ids.clip}>
          <path d={OUTER} />
        </clipPath>
      </defs>
    </svg>
  );
}

/** Kéo để xoay tự do (chuột / ngón tay, mọi hướng, 360°): khiên xoay ĐÚNG theo tay, thả ra thì ĐỨNG YÊN ở góc đó (không trôi
 *  theo đà, không tự quay về – người dùng 12/11/2026: "nó tự động xoay"). Bấm (không kéo) → về mặt trước + chạy lại hiệu ứng
 *  mở đầu. Phím mũi tên: xoay 30°. Ghi thẳng transform vào lớp xoay (không render lại React mỗi khung hình). */
function useDragSpin(onTap: () => void) {
  const host = useRef<HTMLButtonElement>(null);
  const layer = useRef<HTMLSpanElement>(null);
  const s = useRef({ rx: 0, ry: 0, down: false, moved: 0, lx: 0, ly: 0 });

  const apply = useCallback(() => {
    const v = s.current;
    if (layer.current) layer.current.style.transform = `rotateX(${v.rx}deg) rotateY(${v.ry}deg)`;
  }, []);
  // đang chạy hiệu ứng mở đầu (xoay 3 trục) mà em bắt đầu kéo → cho hiệu ứng tới đích ngay, không xoay chồng lên tay kéo
  const settleIntro = useCallback(() => {
    for (const a of host.current?.getAnimations({ subtree: true }) ?? []) {
      const name = (a as CSSAnimation).animationName;
      if ((name === "badge3d-spin" || name === "badge3d-fade" || name === "badge3d-unlock") && a.playState === "running") a.finish();
    }
  }, []);

  const reset = useCallback(() => {
    Object.assign(s.current, { rx: 0, ry: 0 });
    apply();
    host.current?.classList.remove("is-drag");
  }, [apply]);

  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.button !== 0) return;
      Object.assign(s.current, { down: true, moved: 0, lx: e.clientX, ly: e.clientY });
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
      const v = s.current;
      if (!v.down) return;
      const dx = e.clientX - v.lx;
      const dy = e.clientY - v.ly;
      v.lx = e.clientX;
      v.ly = e.clientY;
      v.moved += Math.abs(dx) + Math.abs(dy);
      if (v.moved <= 6) return; // còn trong ngưỡng "bấm" – chưa xoay
      if (!host.current?.classList.contains("is-drag")) {
        settleIntro();
        host.current?.classList.add("is-drag");
      }
      // kéo ngang → quay quanh trục dọc; kéo dọc → lật quanh trục ngang (kéo xuống: mép trên ngả về phía em)
      v.ry += dx * 0.6;
      v.rx -= dy * 0.6;
      apply();
    },
    onPointerUp: () => {
      s.current.down = false;
    },
    onClick: () => {
      if (s.current.moved > 6) return; // vừa kéo xoay – không tính là bấm
      reset();
      onTap();
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
      const d = { ArrowLeft: [0, -30], ArrowRight: [0, 30], ArrowUp: [30, 0], ArrowDown: [-30, 0] }[e.key];
      if (!d) return;
      e.preventDefault();
      settleIntro();
      host.current?.classList.add("is-drag");
      s.current.rx += d[0];
      s.current.ry += d[1];
      apply();
    },
  };
  return { host, layer, handlers };
}

export function BadgeShield({
  tier,
  step = 1,
  player,
  size = 240,
  locked = false,
  quiet = false,
  progress,
  unlock = false,
  onSelect,
  className = "",
}: {
  tier: BadgeView;
  step?: number;
  player: string;
  /** Chiều rộng (px); chiều cao = 1,25 × rộng. */
  size?: number;
  /** Chưa mở khoá: khiên xám, không hào quang. */
  locked?: boolean;
  /** Huy hiệu nhỏ trong bộ sưu tập: không xoay mở đầu, không lơ lửng / lấp lánh (vẫn kéo xoay được, vệt sáng khi rê chuột). */
  quiet?: boolean;
  /** Chưa mở khoá: tiến độ 0–1 → phần màu dâng lên từ đáy khiên (phần còn lại mờ xám). */
  progress?: number;
  /** Vừa mở khoá: chạy hiệu ứng từ mờ xám loé sáng lên màu thật + vòng sáng toả ra. */
  unlock?: boolean;
  /** Bấm (không kéo) → gọi hàm này thay vì chạy lại hiệu ứng (vd. mở xem lớn trong bộ sưu tập). */
  onSelect?: () => void;
  className?: string;
}) {
  const tx = useTx("huyHieu");
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = Object.fromEntries(["rim", "body", "shine", "medal", "ribbon", "sweep", "clip"].map((k) => [k, `bd${uid}${k}`]));
  // bấm vào huy hiệu → chạy lại hiệu ứng xoay + vệt sáng: khởi động lại các animation CSS sẵn có (Web Animations API) thay vì
  // đổi key dựng lại cả khiên (~100 dải viền + 2 mặt SVG) – dựng lại làm khựng ngay lúc thả chuột
  const floatRef = useRef<HTMLSpanElement>(null);
  const replay = useCallback(() => {
    const root = floatRef.current;
    if (!root) return;
    // tắt rồi bật lại thuộc tính animation (CSS vẫn điều khiển – vd. dừng lơ lửng khi kéo); không gọi play()/cancel() của Web
    // Animations vì sau đó trình duyệt bỏ qua animation-play-state của CSS
    const els = [root, ...root.querySelectorAll<HTMLElement | SVGElement>(".badge3d-card, .badge3d-sweep")];
    for (const el of els) el.style.animation = "none";
    void root.offsetWidth;
    for (const el of els) el.style.animation = "";
  }, []);
  const { host, layer, handlers } = useDragSpin(() => (onSelect ? onSelect() : replay()));
  // font tải xong → vẽ lại để đo bề rộng chữ đúng font thật
  const [, setFontReady] = useState(0);
  useEffect(() => {
    let alive = true;
    void document.fonts?.ready.then(() => alive && setFontReady((n) => n + 1));
    return () => {
      alive = false;
    };
  }, []);
  const c = tier.colors;
  const fill = locked ? Math.min(1, Math.max(0, progress ?? 0)) : 1;
  // cạnh khiên: chưa mở khoá → xám
  const ec = locked ? { light: "#C9CED6", base: "#8C939E", dark: "#4A505A", rim: "#E3E6EA" } : c;
  // độ dày khiên: thành bên liền mạch – các dải nhỏ chạy dọc viền khiên, dựng vuông góc với mặt; sáng / tối theo hướng
  // của từng đoạn viền so với nguồn sáng phía trên bên trái (như cạnh huy chương kim loại)
  const thick = Math.max(6, Math.round(size * 0.11));
  const k = size / 240;
  const edge = useMemo(
    () =>
      outline(size >= 150 ? 48 : 32).map((e) => ({
        ...e,
        tone: mixHex(mixHex(ec.light, ec.base, 0.35), ec.dark, Math.min(0.9, Math.max(0.05, 0.5 - (e.nx * -0.45 + e.ny * -0.9) * 0.5))),
      })),
    [size, ec.light, ec.base, ec.dark],
  );
  const label = tx("Huy hiệu {hang} của {ten}: {cert}", {
    hang: tier.label ?? `${tier.name}${stepLabel(step, tier.steps) ? ` ${stepLabel(step, tier.steps)}` : ""}`,
    ten: player,
    cert: tier.cert_text,
  });
  return (
    <button
      ref={host}
      type="button"
      {...handlers}
      onPointerCancel={handlers.onPointerUp}
      className={`badge3d relative inline-block max-w-full ${quiet ? "badge3d-quiet" : ""} ${locked ? "badge3d-locked" : ""} ${unlock ? "badge3d-unlock" : ""} ${className}`}
      style={{ width: size, aspectRatio: "240 / 300", ["--glow" as string]: c.glow, ["--thick" as string]: `${thick}px` }}
      aria-label={`${locked ? tx("Chưa mở khoá ({n}%): {label}", { n: Math.round(fill * 100), label }) : label}. ${tx("Kéo hoặc dùng phím mũi tên để xoay, bấm để xem lại hiệu ứng.")}`}
      title={tx("Kéo để xoay · bấm để xem lại hiệu ứng")}
    >
      <Defs c={c} ids={ids} />
      {!locked && !quiet && <span className="badge3d-glow" aria-hidden />}
      <span className="badge3d-floor" aria-hidden />
      {unlock && <span className="badge3d-burst" style={{ color: c.glow }} aria-hidden />}
      <span ref={floatRef} className="badge3d-float absolute inset-0">
        <span ref={layer} className="badge3d-user absolute inset-0">
          <span className="badge3d-card absolute inset-0">
            {edge.map((e, i) => (
              <span
                key={i}
                className="badge3d-edge"
                style={{
                  left: e.x * k,
                  top: e.y * k,
                  width: e.len * k + 1,
                  height: thick,
                  marginLeft: -(e.len * k + 1) / 2,
                  marginTop: -thick / 2,
                  transform: `rotateZ(${e.deg}deg) rotateX(90deg)`,
                  background: `linear-gradient(${mixHex(ec.rim, e.tone, 0.45)}, ${e.tone} 22%, ${mixHex(e.tone, ec.dark, 0.35)} 50%, ${e.tone} 78%, ${mixHex(ec.rim, e.tone, 0.45)})`,
                }}
                aria-hidden
              />
            ))}
            <span className="badge3d-face">
              {/* chưa mở khoá: bản xám mờ + bản màu thật cắt từ đáy lên theo tiến độ, chung MỘT mặt (hai mặt 3D sát nhau làm
                  trình duyệt xếp lẫn trước / sau) */}
              <span className={`absolute inset-0 ${locked ? "badge3d-dim" : ""}`}>
                <Face tier={tier} step={step} player={player} ids={ids} />
              </span>
              {locked && fill > 0 && (
                <span className="absolute inset-0" style={{ clipPath: `inset(${((1 - fill) * 100).toFixed(1)}% 0 0 0)` }}>
                  <Face tier={tier} step={step} player={player} ids={ids} />
                  <span
                    className="badge3d-level"
                    style={{
                      top: `${((1 - fill) * 100).toFixed(1)}%`,
                      // vạch sáng vừa bề rộng khiên ở độ cao đó (viền ngoài ≈ thân trong + 12)
                      left: `${(((120 - (halfWidth((1 - fill) * 300) + 12)) / 240) * 100).toFixed(1)}%`,
                      right: `${(((120 - (halfWidth((1 - fill) * 300) + 12)) / 240) * 100).toFixed(1)}%`,
                      color: c.glow,
                    }}
                    aria-hidden
                  />
                </span>
              )}
            </span>
            <span className={`badge3d-face badge3d-back ${locked ? "badge3d-dim" : ""}`}>
              <Face tier={tier} step={step} player={player} ids={ids} back />
            </span>
          </span>
        </span>
        {!locked &&
          !quiet &&
          [
            [12, 18, 0],
            [86, 12, 0.8],
            [92, 62, 1.6],
            [6, 70, 2.3],
          ].map(([x, y, d], i) => (
            <span key={i} className="badge3d-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${2.6 + d}s`, color: c.rim }} aria-hidden>
              ✦
            </span>
          ))}
      </span>
    </button>
  );
}
