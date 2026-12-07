// "Soi nhãn mũ": mỗi lượt một chiếc mũ với nhãn MINH HOẠ (tên công ty, số chứng nhận là giả – không phải sản phẩm thật).
// Học sinh chọn: nhãn có đủ nội dung bắt buộc và dấu hợp quy CR theo QCVN 2:2021/BKHCN (mục 2.3.1, 2.3.2) hay chưa.
// Lưu ý dạy đúng mức: đủ nhãn + dấu CR là điều kiện để mũ được lưu thông (mục 3.1) – không thay cho thử nghiệm chất lượng.
import { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui";
import { HELMET_STD } from "@/content/helmet";
import { LABEL_SAMPLE, missingItems, type LabelItem } from "@/content/helmetLabels";
import { useLearn } from "@/learn/store";
import { CrMark } from "./CrMark";
import { useTx } from "@/i18n/tx";

const LINE_OF: Record<LabelItem, string> = Object.fromEntries(HELMET_STD.QCVN2_2_3_1.lines.slice(1).map((l) => [l.slice(0, l.indexOf(")")), l])) as Record<
  LabelItem,
  string
>;

export function LabelCheck() {
  const tx = useTx("muBaoHiem");
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<"du" | "thieu" | null>(null);
  const [right, setRight] = useState(0);
  const ROUNDS = useLearn().helmets;
  const round = ROUNDS[i % Math.max(1, ROUNDS.length)];
  const miss = round ? missingItems(round) : [];
  const ok = miss.length === 0 && !!round?.cr;
  const done = i >= ROUNDS.length;

  const choose = (v: "du" | "thieu") => {
    if (pick) return;
    setPick(v);
    if ((v === "du") === ok) setRight((x) => x + 1);
  };

  if (done)
    return (
      <div className="grid gap-3 rounded-2xl border border-line bg-white p-5 text-center">
        <p className="text-xl font-bold">{tx("Em soi đúng {dung}/{tong} chiếc mũ.", { dung: right, tong: ROUNDS.length })}</p>
        <Button
          variant="secondary"
          className="justify-self-center"
          onClick={() => {
            setI(0);
            setPick(null);
            setRight(0);
          }}
        >
          <RotateCcw className="size-5" aria-hidden /> {tx("Soi lại")}
        </Button>
      </div>
    );

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
      <div className="relative rounded-2xl border border-line bg-cream p-4">
        <p className="mb-2 text-sm font-bold text-muted">
          {tx(round.title)} – {tx("nhãn dán mặt trong mũ")} <span className="font-normal">({tx("minh hoạ")})</span>
        </p>
        <div className="flex gap-3 rounded-xl border-2 border-dashed border-ink/40 bg-white p-3" style={{ borderTopColor: round.color }}>
          <ul className="grid flex-1 gap-1 text-sm">
            {round.items.map((it) => (
              <li key={it}>{tx((it === "a" && round.overrideA) || LABEL_SAMPLE[it])}</li>
            ))}
          </ul>
          {round.cr && <CrMark size={56} org="TCCN-MH" cert={tx("Số 0000/CN")} className="shrink-0 text-ink" />}
        </div>
      </div>
      <div className="grid content-start gap-3">
        <p className="text-lg font-bold">{tx("Nhãn mũ này có đủ nội dung bắt buộc và dấu hợp quy CR theo QCVN 2:2021/BKHCN không?")}</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant={pick === "du" ? "dark" : "secondary"} onClick={() => choose("du")} disabled={!!pick}>
            {tx("Đủ")}
          </Button>
          <Button variant={pick === "thieu" ? "dark" : "secondary"} onClick={() => choose("thieu")} disabled={!!pick}>
            {tx("Còn thiếu")}
          </Button>
        </div>
        {pick && (
          <div
            className={`grid gap-2 rounded-2xl border p-3 text-sm ${(pick === "du") === ok ? "border-safe/40 bg-safe-soft" : "border-danger/40 bg-danger-soft"}`}
            aria-live="polite"
          >
            <p className="flex items-center gap-2 font-bold">
              {(pick === "du") === ok ? <CheckCircle2 className="size-5 text-safe" aria-hidden /> : <XCircle className="size-5 text-danger" aria-hidden />}
              {ok ? tx("Nhãn đủ nội dung bắt buộc và có dấu CR.") : tx("Nhãn còn thiếu:")}
            </p>
            {!ok && (
              <ul className="grid list-disc gap-1 pl-5">
                {!round.cr && <li>{tx("Dấu hợp quy CR (QCVN 2:2021 mục 2.3.2)")}</li>}
                {miss.map((m) => (
                  <li key={m}>
                    <i>“{tx(LINE_OF[m])}”</i>
                    {m === "a" && round.overrideA ? tx(" – nhãn ghi “{ghi}”, không phải tên hàng quy định", { ghi: tx(round.overrideA) }) : ""}
                  </li>
                ))}
              </ul>
            )}
            <Button
              onClick={() => {
                setPick(null);
                setI(i + 1);
              }}
            >
              {i + 1 < ROUNDS.length ? tx("Mũ tiếp") : tx("Xem kết quả")} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
