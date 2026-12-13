// Trang "Xe nào đi trước?" (Thuật toán E – luyện tập): máy sinh nút giao + xe từ hạt giống, máy suy luận theo Luật 36 và
// QCVN 41 (chỉ giữ cảnh luật xác định được đáp án), phương án nhiễu theo hiểu sai phổ biến. Chọn xong: đúng / sai, chỗ hiểu
// sai, lời giải từng bước kèm căn cứ. Luyện tập: trình duyệt tự sinh, tự chấm (chấp nhận đáp án nằm ở máy học sinh).
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, Scale, Shuffle, XCircle } from "lucide-react";
import { generateYieldQuestion, type YieldQuestion } from "../../../supabase/functions/_shared/algo/yield/question.ts";
import { misconceptionByCode } from "../../../supabase/functions/_shared/algo/yield/misconceptions.ts";
import { Button, Container, PageHeader, Spinner } from "@/components/ui";
import { LAW36, type LawKey } from "@/content/law36";
import { QCVN41, QCVN41_ARTICLES, type SignCode } from "@/signs/qcvn41";
import { RingNote } from "@/yield/RingNote";
import { YieldScene3D } from "@/yield/YieldScene3D";
import { YieldRanked } from "@/yield/YieldRanked";
import { answerFx } from "@/components/fx/answerFx";
import { QuoteLines } from "@/i18n/RefQuote";
import { useTx } from "@/i18n/tx";
import { useYieldText } from "@/yield/yieldText";

function randomSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0];
}

