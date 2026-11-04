// HUY HIỆU HÌNH KHIÊN: vẽ SVG theo bộ màu của hạng (quản trị sửa ở /admin/huy-hieu) – viền kim loại, thân khiên đổ dốc
// sáng → tối, ruy băng tên hạng + bậc, tên người chơi, dòng chứng nhận. Hiện lên: xoay 360° (mặt sau là biểu tượng lớn) →
// một vệt sáng loé qua → lơ lửng nhẹ, đổ bóng + hào quang theo màu hạng. Bấm vào để xem lại. Giảm chuyển động: đứng yên.
// SECURITY: tên / chữ in bằng phần tử <text> (React tự thoát ký tự) – không chèn HTML.
import { useId, useState } from "react";
import { BookOpen, Crown, Gem, HardHat, Route, Shield, Star, Trophy, type LucideIcon } from "lucide-react";
import { stepLabel, type BadgeColors, type BadgeIcon } from "@/lib/badgeApi";

const ICONS: Record<BadgeIcon, LucideIcon> = {
  shield: Shield,
  star: Star,
  book: BookOpen,
  road: Route,
  helmet: HardHat,
  trophy: Trophy,
  diamond: Gem,
  crown: Crown,
};

// khiên bo góc: viền ngoài + thân trong (cùng dáng, thu vào ~14 đơn vị)
const OUTER = "M120 6 C146 20 178 26 212 26 Q228 26 228 42 L228 138 C228 214 178 262 120 293 C62 262 12 214 12 138 L12 42 Q12 26 28 26 C62 26 94 20 120 6 Z";
const INNER = "M120 22 C143 34 172 40 202 40 Q214 40 214 52 L214 138 C214 205 170 248 120 277 C70 248 26 205 26 138 L26 52 Q26 40 38 40 C68 40 97 34 120 22 Z";

export interface BadgeView {
  name: string;
  icon: BadgeIcon;
  colors: BadgeColors;
  cert_text: string;
  steps: number;
}

