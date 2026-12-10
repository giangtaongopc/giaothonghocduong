import { useState } from "react";
import { ArrowRight, CircleCheck, CircleX, RotateCcw } from "lucide-react";
import type { QuizQuestion } from "@/game/levels/types";
import { Button } from "./ui";
import { Mascot } from "./Mascot";
import { answerFx } from "./fx/answerFx";
import { RoadProgress } from "./fx/RoadProgress";
import { playSound } from "@/fx/sound";
import { withChoices } from "@/fx/voice";
import { ReadAloud } from "./fx/ReadAloud";
import { useTx } from "@/i18n/tx";
import { useT, type Lang } from "@/i18n";

interface Props {
  questions: QuizQuestion[];
  title?: string;
  /** Ngôn ngữ giọng đọc – chỉ truyền khi nội dung câu hỏi đã được dịch; mặc định đọc giọng Việt. */
  speakLang?: Lang;
  /** `picks`: phương án em chọn cho từng câu (theo thứ tự câu) – để máy chủ chấm lại khi lưu bài học đã xong. */
  onComplete?: (correct: number, total: number, picks: number[]) => void;
}

export function Quiz({ questions, title, onComplete, speakLang = "vi" }: Props) {
  const tx = useTx("choi");
  const { t } = useT();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);
  const [picks, setPicks] = useState<number[]>([]);

  const q = questions[index];

  function pick(i: number, el?: Element) {
    if (picked !== null) return;
    answerFx(i === q.answer, el);
    setPicked(i);
    setPicks((p) => [...p.slice(0, index), i]);
    if (i === q.answer) setCorrect((c) => c + 1);
  }

  function next() {
    if (index + 1 >= questions.length) {
      setFinished(true);
      playSound("ui.complete");
      onComplete?.(correct, questions.length, picks);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setPicks([]);
    setFinished(false);
  }

  if (finished) {
    const all = correct === questions.length;
    return (
      <section className="card flex flex-col items-center gap-4 p-6 text-center" aria-live="polite">
        <Mascot mood={all ? "happy" : "think"} className="h-32 w-auto" />
        <p className="text-2xl font-extrabold">{tx("Bạn đúng {n}/{tong} câu", { n: correct, tong: questions.length })}</p>
        <p className="text-muted">{all ? tx("Tuyệt vời! Bạn nắm bài rất chắc.") : tx("Xem lại phần giải thích rồi thử lại nhé!")}</p>
        <Button variant="secondary" onClick={restart}>
          <RotateCcw className="size-5" aria-hidden /> {tx("Làm lại")}
        </Button>
      </section>
    );
  }

  return (
    <section className="card p-5 md:p-6" aria-label={title ?? tx("Câu hỏi nhanh")}>
      <div className="mb-4 grid gap-3">
        <h3 className="text-xl">{title ?? tx("Câu hỏi nhanh")}</h3>
        <RoadProgress current={index + 1} total={questions.length} marks={picks.map((p, k) => p === questions[k].answer)} />
      </div>
      <div className="mb-4 flex items-start gap-2">
        <p className="flex-1 text-lg font-bold leading-snug">{q.q}</p>
        <ReadAloud compact lang={speakLang} text={() => withChoices(q.q, q.options, speakLang === "vi" ? undefined : t("voice.option"))} />
      </div>
      <div className="grid gap-3">
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answer;
          const isPicked = i === picked;
          let cls = "border-line bg-white hover:border-primary hover:bg-cream";
          if (picked !== null) {
            if (isAnswer) cls = "border-safe bg-safe-soft";
            else if (isPicked) cls = "border-danger bg-danger-soft";
            else cls = "border-line bg-white opacity-70";
          }
          return (
            <button
              key={i}
              type="button"
              onClick={(e) => pick(i, e.currentTarget)}
              disabled={picked !== null}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-medium transition-colors disabled:cursor-default ${cls}`}
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-cream font-bold">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1">{opt}</span>
              {picked !== null && isAnswer && <CircleCheck className="size-6 shrink-0 text-safe-ink" aria-label={tx("Đáp án đúng")} />}
              {picked !== null && isPicked && !isAnswer && <CircleX className="size-6 shrink-0 text-danger-ink" aria-label={tx("Chưa đúng")} />}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between" aria-live="polite">
          <p className={`rounded-2xl p-4 ${picked === q.answer ? "bg-safe-soft" : "bg-primary-soft"}`}>
            <strong>{picked === q.answer ? tx("Đúng rồi!") : tx("Chưa đúng.")} </strong>
            {q.explain}
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <ReadAloud
              label={tx("Đọc giải thích")}
              lang={speakLang}
              text={() => (picked === q.answer ? tx("Đúng rồi!") : tx("Chưa đúng.")) + " " + q.explain}
            />
            <Button onClick={next} className="shrink-0">
              {index + 1 >= questions.length ? tx("Xem kết quả") : tx("Câu tiếp")} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
