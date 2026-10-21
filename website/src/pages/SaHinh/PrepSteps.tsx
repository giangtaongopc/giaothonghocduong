// QUY TRÌNH THI – các bước trước khi lên xe (đặc tả nâng cấp mục 6, bước 1–3): gọi thí sinh → trang bị (kéo mũ lên đầu,
// kéo khoá cài quai) → chỉnh hai gương. Thi thật: bắt buộc, chưa đội mũ + cài quai thì không lên xe được (lỗi 4.2 không
// thể xảy ra trong trò chơi); bỏ chỉnh gương → −5 (3.1, chấm lúc xe lăn bánh). Làm quen / Luyện tập: có "Bỏ qua chuẩn bị".
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Volume2 } from "lucide-react";
import { Button } from "@/components/ui";
import { hasVietnameseVoice, speak } from "@/game/sahinh/voice";

export type PrepStep = "goi" | "trangbi" | "guong";

/** Kéo `item` thả vào `target` (chuột / ngón tay). Có nút bấm thay cho người không kéo được (bàn phím, trình đọc màn hình). */
function DragTo({ item, target, label, done, onDone }: { item: ReactNode; target: ReactNode; label: string; done: boolean; onDone: () => void }) {
  const itemRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [over, setOver] = useState(false);

  const hit = () => {
    const a = itemRef.current?.getBoundingClientRect();
    const b = targetRef.current?.getBoundingClientRect();
    if (!a || !b) return false;
    const cx = a.left + a.width / 2;
    const cy = a.top + a.height / 2;
    return cx > b.left && cx < b.right && cy > b.top && cy < b.bottom;
  };

  return (
    <div className="relative flex h-44 w-full max-w-sm items-center justify-between rounded-2xl bg-white p-4">
      <div
        ref={targetRef}
        className={`grid size-32 place-items-center rounded-full border-4 border-dashed ${done ? "border-safe bg-safe-soft" : over ? "border-primary bg-primary-soft" : "border-line"}`}
      >
        {target}
      </div>
      {!done && (
        <div
          ref={itemRef}
          role="img"
          aria-label={label}
          className="grid size-20 cursor-grab touch-none select-none place-items-center rounded-2xl bg-cream shadow-lg active:cursor-grabbing"
          style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
            setOver(hit());
          }}
          onPointerUp={() => {
            drag.current = null;
            if (hit()) onDone();
            else setPos({ x: 0, y: 0 });
            setOver(false);
          }}
        >
          {item}
        </div>
      )}
      {done && (
        <span className="flex items-center gap-1 font-bold text-safe-ink">
          <Check className="size-5" aria-hidden /> Xong
        </span>
      )}
      {!done && (
        <button type="button" onClick={onDone} className="absolute bottom-1 right-3 text-xs text-muted underline">
          {label} (bấm)
        </button>
      )}
    </div>
  );
}

const Head = ({ helmet, strap }: { helmet: boolean; strap: boolean }) => (
  <svg viewBox="0 0 100 100" className="size-24" aria-hidden>
    <circle cx="50" cy="58" r="26" fill="#F2C9A0" />
    <circle cx="41" cy="58" r="3" fill="#1F2937" />
    <circle cx="59" cy="58" r="3" fill="#1F2937" />
    {helmet && <path d="M20 56 a30 30 0 0 1 60 0 z" fill="#E63946" stroke="#1F2937" strokeWidth="3" />}
    {helmet && <path d={strap ? "M24 58 Q50 98 76 58" : "M24 58 L26 84 M76 58 L74 84"} fill="none" stroke="#1F2937" strokeWidth="3" />}
  </svg>
);

const Helmet = () => (
  <svg viewBox="0 0 100 70" className="size-16" aria-hidden>
    <path d="M10 60 a40 40 0 0 1 80 0 z" fill="#E63946" stroke="#1F2937" strokeWidth="4" />
    <rect x="58" y="36" width="30" height="10" rx="4" fill="#9CA3AF" />
  </svg>
);

const Buckle = () => (
  <svg viewBox="0 0 60 40" className="size-14" aria-hidden>
    <rect x="6" y="10" width="30" height="20" rx="5" fill="#1F2937" />
    <rect x="34" y="16" width="20" height="8" rx="2" fill="#6B7280" />
  </svg>
);

function Mirror({ side, done, onClick }: { side: "trái" | "phải"; done: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={done}
      className={`grid gap-2 rounded-2xl border-2 p-3 text-center font-bold ${done ? "border-safe bg-safe-soft text-safe-ink" : "border-line bg-white"}`}
    >
      <span
        className="mx-auto grid size-24 place-items-center rounded-full border-4 border-ink bg-gradient-to-b from-sky-200 to-slate-400 transition-transform duration-500"
        style={{ transform: done ? "rotate(0deg)" : `rotate(${side === "trái" ? -28 : 28}deg)` }}
      >
        {done ? <Check className="size-8 text-ink" aria-hidden /> : <span className="text-xs text-ink">lệch</span>}
      </span>
      {done ? `Gương ${side}: đã chỉnh` : `Chỉnh gương ${side}`}
    </button>
  );
}

