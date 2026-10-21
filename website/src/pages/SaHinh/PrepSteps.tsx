// QUY TRÌNH THI – trước khi lên xe (đặc tả nâng cấp mục 6, bước 1–3), GỘN MỘT MÀN (người dùng góp ý 22/10: kéo thả,
// nhiều màn là rườm rà): loa gọi thí sinh + 4 nút bấm: đội mũ, cài quai, chỉnh gương trái, chỉnh gương phải.
// Chưa đội mũ + cài quai thì không lên xe được (lỗi 4.2 không thể xảy ra); bỏ chỉnh gương → −5 (3.1, chấm lúc lăn bánh).
// Làm quen / Luyện tập: có "Bỏ qua chuẩn bị".
import { useEffect, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import { Button } from "@/components/ui";
import { hasVietnameseVoice, speak } from "@/game/sahinh/voice";

const ITEMS = [
  { id: "mu", label: "Đội mũ bảo hiểm" },
  { id: "quai", label: "Cài quai mũ" },
  { id: "guongTrai", label: "Chỉnh gương trái" },
  { id: "guongPhai", label: "Chỉnh gương phải" },
] as const;
type ItemId = (typeof ITEMS)[number]["id"];

const Head = ({ helmet, strap }: { helmet: boolean; strap: boolean }) => (
  <svg viewBox="0 0 100 100" className="size-20" aria-hidden>
    <circle cx="50" cy="58" r="26" fill="#F2C9A0" />
    <circle cx="41" cy="58" r="3" fill="#1F2937" />
    <circle cx="59" cy="58" r="3" fill="#1F2937" />
    {helmet && <path d="M20 56 a30 30 0 0 1 60 0 z" fill="#E63946" stroke="#1F2937" strokeWidth="3" />}
    {helmet && <path d={strap ? "M24 58 Q50 98 76 58" : "M24 58 L26 84 M76 58 L74 84"} fill="none" stroke="#1F2937" strokeWidth="3" />}
  </svg>
);

/** Gương chiếu hậu nhỏ: lệch khi chưa chỉnh, thẳng + dấu ✓ khi đã chỉnh */
const MiniMirror = ({ side, done }: { side: "trái" | "phải"; done: boolean }) => (
  <span className="grid justify-items-center gap-0.5 text-[11px] font-bold">
    <span
      className={`grid size-10 place-items-center rounded-full border-[3px] bg-gradient-to-b from-sky-200 to-slate-400 transition-transform duration-500 ${done ? "border-safe" : "border-ink"}`}
      style={{ transform: done ? "rotate(0deg)" : `rotate(${side === "trái" ? -30 : 30}deg)` }}
    >
      {done && <Check className="size-5 text-ink" aria-hidden />}
    </span>
    <span className={done ? "text-safe-ink" : "text-muted"}>Gương {side}</span>
  </span>
);

export function PrepSteps({
  strict,
  muted,
  sbd,
  onRide,
  onSkipAll,
}: {
  /** Thi thật: không có "Bỏ qua chuẩn bị" */
  strict: boolean;
  muted: boolean;
  sbd: { so: string; xe: number };
  /** Lên xe – mirrors: đã chỉnh cả hai gương */
  onRide: (mirrors: boolean) => void;
  onSkipAll: () => void;
}) {
  const [done, setDone] = useState<Record<ItemId, boolean>>({ mu: false, quai: false, guongTrai: false, guongPhai: false });
  const call = `Mời thí sinh số báo danh ${sbd.so}, vào xe số ${sbd.xe}.`;
  const helmetOk = done.mu && done.quai;

  useEffect(() => {
    speak(call, muted);
  }, [call, muted]);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-3">
      <div className="flex w-full items-center gap-3 rounded-2xl bg-ink p-4 text-left text-white">
        <Volume2 className="size-6 shrink-0" aria-hidden />
        <div>
          <p className="text-lg font-extrabold">{call}</p>
          {!hasVietnameseVoice() && <p className="text-xs opacity-70">Máy này không có giọng đọc tiếng Việt – lời loa hiện bằng chữ.</p>}
        </div>
      </div>
      <h2 className="text-xl">Chuẩn bị trước khi lên xe</h2>
      <div className="flex w-full items-center gap-3">
        <div className="grid justify-items-center gap-1">
          <Head helmet={done.mu} strap={done.quai} />
          <div className="flex gap-2" aria-hidden>
            <MiniMirror side="trái" done={done.guongTrai} />
            <MiniMirror side="phải" done={done.guongPhai} />
          </div>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2">
          {ITEMS.map((it) => {
            const locked = it.id === "quai" && !done.mu;
            return (
              <button
                key={it.id}
                type="button"
                disabled={locked || done[it.id]}
                onClick={() => setDone((d) => ({ ...d, [it.id]: true }))}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-3 py-2 font-bold ${
                  done[it.id] ? "border-safe bg-safe-soft text-safe-ink" : "border-ink bg-white disabled:opacity-40"
                }`}
              >
                {done[it.id] && <Check className="size-5" aria-hidden />}
                {it.label}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-sm text-muted">
        Lên xe rồi: nổ máy, ngoái đầu nhìn phía sau trái + phải (xe đứng yên, giữ nút lái trái rồi phải), bật xi nhan trái – làm theo thứ tự nào
        cũng được. Loa "Bắt đầu" thì tắt xi nhan, vào số 3, xuất phát. Không chỉnh gương: −5 điểm.
      </p>
      <Button size="lg" disabled={!helmetOk} onClick={() => onRide(done.guongTrai && done.guongPhai)}>
        {helmetOk ? "Lên xe" : "Đội mũ và cài quai trước"}
      </Button>
      {!strict && (
        <button type="button" onClick={onSkipAll} className="text-sm font-bold underline underline-offset-4">
          Bỏ qua chuẩn bị – vào chạy luôn (không chấm các bước chuẩn bị)
        </button>
      )}
    </div>
  );
}