/** Tách dòng chứng nhận thành tối đa 3 dòng – dòng dưới ngắn dần theo mũi khiên. */
const LINE_WIDTH = [27, 23, 16];
function wrap(text: string): string[] {
  const max = LINE_WIDTH.length;
  const out: string[] = [];
  let line = "";
  for (const w of text.trim().split(/\s+/)) {
    if (line && (line + " " + w).length > LINE_WIDTH[Math.min(out.length, max - 1)]) {
      out.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) out.push(line);
  if (out.length > max) {
    out.length = max;
    out[max - 1] = out[max - 1].replace(/\s*\S*$/, "") + "…";
  }
  return out;
}

function Face({ tier, step, player, ids, back }: { tier: BadgeView; step: number; player: string; ids: Record<string, string>; back?: boolean }) {
  const c = tier.colors;
  const Icon = ICONS[tier.icon] ?? Shield;
  const label = `${tier.name}${stepLabel(step, tier.steps) ? ` ${stepLabel(step, tier.steps)}` : ""}`.toUpperCase();
  const nm = player.trim().slice(0, 26) || "Tên của em";
  const nameSize = nm.length <= 12 ? 21 : nm.length <= 18 ? 17 : 14;
  const cert = wrap(tier.cert_text);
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
          <circle cx="120" cy="128" r="58" fill={c.dark} fillOpacity=".35" stroke={c.rim} strokeWidth="3" />
          <Icon x={84} y={92} width={72} height={72} color={c.rim} strokeWidth={1.6} />
          <text x="120" y="226" textAnchor="middle" fontSize="13" fontWeight="900" letterSpacing="2" fill={c.text} opacity=".9">
            THOÁT ĐIỂM MÙ
          </text>
          <text x="120" y="244" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1" fill={c.text} opacity=".75">
            AN TOÀN GIAO THÔNG HỌC ĐƯỜNG
          </text>
        </>
      ) : (
        <>
          {/* huy chương biểu tượng */}
          <circle cx="120" cy="84" r="31" fill={`url(#${ids.medal})`} stroke={c.rim} strokeWidth="3" />
          <circle cx="120" cy="84" r="25" fill="none" stroke={c.light} strokeOpacity=".5" strokeWidth="1" />
          <Icon x={101} y={65} width={38} height={38} color={c.rim} strokeWidth={2} />
          {/* bậc: số sao nhỏ */}
          {tier.steps > 1 && (
            <g>
              {Array.from({ length: tier.steps }, (_, i) => {
                const x = 120 + (i - (tier.steps - 1) / 2) * 15;
                return (
                  <path
                    key={i}
                    d="M0 -5 L1.5 -1.5 L5 -1.2 L2.3 1.1 L3.1 4.7 L0 2.8 L-3.1 4.7 L-2.3 1.1 L-5 -1.2 L-1.5 -1.5 Z"
                    transform={`translate(${x} 129)`}
                    fill={i < step ? c.rim : c.dark}
                    fillOpacity={i < step ? 1 : 0.45}
                  />
                );
              })}
            </g>
          )}
          {/* ruy băng tên hạng */}
          <path d="M0 150 L22 146 L22 182 L0 186 L9 168 Z" fill={c.dark} />
          <path d="M240 150 L218 146 L218 182 L240 186 L231 168 Z" fill={c.dark} />
          <path d="M16 142 L224 142 L224 178 L16 178 Z" fill={`url(#${ids.ribbon})`} stroke={c.rim} strokeOpacity=".8" strokeWidth="1.5" />
          <text
            x="120"
            y="167"
            textAnchor="middle"
            fontSize={label.length > 14 ? 15 : 18}
            fontWeight="900"
            letterSpacing="1.5"
            fill="#FFFFFF"
            stroke={c.dark}
            strokeWidth="3"
            paintOrder="stroke"
          >
            {label}
          </text>
          {/* tên người chơi */}
          <text x="120" y="205" textAnchor="middle" fontSize={nameSize} fontWeight="800" fill={c.text} style={{ filter: `drop-shadow(0 1px 0 ${c.dark}55)` }}>
            {nm}
          </text>
          <line x1="64" x2="176" y1="213" y2="213" stroke={c.text} strokeOpacity=".35" strokeWidth="1" />
          {cert.map((l, i) => (
            <text key={i} x="120" y={227 + i * 11} textAnchor="middle" fontSize="9.4" fontWeight="600" fill={c.text} opacity=".9">
              {l}
            </text>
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

export function BadgeShield({
  tier,
  step = 1,
  player,
  size = 240,
  locked = false,
  className = "",
}: {
  tier: BadgeView;
  step?: number;
  player: string;
  /** Chiều rộng (px); chiều cao = 1,25 × rộng. */
  size?: number;
  /** Chưa mở khoá: khiên xám, không hào quang. */
  locked?: boolean;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = Object.fromEntries(["rim", "body", "shine", "medal", "ribbon", "sweep", "clip"].map((k) => [k, `bd${uid}${k}`]));
  // bấm vào huy hiệu → đổi key → chạy lại hiệu ứng xoay + vệt sáng
  const [play, setPlay] = useState(0);
  const c = tier.colors;
  const label = `Huy hiệu ${tier.name}${stepLabel(step, tier.steps) ? ` ${stepLabel(step, tier.steps)}` : ""} của ${player}: ${tier.cert_text}`;
  return (
    <button
      type="button"
      onClick={() => setPlay((p) => p + 1)}
      className={`badge3d relative inline-block max-w-full ${locked ? "grayscale opacity-60" : ""} ${className}`}
      style={{ width: size, aspectRatio: "240 / 300", ["--glow" as string]: c.glow }}
      aria-label={locked ? `Chưa mở khoá: ${label}` : label}
      title="Bấm để xem lại hiệu ứng"
    >
      <Defs c={c} ids={ids} />
      {!locked && <span className="badge3d-glow" aria-hidden />}
      <span className="badge3d-floor" aria-hidden />
      <span key={play} className="badge3d-float absolute inset-0">
        <span className="badge3d-card absolute inset-0">
          <span className="badge3d-face">
            <Face tier={tier} step={step} player={player} ids={ids} />
          </span>
          <span className="badge3d-face badge3d-back">
            <Face tier={tier} step={step} player={player} ids={ids} back />
          </span>
        </span>
        {!locked &&
          [
            [12, 18, 0],
            [86, 12, 0.8],
            [92, 62, 1.6],
            [6, 70, 2.3],
          ].map(([x, y, d], i) => (
            <span key={i} className="badge3d-spark" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${1.6 + d}s`, color: c.rim }} aria-hidden>
              ✦
            </span>
          ))}
      </span>
    </button>
  );
}
