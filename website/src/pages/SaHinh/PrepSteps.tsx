// QUY TRÌNH THI – trước khi lên xe (đặc tả nâng cấp mục 6, bước 1–3), GỘN MỘT MÀN (người dùng góp ý 22/10: kéo thả,
// nhiều màn là rườm rà): loa gọi thí sinh + 4 nút bấm: đội mũ, cài quai, chỉnh gương trái, chỉnh gương phải.
// Chưa đội mũ + cài quai thì không lên xe được (lỗi 4.2 không thể xảy ra); bỏ chỉnh gương → −5 (3.1, chấm lúc lăn bánh).
// Làm quen / Luyện tập: có "Bỏ qua chuẩn bị".
import { useEffect, useState } from "react";
import { Check, Volume2 } from "lucide-react";
import { Button } from "@/components/ui";
import { hasVietnameseVoice, speak } from "@/game/sahinh/voice";
import { useTx } from "@/i18n/tx";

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

/** Tay lái + hai gương chiếu hậu kiểu xe số (gương bầu dục trên cần): chưa chỉnh thì gương lệch, đã chỉnh thì thẳng + ✓ */
const Mirrors = ({ left, right }: { left: boolean; right: boolean }) => {
  const glass = (cx: number, done: boolean, tilt: number) => (
    <g transform={`rotate(${done ? 0 : tilt} ${cx} 22)`} style={{ transition: "transform .5s" }}>
      <ellipse cx={cx} cy="22" rx="17" ry="12" fill="#1F2937" />
      <ellipse cx={cx} cy="22" rx="14" ry="9.5" fill="url(#kinh)" />
      {done && <path d={`M${cx - 6} 22 l4 4 l8 -8`} fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />}
    </g>
  );
  return (
    <svg viewBox="0 0 160 70" className="w-40" aria-hidden>
      <defs>
        <linearGradient id="kinh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E0F2FE" />
          <stop offset="1" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      {/* cần gương */}
      <path d="M50 58 L36 30" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M110 58 L124 30" stroke="#1F2937" strokeWidth="3.5" strokeLinecap="round" />
      {/* tay lái + đầu đèn đỏ */}
      <path d="M14 62 Q80 50 146 62" stroke="#1F2937" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="62" y="52" width="36" height="16" rx="6" fill="#E63946" />
      {glass(32, left, -28)}
      {glass(128, right, 28)}
    </svg>
  );
};

export function PrepSteps({
  strict,
  muted,
  sbd,
  onRide,
  onSkipAll,
  onChange,
}: {
  /** Thi thật: không có "Bỏ qua chuẩn bị" */
  strict: boolean;
  muted: boolean;
  sbd: { so: string; xe: number };
  /** Lên xe – mirrors: đã chỉnh cả hai gương */
  onRide: (mirrors: boolean) => void;
  onSkipAll: () => void;
  /** Báo từng bước trang bị (cảnh 3D làm hoạt ảnh: đội mũ, cài quai, chỉnh gương) */
  onChange?: (done: Record<ItemId, boolean>) => void;
}) {
  const [done, setDone] = useState<Record<ItemId, boolean>>({ mu: false, quai: false, guongTrai: false, guongPhai: false });
  const tx = useTx("saHinh");
  const call = `Mời thí sinh số báo danh ${sbd.so}, vào xe số ${sbd.xe}.`;
  const helmetOk = done.mu && done.quai;

  useEffect(() => {
    speak(call, muted);
  }, [call, muted]);
  useEffect(() => {
    onChange?.(done);
  }, [done, onChange]);

  return (
    <div className="grid w-full max-w-xl justify-items-center gap-3">
      <div className="flex w-full items-center gap-3 rounded-2xl bg-ink p-4 text-left text-white">
        <Volume2 className="size-6 shrink-0" aria-hidden />
        <div>
          <p className="text-lg font-extrabold">{tx("Mời thí sinh số báo danh {so}, vào xe số {xe}.", { so: sbd.so, xe: sbd.xe })}</p>
          {!hasVietnameseVoice() && <p className="text-xs opacity-70">{tx("Máy này không có giọng đọc tiếng Việt – lời loa hiện bằng chữ.")}</p>}
        </div>
      </div>
      <h2 className="text-xl">{tx("Chuẩn bị trước khi lên xe")}</h2>
      <div className="flex w-full items-center gap-3">
        <div className="grid justify-items-center gap-1">
          <Head helmet={done.mu} strap={done.quai} />
          <Mirrors left={done.guongTrai} right={done.guongPhai} />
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
                {tx(it.label)}
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-sm text-muted">
        {tx(
          "Lên xe rồi: nổ máy, ngoái đầu nhìn phía sau trái + phải (xe đứng yên, giữ nút lái trái rồi phải), bật xi nhan trái – làm theo thứ tự nào cũng được. Loa “Bắt đầu” thì tắt xi nhan, vào số 3, xuất phát. Không chỉnh gương: −5 điểm.",
        )}
      </p>
      <Button size="lg" disabled={!helmetOk} onClick={() => onRide(done.guongTrai && done.guongPhai)}>
        {helmetOk ? tx("Lên xe") : tx("Đội mũ và cài quai trước")}
      </Button>
      {!strict && (
        <button type="button" onClick={onSkipAll} className="text-sm font-bold underline underline-offset-4">
          {tx("Bỏ qua chuẩn bị – vào chạy luôn (không chấm các bước chuẩn bị)")}
        </button>
      )}
    </div>
  );
}