export function PrepSteps({
  step,
  setStep,
  strict,
  muted,
  sbd,
  onRide,
  onSkipAll,
}: {
  step: PrepStep;
  setStep: (s: PrepStep) => void;
  /** Thi thật: bắt buộc, không có "Bỏ qua chuẩn bị" */
  strict: boolean;
  muted: boolean;
  sbd: { so: string; xe: number };
  /** Lên xe – mirrors: đã chỉnh cả hai gương */
  onRide: (mirrors: boolean) => void;
  onSkipAll: () => void;
}) {
  const [helmet, setHelmet] = useState(false);
  const [strap, setStrap] = useState(false);
  const [mirror, setMirror] = useState({ left: false, right: false });
  const call = `Mời thí sinh số báo danh ${sbd.so}, vào xe số ${sbd.xe}.`;

  useEffect(() => {
    if (step === "goi") speak(call, muted);
  }, [step, call, muted]);

  return (
    <div className="grid w-full max-w-lg justify-items-center gap-4">
      <p className="text-sm font-bold uppercase tracking-wide text-muted">
        Quy trình thi · bước {step === "goi" ? 1 : step === "trangbi" ? 2 : 3} / 3 trước khi lên xe
      </p>

      {step === "goi" && (
        <>
          <div className="grid w-full gap-2 rounded-2xl bg-ink p-5 text-white">
            <span className="flex items-center gap-2 text-sm opacity-80">
              <Volume2 className="size-4" aria-hidden /> Loa trung tâm sát hạch
            </span>
            <p className="text-2xl font-extrabold">{call}</p>
            {!hasVietnameseVoice() && <p className="text-xs opacity-70">Máy này không có giọng đọc tiếng Việt – lời loa hiện bằng chữ.</p>}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="lg" onClick={() => setStep("trangbi")}>
              Vào vị trí
            </Button>
            <Button size="lg" variant="secondary" onClick={() => speak(call, muted)}>
              Nghe lại
            </Button>
          </div>
        </>
      )}

      {step === "trangbi" && (
        <>
          <h2 className="text-xl">Trang bị: đội mũ bảo hiểm và cài quai</h2>
          <div className="grid w-full place-items-center">
            <Head helmet={helmet} strap={strap} />
          </div>
          {!helmet ? (
            <DragTo label="Kéo mũ bảo hiểm lên đầu" item={<Helmet />} target={<span className="text-sm font-bold text-muted">Thả mũ vào đây</span>} done={helmet} onDone={() => setHelmet(true)} />
          ) : (
            <DragTo label="Kéo khoá quai cài vào chốt" item={<Buckle />} target={<span className="text-sm font-bold text-muted">Chốt cài quai</span>} done={strap} onDone={() => setStrap(true)} />
          )}
          <Button size="lg" disabled={!helmet || !strap} onClick={() => setStep("guong")}>
            {helmet && strap ? "Tiếp: chỉnh gương" : "Đội mũ và cài quai trước"}
          </Button>
        </>
      )}

      {step === "guong" && (
        <>
          <h2 className="text-xl">Ngồi lên xe, chỉnh hai gương chiếu hậu</h2>
          <p className="text-sm text-muted">Chỉnh để nhìn thấy phía sau bên trái và bên phải. Không chỉnh gương trước khi xuất phát bị trừ 5 điểm.</p>
          <div className="grid w-full grid-cols-2 gap-3">
            <Mirror side="trái" done={mirror.left} onClick={() => setMirror((m) => ({ ...m, left: true }))} />
            <Mirror side="phải" done={mirror.right} onClick={() => setMirror((m) => ({ ...m, right: true }))} />
          </div>
          <div className="rounded-2xl bg-white p-3 text-left text-sm">
            <strong>Lên xe rồi:</strong> nổ máy → ngoái đầu nhìn phía sau bên trái và bên phải (xe đứng yên, giữ nút / phím lái trái rồi phải) → bật xi nhan trái →
            chờ loa "Bắt đầu" → tắt xi nhan → vào số 3, xuất phát.
          </div>
          <Button size="lg" onClick={() => onRide(mirror.left && mirror.right)}>
            Lên xe
          </Button>
        </>
      )}

      {!strict && (
        <button type="button" onClick={onSkipAll} className="text-sm font-bold underline underline-offset-4">
          Bỏ qua chuẩn bị – vào chạy luôn (không chấm các bước chuẩn bị)
        </button>
      )}
    </div>
  );
}
