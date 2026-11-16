// /khao-sat, /khao-sat/:ma – học sinh làm bài đo hiệu quả trước – sau (migration 065). Không cần tài khoản: chỉ nhập mã đợt
// và số thứ tự trong lớp. Bài trước chỉ báo số câu đúng; bài sau hiện đúng / sai, lời giải, căn cứ.
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { CircleCheck, CircleX, ClipboardCheck, Scale } from "lucide-react";
import { Button, Container, Notice, PageHeader, Spinner } from "@/components/ui";
import { BasisBlock } from "@/route/BasisBlock";
import { EVAL_BY_ID } from "@/eval/questions";
import { evalJoin, evalSubmit, type EvalJoin, type EvalSubmitResult } from "@/lib/evalApi";

export default function EvalTake() {
  const { ma } = useParams();
  const navigate = useNavigate();
  const [code, setCode] = useState(ma ?? "");
  const [data, setData] = useState<EvalJoin | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ma || !/^\d{6}$/.test(ma)) return;
    setLoading(true);
    setError(null);
    evalJoin(ma)
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, [ma]);

  if (!ma || !/^\d{6}$/.test(ma)) {
    return (
      <>
        <PageHeader eyebrow="Khảo sát" title="Bài kiểm tra nhanh 10 câu" intro="Nhập mã 6 số thầy cô đưa cho lớp." />
        <Container className="grid max-w-md gap-4 py-8">
          <form
            className="card grid gap-4 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (/^\d{6}$/.test(code)) navigate(`/khao-sat/${code}`);
            }}
          >
            <label className="grid gap-1 font-bold">
              Mã khảo sát
              <input
                className="min-h-12 rounded-xl border-2 border-line px-4 text-center text-2xl tracking-[0.3em]"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                aria-describedby="code-help"
              />
            </label>
            <p id="code-help" className="text-sm text-muted">
              Không cần tài khoản. Em chỉ nhập số thứ tự của mình trong lớp, không cần ghi tên.
            </p>
            <Button type="submit" disabled={code.length !== 6}>
              Vào làm bài
            </Button>
          </form>
        </Container>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Khảo sát" title={data ? data.title : "Bài kiểm tra nhanh 10 câu"} />
      <Container className="grid max-w-3xl gap-4 py-8">
        {loading && <Spinner />}
        {error && (
          <Notice tone="danger">
            {error}{" "}
            <Link to="/khao-sat" className="font-bold underline underline-offset-4">
              Nhập mã khác
            </Link>
          </Notice>
        )}
        {data && <TakeForm code={ma} data={data} />}
      </Container>
    </>
  );
}

