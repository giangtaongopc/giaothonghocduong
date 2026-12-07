// "Tự tay đội mũ": hình nghiêng một bạn học sinh, em chỉnh 3 thứ – vành mũ cách lông mày mấy ngón tay, chỗ hai dây quai gặp
// nhau, quai cằm luồn được mấy ngón – rồi bấm "Thử va chạm". Đội đúng thì mũ nằm yên; sai thì mũ xô lệch / văng (tín hiệu
// trừu tượng, không vẽ thương tích). Tiêu chí lấy đúng các ý "Ghi nhớ nhanh" của bài học (content/lessons.ts, bài mu-bao-hiem).
import { useId, useState } from "react";
import { CheckCircle2, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui";
import { useDangerFx } from "@/components/fx/useDangerFx";
import { playSound } from "@/fx/sound";
import { fxActivityStart } from "@/fx/store";
import { useTx } from "@/i18n/tx";

const BROW_OPTS = [
  { v: 0, label: "Sụp che mắt" },
  { v: 1, label: "1 ngón tay" },
  { v: 2, label: "2 ngón tay" },
  { v: 3, label: "3 ngón tay" },
  { v: 4, label: "Ra sau gáy" },
] as const;
const STRAP_OPTS = [
  { v: 0, label: "Trùm lên tai" },
  { v: 1, label: "Ngay dưới dái tai" },
  { v: 2, label: "Sát xuống cằm" },
] as const;
const CHIN_OPTS = [
  { v: 0, label: "Không luồn được" },
  { v: 1, label: "1 ngón tay" },
  { v: 2, label: "2 ngón tay" },
  { v: 3, label: "3 ngón tay" },
  { v: 4, label: "Cả bàn tay" },
] as const;

interface Fit {
  brow: number;
  strap: number;
  chin: number;
}
const START: Fit = { brow: 4, strap: 0, chin: 4 };

/** Từng bước đúng/sai + lời giải thích (theo các ý ghi nhớ của bài học). */
export function judgeFit(f: Fit) {
  return [
    {
      ok: f.brow === 2,
      t: "Đội ngay ngắn",
      d:
        f.brow === 2
          ? "Vành mũ trước cách lông mày khoảng 2 ngón tay – mũ che được trán."
          : f.brow < 2
            ? "Mũ sụp xuống quá thấp, che tầm nhìn. Đẩy lên để vành trước cách lông mày khoảng 2 ngón tay."
            : "Mũ đẩy ra sau, trán bị hở. Kéo xuống để vành trước cách lông mày khoảng 2 ngón tay.",
    },
    {
      ok: f.strap === 1,
      t: "Quai chữ V",
      d: f.strap === 1 ? "Hai dây quai tạo hình chữ V ngay dưới dái tai." : "Chỉnh khoá trượt để hai dây quai gặp nhau ngay dưới dái tai, tạo hình chữ V.",
    },
    {
      ok: f.chin === 1 || f.chin === 2,
      t: "Cài quai vừa chặt",
      d:
        f.chin === 1 || f.chin === 2
          ? "Quai cằm vừa luồn 1–2 ngón tay: đủ chắc mà vẫn thoải mái."
          : f.chin === 0
            ? "Quai quá chặt, khó chịu. Nới ra cho vừa luồn 1–2 ngón tay."
            : "Quai lỏng – mũ dễ văng khi va chạm. Thắt lại cho vừa luồn 1–2 ngón tay.",
    },
  ];
}

// Hình nghiêng nhìn từ bên trái, mặt quay sang phải. Tâm đầu (200,185).
const CX = 200;
const CY = 185;
const BROW_Y = 168;
const rot = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const dx = x - CX;
  const dy = y - CY;
  return { x: CX + dx * Math.cos(a) - dy * Math.sin(a), y: CY + dx * Math.sin(a) + dy * Math.cos(a) };
};
const JUNCTION = [
  { x: 196, y: 200 },
  { x: 200, y: 240 },
  { x: 228, y: 268 },
];

