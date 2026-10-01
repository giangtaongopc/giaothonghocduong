import type { ReactNode } from "react";

// Linh vật "Bảo": bạn học sinh đội mũ bảo hiểm vàng, mặc áo phản quang.
// Vẽ bằng SVG thuần để nhẹ, không cần tải ảnh.

type Mood = "happy" | "smile" | "oops" | "think";

interface Props {
  mood?: Mood;
  wave?: boolean;
  className?: string;
  title?: string;
}

const INK = "#1F2A44";

export function Mascot({ mood = "smile", wave = false, className = "", title = "Bạn Bảo" }: Props) {
  return (
    <svg viewBox="0 0 200 240" className={className} role="img" aria-label={title}>
      <ellipse cx="100" cy="230" rx="54" ry="7" fill={INK} opacity="0.12" />

      {/* Thân: áo trắng + áo phản quang vàng */}
      <path d="M56 230 C56 184 72 164 100 164 C128 164 144 184 144 230 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M60 230 C60 196 68 176 86 168 L92 230 Z" fill="#FFC20E" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M140 230 C140 196 132 176 114 168 L108 230 Z" fill="#FFC20E" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 206 L90 206 M138 206 L110 206" stroke="#C9CED8" strokeWidth="6" />
      <path d="M94 168 L100 180 L106 168" fill="none" stroke={INK} strokeWidth="4" strokeLinejoin="round" />

      {/* Tay trái */}
      <path d="M64 190 C52 200 50 212 54 222" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="55" cy="224" r="8" fill="#FFD9B3" stroke={INK} strokeWidth="4" />

      {/* Tay phải vẫy */}
      <g style={{ transformOrigin: "138px 188px" }} className={wave ? "motion-safe:animate-wave" : ""}>
        <path d="M136 188 C150 178 158 162 160 148" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="161" cy="141" r="10" fill="#FFD9B3" stroke={INK} strokeWidth="4" />
      </g>

      {/* Đầu */}
      <circle cx="100" cy="110" r="54" fill="#FFD9B3" stroke={INK} strokeWidth="5" />

      {/* Quai mũ chữ V dưới cằm */}
      <path d="M50 102 Q58 156 100 166 Q142 156 150 102" fill="none" stroke={INK} strokeWidth="3.5" />

      {/* Mũ bảo hiểm */}
      <path
        d="M40 104 C38 58 66 32 100 32 C134 32 162 58 160 104 C140 92 60 92 40 104 Z"
        fill="#FFC20E"
        stroke={INK}
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M92 33 C90 50 90 76 92 95 L108 95 C110 76 110 50 108 33" fill="#fff" opacity="0.9" />
      <path d="M40 104 C60 92 140 92 160 104" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="70" cy="60" rx="10" ry="6" fill="#fff" opacity="0.55" transform="rotate(-30 70 60)" />

      {/* Má */}
      <circle cx="68" cy="140" r="8" fill="#FFB4A2" opacity="0.85" />
      <circle cx="132" cy="140" r="8" fill="#FFB4A2" opacity="0.85" />

      <Face mood={mood} />
    </svg>
  );
}

function Face({ mood }: { mood: Mood }) {
  switch (mood) {
    case "happy":
      return (
        <g stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M72 126 Q80 116 88 126" />
          <path d="M112 126 Q120 116 128 126" />
          <path d="M84 142 Q100 162 116 142 Z" fill={INK} />
          <path d="M92 152 Q100 158 108 152" stroke="#FF8A80" strokeWidth="4" />
        </g>
      );
    case "oops":
      return (
        <g>
          <circle cx="80" cy="124" r="6" fill={INK} />
          <circle cx="120" cy="124" r="6" fill={INK} />
          <path d="M70 110 L88 114 M130 110 L112 114" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="100" cy="150" rx="8" ry="10" fill={INK} />
        </g>
      );
    case "think":
      return (
        <g>
          <ellipse cx="80" cy="124" rx="6" ry="8" fill={INK} />
          <ellipse cx="120" cy="124" rx="6" ry="8" fill={INK} />
          <circle cx="82" cy="121" r="2" fill="#fff" />
          <circle cx="122" cy="121" r="2" fill="#fff" />
          <path d="M110 108 Q120 102 130 108" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M88 148 Q100 144 112 150" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx="80" cy="124" rx="7" ry="9" fill={INK} />
          <ellipse cx="120" cy="124" rx="7" ry="9" fill={INK} />
          <circle cx="82.5" cy="120.5" r="2.5" fill="#fff" />
          <circle cx="122.5" cy="120.5" r="2.5" fill="#fff" />
          <path d="M84 144 Q100 158 116 144" stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

/** Bóng thoại cạnh linh vật. */
export function SpeechBubble({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative rounded-2xl border-2 border-ink bg-white px-4 py-3 text-ink shadow-[var(--shadow-card)] ${className}`}>
      {children}
    </div>
  );
}