function TakeForm({ code, data }: { code: string; data: EvalJoin }) {
  const [seat, setSeat] = useState("");
  const [answers, setAnswers] = useState<(number | null)[]>(() => data.questions.map(() => null));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EvalSubmitResult | null>(null);
  const seatNo = Number(seat);
  const seatOk = Number.isInteger(seatNo) && seatNo >= 1 && seatNo <= data.seats;
  const done = answers.filter((a) => a !== null).length;

  if (result) return <ResultView data={data} answers={answers as number[]} result={result} seat={seatNo} />;

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!seatOk || done < answers.length) return;
        if (!window.confirm(`Em là số thứ tự ${seatNo} và nộp bài? Mỗi số thứ tự chỉ nộp được một lần.`)) return;
        setBusy(true);
        setError(null);
        try {
          setResult(await evalSubmit(code, seatNo, answers as number[]));
          window.scrollTo({ top: 0 });
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <Notice tone="info" title={data.phase === "pre" ? "Bài làm TRƯỚC khi học" : "Bài làm SAU khi học"}>
        {data.phase === "pre"
          ? "Em trả lời theo hiểu biết của mình, không cần đoán cho đúng – bài này giúp thầy cô biết lớp cần học thêm phần nào. Nộp xong em chỉ thấy số câu đúng; đáp án và lời giải sẽ hiện ở bài làm sau."
          : "Cùng 10 câu như lần trước. Nộp xong em xem được đáp án, lời giải và căn cứ từng câu."}
      </Notice>
      <label className="card grid gap-1 p-5 font-bold">
        Số thứ tự của em trong lớp (1 – {data.seats})
        <input
          className="min-h-12 max-w-40 rounded-xl border-2 border-line px-4 text-xl"
          inputMode="numeric"
          value={seat}
          onChange={(e) => setSeat(e.target.value.replace(/\D/g, "").slice(0, 2))}
          aria-invalid={seat !== "" && !seatOk}
        />
        <span className="text-sm font-normal text-muted">Dùng đúng số này cho cả bài trước và bài sau để thầy cô so sánh. Không ghi tên.</span>
      </label>
      <ol className="grid gap-4">
        {data.questions.map((q, i) => (
          <li key={q.id} className="card p-5">
            <fieldset>
              <legend className="mb-3 font-bold">
                Câu {i + 1}. {q.prompt}
              </legend>
              <div className="grid gap-2">
                {q.choices.map((c, k) => (
                  <label
                    key={c}
                    className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 ${answers[i] === k ? "border-ink bg-primary-soft" : "border-line bg-white"}`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      className="size-5 accent-[#1F2A44]"
                      checked={answers[i] === k}
                      onChange={() => setAnswers((a) => a.map((v, j) => (j === i ? k : v)))}
                    />
                    <span>
                      <strong>{String.fromCharCode(65 + k)}.</strong> {c}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      {error && <Notice tone="danger">{error}</Notice>}
      <div className="card sticky bottom-3 flex flex-wrap items-center justify-between gap-3 p-4">
        <span className="font-bold">
          Đã trả lời {done}/{answers.length}
          {!seatOk && <span className="ml-2 font-normal text-danger-ink">· chưa nhập số thứ tự</span>}
        </span>
        <Button type="submit" loading={busy} disabled={!seatOk || done < answers.length}>
          <ClipboardCheck className="size-5" aria-hidden /> Nộp bài
        </Button>
      </div>
    </form>
  );
}

function ResultView({ data, answers, result, seat }: { data: EvalJoin; answers: number[]; result: EvalSubmitResult; seat: number }) {
  return (
    <div className="grid gap-4">
      <div className="card grid gap-2 p-6 text-center">
        <p className="text-muted">Số thứ tự {seat} · đã nộp bài</p>
        <p className="text-4xl font-black">
          {result.score}/{result.total} câu đúng
        </p>
        {result.phase === "post" && result.pre_score !== null && (
          <p className="text-lg">
            Bài trước em đúng <strong>{result.pre_score}</strong> câu
            {result.score > result.pre_score ? ` – tăng ${result.score - result.pre_score} câu, giỏi lắm!` : "."}
          </p>
        )}
      </div>
      {result.phase === "pre" ? (
        <Notice tone="safe" title="Cảm ơn em!">
          Đáp án và lời giải sẽ hiện khi em làm bài sau. Trong lúc chờ, em có thể học trên{" "}
          <Link to="/kien-thuc" className="font-bold underline underline-offset-4">
            trang Kiến thức
          </Link>
          .
        </Notice>
      ) : (
        <ol className="grid gap-3">
          {result.items.map((it, i) => {
            const q = data.questions[i];
            const ex = EVAL_BY_ID.get(it.id);
            const ok = it.chosen === it.correct;
            return (
              <li key={it.id} className={`card border-l-8 p-5 ${ok ? "border-l-safe-ink" : "border-l-danger-ink"}`}>
                <p className="flex items-start gap-2 font-bold">
                  {ok ? (
                    <CircleCheck className="size-6 shrink-0 text-safe-ink" aria-label="Đúng" />
                  ) : (
                    <CircleX className="size-6 shrink-0 text-danger-ink" aria-label="Sai" />
                  )}
                  Câu {i + 1}. {q.prompt}
                </p>
                {!ok && <p className="mt-2 text-danger-ink">Em chọn: {q.choices[answers[i]]}</p>}
                <p className="mt-1">
                  Đáp án đúng: <strong>{q.choices[it.correct]}</strong>
                </p>
                {ex && (
                  <>
                    <p className="mt-2 text-muted">{ex.why}</p>
                    {ex.basis.length > 0 && <BasisBlock basis={ex.basis} />}
                    {ex.quote && (
                      <details className="mt-1 text-sm">
                        <summary className="cursor-pointer font-semibold text-info">
                          <Scale className="mr-1 inline size-4" aria-hidden />
                          {ex.quote.source}
                        </summary>
                        <blockquote className="mt-1 border-l-4 border-primary pl-2 italic text-muted">“{ex.quote.text}”</blockquote>
                      </details>
                    )}
                    <Link to={ex.learn.to} className="mt-2 inline-block font-bold text-info underline underline-offset-4">
                      Học lại: {ex.learn.label}
                    </Link>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
