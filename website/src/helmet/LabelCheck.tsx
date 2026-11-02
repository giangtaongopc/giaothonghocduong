// "Soi nhãn mũ": mỗi lượt một chiếc mũ với nhãn MINH HOẠ (tên công ty, số chứng nhận là giả – không phải sản phẩm thật).
// Học sinh chọn: nhãn có đủ nội dung bắt buộc và dấu hợp quy CR theo QCVN 2:2021/BKHCN (mục 2.3.1, 2.3.2) hay chưa.
// Lưu ý dạy đúng mức: đủ nhãn + dấu CR là điều kiện để mũ được lưu thông (mục 3.1) – không thay cho thử nghiệm chất lượng.
import { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Button } from "@/components/ui";
import { HELMET_STD } from "@/content/helmet";
import { CrMark } from "./CrMark";

/** Nội dung bắt buộc của nhãn – chữ cái theo QCVN 2:2021 mục 2.3.1 (điểm i "nếu có" không bắt buộc). */
type Item = "a" | "b" | "c" | "d" | "đ" | "e" | "g" | "h";
const SAMPLE: Record<Item, string> = {
  a: "Mũ bảo hiểm dùng cho người đi mô tô, xe máy",
  b: "Công ty Mũ An Toàn Minh Hoạ – số 1 đường Hoa Sữa",
  c: "Xuất xứ: Việt Nam",
  d: "Chu vi vòng đầu: 540 mm",
  đ: "Sản xuất: 08/2026",
  e: "Kiểu mũ: MH-34",
  g: "Khối lượng: 0,85 kg ± 0,05 kg",
  h: "Hướng dẫn sử dụng: xem mặt trong mũ",
};
const ALL = Object.keys(SAMPLE) as Item[];

interface Round {
  title: string;
  color: string;
  items: readonly Item[];
  /** Thay chữ của một mục (ví dụ tên hàng ghi "mũ thời trang"). */
  override?: Partial<Record<Item, string>>;
  cr: boolean;
}

const ROUNDS: readonly Round[] = [
  { title: "Mũ số 1", color: "#E5383B", items: ALL, cr: true },
  { title: "Mũ số 2", color: "#1E6FD9", items: ALL, cr: false },
  { title: "Mũ số 3", color: "#2BA84A", items: ["b", "c", "đ", "e", "h"], cr: true },
  { title: "Mũ số 4", color: "#9B59B6", items: ["a", "c"], override: { a: "Mũ thời trang – đi phố, dã ngoại" }, cr: false },
];

/** Mục bắt buộc mà nhãn thiếu (mục a bị thay chữ khác tên hàng quy định cũng coi là thiếu). */
function missing(r: Round): Item[] {
  return ALL.filter((i) => !r.items.includes(i) || (r.override?.[i] !== undefined && i === "a"));
}

const LINE_OF: Record<Item, string> = Object.fromEntries(HELMET_STD.QCVN2_2_3_1.lines.slice(1).map((l) => [l.slice(0, l.indexOf(")")), l])) as Record<
  Item,
  string
>;

export function LabelCheck() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<"du" | "thieu" | null>(null);
  const [right, setRight] = useState(0);
  const round = ROUNDS[i % ROUNDS.length];
  const miss = missing(round);
  const ok = miss.length === 0 && round.cr;
  const done = i >= ROUNDS.length;

  const choose = (v: "du" | "thieu") => {
    if (pick) return;
    setPick(v);
    if ((v === "du") === ok) setRight((x) => x + 1);
  };

  if (done)
    return (
      <div className="grid gap-3 rounded-2xl border border-line bg-white p-5 text-center">
        <p className="text-xl font-bold">
          Em soi đúng {right}/{ROUNDS.length} chiếc mũ.
        </p>
        <Button
          variant="secondary"
          className="justify-self-center"
          onClick={() => {
            setI(0);
            setPick(null);
            setRight(0);
          }}
        >
          <RotateCcw className="size-5" aria-hidden /> Soi lại
        </Button>
      </div>
    );

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1.2fr]">
      <div className="relative rounded-2xl border border-line bg-cream p-4">
        <p className="mb-2 text-sm font-bold text-muted">
          {round.title} – nhãn dán mặt trong mũ <span className="font-normal">(minh hoạ)</span>
        </p>
        <div className="flex gap-3 rounded-xl border-2 border-dashed border-ink/40 bg-white p-3" style={{ borderTopColor: round.color }}>
          <ul className="grid flex-1 gap-1 text-sm">
            {round.items.map((it) => (
              <li key={it}>{round.override?.[it] ?? SAMPLE[it]}</li>
            ))}
          </ul>
          {round.cr && <CrMark size={56} org="TCCN-MH" cert="Số 0000/CN" className="shrink-0 text-ink" />}
        </div>
      </div>
      <div className="grid content-start gap-3">
        <p className="text-lg font-bold">Nhãn mũ này có đủ nội dung bắt buộc và dấu hợp quy CR theo QCVN 2:2021/BKHCN không?</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant={pick === "du" ? "dark" : "secondary"} onClick={() => choose("du")} disabled={!!pick}>
            Đủ
          </Button>
          <Button variant={pick === "thieu" ? "dark" : "secondary"} onClick={() => choose("thieu")} disabled={!!pick}>
            Còn thiếu
          </Button>
        </div>
        {pick && (
          <div
            className={`grid gap-2 rounded-2xl border p-3 text-sm ${(pick === "du") === ok ? "border-safe/40 bg-safe-soft" : "border-danger/40 bg-danger-soft"}`}
            aria-live="polite"
          >
            <p className="flex items-center gap-2 font-bold">
              {(pick === "du") === ok ? <CheckCircle2 className="size-5 text-safe" aria-hidden /> : <XCircle className="size-5 text-danger" aria-hidden />}
              {ok ? "Nhãn đủ nội dung bắt buộc và có dấu CR." : "Nhãn còn thiếu:"}
            </p>
            {!ok && (
              <ul className="grid list-disc gap-1 pl-5">
                {!round.cr && <li>Dấu hợp quy CR (QCVN 2:2021 mục 2.3.2)</li>}
                {miss.map((m) => (
                  <li key={m}>
                    <i>“{LINE_OF[m]}”</i>
                    {m === "a" && round.override?.a ? " – nhãn ghi “mũ thời trang”, không phải tên hàng quy định" : ""}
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
              {i + 1 < ROUNDS.length ? "Mũ tiếp" : "Xem kết quả"} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