function Figure({ f, crash }: { f: Fit; crash: "idle" | "ok" | "fail" }) {
  // 2 ngón tay = đội đúng (góc 0); mỗi ngón lệch xoay mũ: âm = ngửa ra sau (9°/ngón), dương = sụp xuống che mắt (12°/ngón)
  const tilt = (2 - f.brow) * (f.brow < 2 ? 12 : 9);
  const rim = rot(286, 152, tilt);
  const front = rot(262, 196, tilt);
  const back = rot(128, 214, tilt);
  const j = JUNCTION[f.strap];
  const chinLow = 284 + f.chin * 7;
  const loose = f.chin >= 3 || f.brow !== 2;
  const fly = crash === "fail" ? (loose ? "translate(-60px,-46px) rotate(-30deg)" : "translate(-16px,-10px) rotate(-12deg)") : "none";
  const clip = useId();
  const tx = useTx("muBaoHiem");
  return (
    <svg
      viewBox="40 40 330 300"
      className="h-auto w-full max-w-sm"
      role="img"
      aria-label={tx("Hình nghiêng bạn học sinh đội mũ bảo hiểm theo các mức em đã chọn")}
    >
      <defs>
        <clipPath id={clip}>
          <rect x="40" y="40" width="330" height="300" rx="20" />
        </clipPath>
      </defs>
      <rect x="40" y="40" width="330" height="300" rx="20" fill="#FFF8E1" />
      <g clipPath={`url(#${clip})`}>
        {/* cổ + vai */}
        <path d="M170 262 L176 300 Q150 312 104 330 L320 330 Q262 312 236 300 L236 262 Z" fill="#F2C9A0" />
        <path d="M96 340 Q120 304 176 298 L236 298 Q292 304 316 340 Z" fill="#2E6FD8" />
        {/* đầu */}
        <path
          d="M200 95 C258 95 290 135 292 178 L300 200 L290 206 L292 228 Q292 252 270 270 Q252 286 226 284 L196 280 Q138 274 118 226 Q104 186 122 140 Q146 95 200 95 Z"
          fill="#F7D4B0"
        />
        <path d="M122 214 Q104 150 140 116 Q190 80 246 104 Q278 120 286 150 Q250 128 214 134 Q190 150 178 196 Q150 196 122 214 Z" fill="#3B2A1E" />
        <ellipse cx="196" cy="214" rx="13" ry="22" fill="#EDBE92" />
        <circle cx="262" cy="186" r="5" fill="#1F2A44" />
        <path d="M248 168 Q262 162 276 168" stroke="#5B3A1E" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M262 246 Q272 250 280 245" stroke="#B5654A" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* quai + mũ: văng cùng nhau khi thử va chạm */}
        <g
          style={{ transform: fly, transformOrigin: `${CX}px ${CY}px`, transition: "transform 0.7s cubic-bezier(.3,1.4,.5,1)" }}
          className="motion-reduce:transition-none"
        >
          <path d={`M${front.x} ${front.y} L${j.x} ${j.y} L${back.x} ${back.y}`} stroke="#1F2A44" strokeWidth="4" fill="none" strokeLinejoin="round" />
          <path d={`M${j.x} ${j.y} Q${j.x + 30} ${chinLow + 8} 262 ${chinLow}`} stroke="#1F2A44" strokeWidth="4" fill="none" />
          <rect x={j.x - 6} y={j.y - 5} width="12" height="10" rx="2" fill="#FFC20E" stroke="#1F2A44" strokeWidth="2" />
          <circle cx="262" cy={chinLow} r="6" fill="#FFC20E" stroke="#1F2A44" strokeWidth="2" />
          <g transform={`rotate(${tilt} ${CX} ${CY})`}>
            <path d="M108 214 Q96 120 170 84 Q236 60 284 112 Q300 132 296 152 L118 220 Z" fill="#E5383B" stroke="#9E1B1E" strokeWidth="3" />
            <path d="M110 214 L296 152" stroke="#1F2A44" strokeWidth="7" strokeLinecap="round" />
            <path d="M150 104 Q200 80 252 98" stroke="#fff" strokeOpacity=".45" strokeWidth="8" strokeLinecap="round" fill="none" />
          </g>
        </g>
      </g>
      {/* khoảng cách vành mũ – lông mày (chỉ hiện khi vành còn trên lông mày) */}
      {crash === "idle" && rim.y < BROW_Y - 2 && (
        <g>
          <path d={`M300 ${rim.y} L310 ${rim.y} L310 ${BROW_Y} L300 ${BROW_Y}`} stroke="#2E6FD8" strokeWidth="2" fill="none" />
          <text x="314" y={(rim.y + BROW_Y) / 2 + 5} fontSize="14" fontWeight="700" fill="#2E6FD8">
            {tx("{n} ngón", { n: f.brow })}
          </text>
        </g>
      )}
      {crash === "ok" && (
        <text x="205" y="322" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">
          {tx("Mũ nằm yên!")}
        </text>
      )}
      {crash === "fail" && (
        <text x="205" y="322" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">
          {tx("Mũ bị xô lệch!")}
        </text>
      )}
    </svg>
  );
}

