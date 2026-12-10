// "Chọn làn, chuyển làn đúng luật" (bài Đi đúng làn): đường nhìn từ trên xuống, xe chạy lên phía trên màn hình. Em bấm vào
// làn / phần đường cho xe của mình, rồi chọn các việc phải làm khi chuyển làn. Đáp án và lời giải CHỈ dựa trên Luật 36/2024/QH15
// (trích nguyên văn ở content/law36.ts, có test so từng chữ): Điều 10 khoản 1; Điều 13 khoản 2, 3; Điều 34 khoản 2 điểm a, b.
// Không dạy làn cho xe máy (xe cơ giới) ở đây – tuỳ báo hiệu từng tuyến đường.
import { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { LawQuote } from "@/components/LawQuote";
import { Button } from "@/components/ui";
import type { LawKey } from "@/content/law36";
import { VehicleSvg } from "@/vehicles3d/VehicleSvg";
import { answerFx } from "./fx/answerFx";
import { RoadProgress } from "./fx/RoadProgress";
import { useTx } from "@/i18n/tx";

interface PlaceRound {
  kind: "place";
  vehicle: "xe-dap" | "xe-dap-dien";
  name: string;
  /** Số làn cùng chiều có vạch phân làn; 0 = đường hai chiều không kẻ vạch (chọn nửa trái / nửa phải). */
  lanes: number;
  ask: string;
  good: string;
  bad: string;
  laws: LawKey[];
}
interface CheckRound {
  kind: "check";
  ask: string;
  opts: { t: string; ok: boolean }[];
  explain: string;
  laws: LawKey[];
}
type Round = PlaceRound | CheckRound;

export const LANE_ROUNDS: Round[] = [
  {
    kind: "place",
    vehicle: "xe-dap",
    name: "xe đạp",
    lanes: 2,
    ask: "Chiều đường của em có 2 làn, kẻ vạch phân làn. Em đi xe đạp – bấm vào làn em phải đi.",
    good: "Đúng! Xe đạp là xe thô sơ, phải đi trên làn bên phải trong cùng.",
    bad: "Chưa đúng. Xe đạp là xe thô sơ – trên một chiều đường có vạch phân làn, xe thô sơ phải đi làn bên phải trong cùng.",
    laws: ["D13_K3", "D34_K2_A"],
  },
  {
    kind: "place",
    vehicle: "xe-dap-dien",
    name: "xe đạp điện",
    lanes: 3,
    ask: "Đường rộng hơn: 3 làn cùng chiều. Em đi xe đạp điện – bấm vào làn em phải đi.",
    good: "Đúng! Xe đạp điện cũng là xe thô sơ (xe đạp máy), nên vẫn đi làn bên phải trong cùng – đường nhiều làn cũng vậy.",
    bad: "Chưa đúng. Luật xếp xe đạp điện vào nhóm xe thô sơ (xe đạp máy) – phải đi làn bên phải trong cùng, dù đường có mấy làn.",
    laws: ["D13_K3", "D34_K2_B"],
  },
  {
    kind: "place",
    vehicle: "xe-dap",
    name: "xe đạp",
    lanes: 0,
    ask: "Đường làng hai chiều, không kẻ vạch. Em đạp xe đi lên phía trên – bấm vào bên đường em phải đi.",
    good: "Đúng! Người tham gia giao thông phải đi bên phải theo chiều đi của mình.",
    bad: "Chưa đúng – đó là phía xe đi ngược chiều. Phải đi bên phải theo chiều đi của mình.",
    laws: ["D10_K1"],
  },
  {
    kind: "check",
    ask: "Trên đường nhiều làn cùng chiều có vạch phân làn, người điều khiển xe muốn chuyển làn phải làm gì? Chọn TẤT CẢ ý đúng.",
    opts: [
      { t: "Chỉ chuyển làn ở những nơi cho phép", ok: true },
      { t: "Cắt thẳng qua 2 làn một lần cho nhanh", ok: false },
      { t: "Có tín hiệu báo trước", ok: true },
      { t: "Sang tới làn mới rồi mới bật tín hiệu", ok: false },
      { t: "Quan sát, bảo đảm khoảng cách an toàn với xe phía trước, phía sau và hai bên", ok: true },
      { t: "Mỗi lần chỉ sang một làn liền kề", ok: true },
    ],
    explain:
      "Luật yêu cầu: chỉ chuyển ở nơi cho phép, mỗi lần chỉ sang một làn liền kề, có tín hiệu báo trước, quan sát bảo đảm khoảng cách an toàn rồi mới chuyển.",
    laws: ["D13_K2"],
  },
];

/** Đáp án đúng của lượt chọn làn: làn phải trong cùng (chỉ số lớn nhất); đường không vạch: nửa phải (1). */
export const rightIndex = (r: PlaceRound) => (r.lanes === 0 ? 1 : r.lanes - 1);

function Road({ r, pick, onPick, locked }: { r: PlaceRound; pick: number | null; onPick: (i: number) => void; locked: boolean }) {
  const tx = useTx("kienThuc");
  const n = r.lanes === 0 ? 2 : r.lanes;
  const W = 300;
  const x0 = 40;
  const lw = (W - 2 * x0) / n;
  const correct = rightIndex(r);
  return (
    <svg viewBox={`0 0 ${W} 300`} className="h-auto w-full max-w-xs" role="group" aria-label={tx("Mặt đường nhìn từ trên xuống, xe chạy lên phía trên")}>
      <rect width={W} height="300" rx="16" fill="#CFE8C4" />
      <rect x={x0 - 12} width="12" height="300" fill="#D9D4C7" />
      <rect x={W - x0} width="12" height="300" fill="#D9D4C7" />
      <rect x={x0} width={W - 2 * x0} height="300" fill="#4A5160" />
      {Array.from({ length: n - 1 }, (_, i) => (
        <line
          key={i}
          x1={x0 + lw * (i + 1)}
          x2={x0 + lw * (i + 1)}
          y1="0"
          y2="300"
          stroke={r.lanes === 0 ? "transparent" : "#fff"}
          strokeWidth="4"
          strokeDasharray="22 18"
        />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const cx = x0 + lw * (i + 0.5);
        // đường hai chiều: nửa trái là chiều ngược lại (mũi tên xuống)
        const up = r.lanes !== 0 || i === 1;
        const state = locked && pick === i ? (i === correct ? "ok" : "bad") : pick === i ? "pick" : "";
        return (
          <g key={i}>
            <rect
              x={x0 + lw * i + 2}
              y="2"
              width={lw - 4}
              height="296"
              rx="6"
              tabIndex={locked ? -1 : 0}
              role="button"
              aria-label={r.lanes === 0 ? (i === 0 ? tx("Bên trái đường") : tx("Bên phải đường")) : tx("Làn thứ {n} tính từ trái", { n: i + 1 })}
              aria-pressed={pick === i}
              onClick={() => !locked && onPick(i)}
              onKeyDown={(e) => !locked && (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))}
              fill={state === "ok" ? "#2BA84A55" : state === "bad" ? "#E5383B55" : state === "pick" ? "#FFC20E44" : "transparent"}
              stroke={state ? (state === "ok" ? "#2BA84A" : state === "bad" ? "#E5383B" : "#FFC20E") : "none"}
              strokeWidth="3"
              className={locked ? "" : "cursor-pointer hover:fill-white/10"}
            />
            <path d={up ? `M${cx} 60 l-12 18 h8 v26 h8 v-26 h8 z` : `M${cx} 104 l-12 -18 h8 v-26 h8 v26 h8 z`} fill="#fff" opacity=".55" pointerEvents="none" />
            {pick === i && (
              <g pointerEvents="none" transform={`translate(${cx} 210)`}>
                <ellipse rx="7" ry="14" cy="-22" fill="#1F2A44" />
                <ellipse rx="7" ry="14" cy="22" fill="#1F2A44" />
                <rect x="-3" y="-30" width="6" height="60" rx="3" fill="#FFC20E" />
                <rect x="-16" y="-14" width="32" height="5" rx="2.5" fill="#1F2A44" />
                <circle r="12" fill="#2E6FD8" stroke="#fff" strokeWidth="3" />
              </g>
            )}
          </g>
        );
      })}
      {r.lanes === 0 && (
        <line x1={W / 2} x2={W / 2} y1="0" y2="300" stroke="#fff" strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 10" pointerEvents="none" />
      )}
    </svg>
  );
}