function BasisList({ q }: { q: YieldQuestion }) {
  const yt = useYieldText();
  const bb = useTx("bienBao");
  return (
    <ul className="grid gap-2 text-sm">
      {q.basis.map((b) => {
        const law = b.doc === "LUAT36" ? LAW36[b.ref as LawKey] : null;
        const sign = b.doc === "QCVN41" ? QCVN41[b.ref as SignCode] : null;
        const article = b.doc === "QCVN41-DIEU" ? QCVN41_ARTICLES[b.ref] : null;
        return (
          <li key={`${b.doc}:${b.ref}`}>
            <details>
              <summary className="cursor-pointer font-bold">
                <Scale className="mr-1 inline size-4" aria-hidden />
                {yt.basis(b.label)}
              </summary>
              {law && <QuoteLines area="luat36" lines={law.lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />}
              {article && (
                <QuoteLines area="nhuongDuong" lines={article.lines} className="mt-1 grid gap-0.5 border-l-4 border-primary pl-2 italic text-muted" />
              )}
              {sign && (
                <blockquote className="mt-1 border-l-4 border-primary pl-2 italic text-muted">
                  {bb(sign.name)}
                  {"meaning" in sign && sign.meaning ? ` – ${bb(sign.meaning.join(" "))}` : ""}
                </blockquote>
              )}
            </details>
          </li>
        );
      })}
    </ul>
  );
}

/** Một nút giao do máy sinh + chọn + lời giải từng bước – dùng cả trong bài học "Qua giao lộ an toàn". */
export function YieldQuiz() {
  const [seed, setSeed] = useState<number | null>(null);
  const [q, setQ] = useState<YieldQuestion | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const yt = useYieldText();
  const { tx } = yt;

  useEffect(() => setSeed(randomSeed()), []);
  useEffect(() => {
    if (seed === null) return;
    setPick(null);
    setQ(generateYieldQuestion(seed));
  }, [seed]);

  const choose = (i: number, el?: Element) => {
    if (pick !== null || !q) return;
    answerFx(i === q.answer, el);
    setPick(i);
    setScore((s) => ({ right: s.right + (i === q.answer ? 1 : 0), total: s.total + 1 }));
  };

  const wrong = q && pick !== null && pick !== q.answer ? misconceptionByCode(q.options[pick].misconception ?? "") : undefined;
  return !q ? (
    <Spinner label={tx("Đang dựng nút giao…")} />
  ) : (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-line bg-white">
        <YieldScene3D scene={q.scene} className="aspect-[4/3] w-full" />
      </div>
      <div className="grid content-start gap-3">
        <p className="text-sm text-muted">{tx("Đã làm {n} câu · đúng {d}", { n: score.total, d: score.right })}</p>
        <p className="text-lg font-bold">{tx(q.question)}</p>
        <div className="grid gap-2">
          {q.options.map((o, i) => {
            const state = pick === null ? "" : i === q.answer ? "border-safe bg-safe-soft" : i === pick ? "border-danger bg-danger-soft" : "opacity-60";
            return (
              <button
                key={i}
                type="button"
                disabled={pick !== null}
                onClick={(e) => choose(i, e.currentTarget)}
                className={`min-h-11 rounded-2xl border-2 border-line bg-white p-3 text-left font-semibold ${state}`}
              >
                <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-ink text-xs text-white">{String.fromCharCode(65 + i)}</span>
                {yt.option(o.text, q.scene)}
              </button>
            );
          })}
        </div>
        {pick !== null && (
          <section className="grid gap-2 rounded-2xl border border-line bg-cream p-3" aria-live="polite">
            {pick === q.answer ? (
              <p className="flex items-center gap-2 font-extrabold text-safe-ink">
                <CheckCircle2 className="size-5" aria-hidden /> {tx("Chính xác!")}
              </p>
            ) : (
              <>
                <p className="flex items-center gap-2 font-extrabold text-danger-ink">
                  <XCircle className="size-5" aria-hidden /> {wrong ? tx("Chưa đúng – hiểu sai: “{ten}”.", { ten: tx(wrong.name) }) : tx("Chưa đúng.")}
                </p>
                {wrong && <p>{tx(wrong.fix)}</p>}
              </>
            )}
            <p className="font-bold">{tx("Lời giải từng bước")}</p>
            <ol className="list-decimal pl-5 text-sm">
              {q.proof.map((p, i) => (
                <li key={i}>{yt.line(p, q.scene)}</li>
              ))}
            </ol>
            <RingNote scene={q.scene} basis={q.basis} />
            <p className="font-bold">{tx("Căn cứ")}</p>
            <BasisList q={q} />
            <Button onClick={() => setSeed(randomSeed())}>
              <Shuffle className="size-4" aria-hidden /> {tx("Câu khác")}
            </Button>
          </section>
        )}
        <p className="text-xs text-muted">
          <Link to="/mo-phong-tinh-huong-giao-thong" className="underline">
            {tx("Tự dựng ngã tư")}
          </Link>
          {" · "}
          {tx("Hình sơ đồ minh hoạ, biển vẽ đơn giản hoá theo QCVN 41:2024. Mã câu: {ma}", { ma: q.seed })} ·{" "}
          <Link to="/minh-bach" className="underline">
            {tx("Tính minh bạch")}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function YieldPractice() {
  const [mode, setMode] = useState<"luyen-tap" | "xep-hang">("luyen-tap");
  const tx = useTx("nhuongDuong");
  return (
    <>
      <PageHeader
        eyebrow={tx("Luyện tập nhường đường")}
        title={tx("Xe nào đi trước?")}
        intro={tx(
          "Mỗi lần là một nút giao mới do máy sinh. Máy giải theo Luật Trật tự, an toàn giao thông đường bộ 2024 và QCVN 41:2024 – chỉ đưa ra những cảnh luật xác định được đáp án.",
        )}
      />
      <Container className="py-6">
        <div role="tablist" aria-label={tx("Chế độ")} className="mb-4 flex gap-2">
          {(
            [
              ["luyen-tap", "Luyện tập"],
              ["xep-hang", "Xếp hạng"],
            ] as const
          ).map(([k, t]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={mode === k}
              onClick={() => setMode(k)}
              className={`min-h-11 rounded-full border-2 px-4 font-bold ${mode === k ? "border-ink bg-ink text-white" : "border-line bg-white"}`}
            >
              {tx(t)}
            </button>
          ))}
        </div>
        {mode === "xep-hang" ? <YieldRanked /> : <YieldQuiz />}
      </Container>
    </>
  );
}