function Choice<T extends number>({
  label,
  opts,
  value,
  onPick,
  disabled,
}: {
  label: string;
  opts: readonly { v: T; label: string }[];
  value: number;
  onPick: (v: T) => void;
  disabled: boolean;
}) {
  const tx = useTx("muBaoHiem");
  return (
    <fieldset className="grid gap-2" disabled={disabled}>
      <legend className="mb-1 font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {opts.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onPick(o.v)}
            className={`min-h-11 rounded-full border-2 px-3 text-sm font-bold disabled:opacity-60 ${value === o.v ? "border-ink bg-primary" : "border-line bg-white"}`}
          >
            {tx(o.label)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function HelmetFit() {
  const tx = useTx("muBaoHiem");
  const [f, setF] = useState<Fit>(START);
  const [crash, setCrash] = useState<"idle" | "ok" | "fail">("idle");
  const result = judgeFit(f);
  const allOk = result.every((r) => r.ok);
  const set = (k: keyof Fit) => (v: number) => setF((x) => ({ ...x, [k]: v }));
  const danger = useDangerFx();
  const test = () => {
    fxActivityStart();
    setCrash(allOk ? "ok" : "fail");
    if (allOk) playSound("ui.correct");
    else danger.fire("crash", tx("Mũ đội chưa đúng nên bị xô lệch / văng ra"));
  };

  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div ref={danger.shakeRef} className="relative grid place-items-center overflow-hidden rounded-2xl border border-line bg-cream p-3">
        <Figure f={f} crash={crash} />
        {danger.overlay}
      </div>
      <div className="grid content-start gap-4">
        <Choice label={tx("1. Vành mũ trước cách lông mày")} opts={BROW_OPTS} value={f.brow} onPick={set("brow")} disabled={crash !== "idle"} />
        <Choice label={tx("2. Hai dây quai gặp nhau ở đâu?")} opts={STRAP_OPTS} value={f.strap} onPick={set("strap")} disabled={crash !== "idle"} />
        <Choice label={tx("3. Quai cằm luồn vừa")} opts={CHIN_OPTS} value={f.chin} onPick={set("chin")} disabled={crash !== "idle"} />
        {crash === "idle" ? (
          <Button className="justify-self-start" onClick={test}>
            <ShieldCheck className="size-5" aria-hidden /> {tx("Thử va chạm")}
          </Button>
        ) : (
          <div className="grid gap-3" aria-live="polite">
            <p className={`text-lg font-extrabold ${allOk ? "text-safe-ink" : "text-danger-ink"}`}>
              {allOk ? tx("Đội đúng cả 3 bước – mũ nằm yên trên đầu!") : tx("Chưa đúng – khi va chạm mũ không giữ được chắc trên đầu.")}
            </p>
            <ul className="grid gap-2">
              {result.map((r) => (
                <li key={r.t} className="flex gap-2">
                  {r.ok ? (
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-safe-ink" aria-hidden />
                  ) : (
                    <XCircle className="mt-0.5 size-5 shrink-0 text-danger-ink" aria-hidden />
                  )}
                  <span>
                    <b>{tx(r.t)}:</b> {tx(r.d)}
                  </span>
                </li>
              ))}
            </ul>
            <Button
              variant="secondary"
              className="justify-self-start"
              onClick={() => {
                danger.clear();
                setCrash("idle");
              }}
            >
              <RotateCcw className="size-5" aria-hidden /> {allOk ? tx("Chỉnh thử lại") : tx("Chỉnh lại")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
