// CÀI NÚT + KIỂM TRA TAY CẦM: hiện tên tay cầm, bố cục (chuẩn / không chuẩn), các thanh lái – ga – phanh nhảy theo tay;
// "Cài nút" hỏi lần lượt từng việc (SETUP_STEPS), tự nhận nút / trục / mũi tên vừa thao tác, lưu theo tên tay cầm.
import { useEffect, useRef, useState } from "react";
import { Gamepad2, RotateCcw, Settings2, SkipForward } from "lucide-react";
import { Button } from "@/components/ui";
import { detectBinding, firstGamepad, loadPadMap, readBinding, savePadMap, SETUP_STEPS, snapOf, STANDARD_MAP, type PadMap, type PadSnap } from "./gamepad";
import { useTx } from "@/i18n/tx";

interface Live {
  id: string;
  standard: boolean;
  steer: number;
  throttle: number;
  front: number;
  rear: number;
  pressed: string[];
}

const NAMES: Record<string, string> = {
  sigLeft: "xi nhan trái",
  sigRight: "xi nhan phải",
  sigOff: "tắt xi nhan",
  horn: "còi",
  engine: "nổ máy",
  gearUp: "tăng số",
  gearDown: "giảm số",
};

function Bar({ label, v, bipolar = false }: { label: string; v: number; bipolar?: boolean }) {
  const pct = Math.round(Math.abs(v) * 50 * (bipolar ? 1 : 2));
  return (
    <div className="grid grid-cols-[6rem_1fr] items-center gap-2 text-sm">
      <span>{label}</span>
      <span className="relative h-3 overflow-hidden rounded-full bg-line" aria-label={`${label}: ${Math.round(v * 100)}%`}>
        <span
          className="absolute inset-y-0 bg-primary"
          style={bipolar ? { left: v < 0 ? `${50 - pct}%` : "50%", width: `${pct}%` } : { left: 0, width: `${pct}%` }}
        />
      </span>
    </div>
  );
}