export function LaneDrill() {
  const tx = useTx("kienThuc");
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [checks, setChecks] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [marks, setMarks] = useState<boolean[]>([]);
  const r = LANE_ROUNDS[i];

  const next = () => {
    setI(i + 1);
    setPick(null);
    setChecks([]);
    setLocked(false);
  };
  const reset = () => {
    next();
    setI(0);
    setScore(0);
    setMarks([]);
  };

  if (!r)
    return (
      <div className="grid gap-3 rounded-2xl border border-line bg-white p-5 text-center">
        <p className="text-xl font-bold">{tx("Em làm đúng {n}/{tong} câu.", { n: score, tong: LANE_ROUNDS.length })}</p>
        <Button variant="secondary" className="justify-self-center" onClick={reset}>
          <RotateCcw className="size-5" aria-hidden /> {tx("Làm lại")}
        </Button>
      </div>
    );

  const ok = r.kind === "place" ? pick === rightIndex(r) : r.opts.every((o, k) => o.ok === checks.includes(k));
  const confirm = (el?: Element) => {
    answerFx(ok, el);
    setLocked(true);
    setMarks((m) => [...m.slice(0, i), ok]);
    if (ok) setScore((s) => s + 1);
  };
  const last = i === LANE_ROUNDS.length - 1;

  return (
    <div className="grid gap-4">
      <RoadProgress current={i + 1} total={LANE_ROUNDS.length} marks={marks} />
      <div className={r.kind === "place" ? "grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" : "grid gap-4"}>
        {r.kind === "place" && (
          <div className="order-2 grid place-items-center rounded-2xl border border-line bg-cream p-3 md:order-1">
            <Road r={r} pick={pick} onPick={setPick} locked={locked} />
          </div>
        )}
        <div className="order-1 grid content-start gap-3 md:order-2">
          {r.kind === "place" && (
            <div className="flex items-center gap-3">
              <VehicleSvg id={r.vehicle} label={tx(r.name)} className="h-14 w-24 shrink-0" />
              <p className="font-bold">{tx("Em đang đi: {xe}", { xe: tx(r.name) })}</p>
            </div>
          )}
          <p className="text-lg font-bold">{tx(r.ask)}</p>
          {r.kind === "check" && (
            <ul className="grid gap-2">
              {r.opts.map((o, k) => {
                const on = checks.includes(k);
                const tone = locked
                  ? o.ok
                    ? "border-safe bg-safe-soft"
                    : on
                      ? "border-danger bg-danger-soft"
                      : "border-line"
                  : on
                    ? "border-ink bg-primary/30"
                    : "border-line";
                return (
                  <li key={o.t}>
                    <label className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 ${tone}`}>
                      <input
                        type="checkbox"
                        className="size-5 accent-[var(--color-ink)]"
                        checked={on}
                        disabled={locked}
                        onChange={() => setChecks((c) => (on ? c.filter((x) => x !== k) : [...c, k]))}
                      />
                      <span>{tx(o.t)}</span>
                      {locked &&
                        (o.ok ? (
                          <CheckCircle2 className="ml-auto size-5 shrink-0 text-safe-ink" aria-label={tx("ý đúng")} />
                        ) : (
                          on && <XCircle className="ml-auto size-5 shrink-0 text-danger-ink" aria-label={tx("ý sai")} />
                        ))}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
          {!locked ? (
            <Button
              className="justify-self-start"
              disabled={r.kind === "place" ? pick === null : checks.length === 0}
              onClick={(e) => confirm(e.currentTarget)}
            >
              {tx("Xác nhận")}
            </Button>
          ) : (
            <div className="grid gap-2" aria-live="polite">
              <p className={`flex gap-2 font-bold ${ok ? "text-safe-ink" : "text-danger-ink"}`}>
                {ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden /> : <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden />}
                {r.kind === "place" ? tx(ok ? r.good : r.bad) : `${ok ? tx("Đúng hết!") : tx("Chưa đủ.")} ${tx(r.explain)}`}
              </p>
              {r.laws.map((k) => (
                <LawQuote key={k} k={k} />
              ))}
              <Button className="justify-self-start" onClick={next}>
                {last ? tx("Xem kết quả") : tx("Câu tiếp")} <ArrowRight className="size-5" aria-hidden />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