/** onMap: bảng gán đang dùng (null = bố cục chuẩn) – báo cho màn chơi. */
export function PadSetup({ onMap }: { onMap: (m: PadMap | null, id: string | null) => void }) {
  const tx = useTx("saHinh");
  const [live, setLive] = useState<Live | null>(null);
  const [map, setMap] = useState<PadMap | null>(null);
  const [step, setStep] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const rest = useRef<PadSnap | null>(null);
  const draft = useRef<PadMap>({});
  const padId = useRef<string | null>(null);
  const holdSince = useRef(0);
  const t0 = useRef(performance.now());

  // nạp bảng gán đã lưu khi nhận tay cầm
  useEffect(() => {
    if (!live) return;
    if (padId.current === live.id) return;
    padId.current = live.id;
    const saved = loadPadMap(live.id);
    setMap(saved);
    onMap(saved, live.id);
  }, [live, onMap]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = firstGamepad();
      if (!p) {
        setLive(null);
        if (performance.now() - t0.current > 6000) setHint(true);
        return;
      }
      setHint(false);
      const m = (step === null ? map : null) ?? STANDARD_MAP;
      const pressed = (Object.keys(NAMES) as (keyof typeof NAMES)[]).filter((a) => readBinding(p, m[a as keyof PadMap]) > 0.5).map((a) => NAMES[a]);
      setLive({
        id: p.id,
        standard: p.mapping === "standard",
        steer: readBinding(p, m.steer, true),
        throttle: readBinding(p, m.throttle),
        front: readBinding(p, m.frontBrake),
        rear: readBinding(p, m.rearBrake),
        pressed,
      });
      // bước cài nút: chờ thao tác giữ ổn định 0,25 s
      if (step !== null) {
        if (!rest.current) {
          rest.current = snapOf(p);
          return;
        }
        const used = Object.values(draft.current);
        const b = detectBinding(rest.current, snapOf(p), used);
        if (!b) {
          holdSince.current = 0;
          return;
        }
        if (!holdSince.current) holdSince.current = performance.now();
        if (performance.now() - holdSince.current < 250) return;
        draft.current = { ...draft.current, [SETUP_STEPS[step].action]: b };
        holdSince.current = 0;
        rest.current = null;
        next(step + 1);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });

  const waitRelease = useRef(0);
  const next = (k: number) => {
    if (k >= SETUP_STEPS.length) {
      const m = draft.current;
      setMap(m);
      setStep(null);
      if (padId.current) savePadMap(padId.current, m);
      onMap(m, padId.current);
      return;
    }
    // đợi người chơi thả tay rồi mới chụp trạng thái nghỉ của bước sau
    window.clearTimeout(waitRelease.current);
    setStep(null);
    waitRelease.current = window.setTimeout(() => {
      rest.current = null;
      setStep(k);
    }, 700);
  };
  const begin = () => {
    draft.current = {};
    rest.current = null;
    setStep(0);
  };
  const reset = () => {
    setMap(null);
    if (padId.current) savePadMap(padId.current, null);
    onMap(null, padId.current);
  };

  if (!live)
    return (
      <div className="grid max-w-md gap-2 rounded-xl bg-cream p-3 text-left text-sm">
        <p className="flex items-center gap-2 font-bold">
          <Gamepad2 className="size-5" aria-hidden /> {tx("Cắm tay cầm và bấm một nút bất kỳ (ví dụ nút A)…")}
        </p>
        {hint && (
          <ul className="list-disc pl-5 text-muted">
            <li>{tx("Trình duyệt chỉ nhận tay cầm sau khi bạn BẤM một nút trong lúc đang mở trang này.")}</li>
            <li>{tx("Dùng Chrome hoặc Edge; thử rút ra cắm lại, đổi cổng USB.")}</li>
            <li>{tx("Tay cầm có nút Home / chế độ: giữ nút Home khoảng 3 giây (hoặc theo hướng dẫn tay cầm) để chuyển chế độ X-input / PC.")}</li>
            <li>{tx("Điện thoại: tay cầm Bluetooth phải kết nối trong phần Cài đặt trước.")}</li>
          </ul>
        )}
      </div>
    );

  return (
    <div className="grid w-full max-w-md gap-2 rounded-xl bg-safe-soft p-3 text-left">
      <p className="font-bold text-safe-ink">
        {tx("Đã nhận tay cầm:")} <span className="font-normal">{live.id.slice(0, 60)}</span>
      </p>
      <p className="text-sm">
        {map
          ? tx("Đang dùng nút đã cài.")
          : live.standard
            ? tx("Bố cục chuẩn (Xbox / X-input) – chơi được ngay.")
            : tx("Tay cầm KHÔNG theo bố cục chuẩn – nên bấm “Cài nút” trước khi chơi.")}
      </p>
      {step !== null ? (
        <div className="grid gap-2 rounded-xl bg-white p-3">
          <p className="text-xs text-muted">{tx("Bước {a}/{b}", { a: step + 1, b: SETUP_STEPS.length })}</p>
          <p className="text-lg font-extrabold" aria-live="assertive">
            {tx(SETUP_STEPS[step].prompt)}
          </p>
          {SETUP_STEPS[step].optional && (
            <Button variant="ghost" onClick={() => next(step + 1)}>
              <SkipForward className="size-4" aria-hidden /> {tx("Bỏ qua bước này")}
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-1 rounded-xl bg-white p-3">
            <Bar label={tx("Lái")} v={live.steer} bipolar />
            <Bar label={tx("Ga")} v={live.throttle} />
            <Bar label={tx("Phanh trước")} v={live.front} />
            <Bar label={tx("Phanh sau")} v={live.rear} />
            <p className="text-xs text-muted">
              {tx("Đang bấm:")} {live.pressed.length ? live.pressed.map((x) => tx(x)).join(", ") : "–"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={begin}>
              <Settings2 className="size-4" aria-hidden /> {tx("Cài nút")}
            </Button>
            {map && (
              <Button variant="ghost" onClick={reset}>
                <RotateCcw className="size-4" aria-hidden /> {tx("Về bố cục chuẩn")}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
