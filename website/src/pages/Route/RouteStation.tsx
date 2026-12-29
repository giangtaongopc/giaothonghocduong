// Một trạm của "Con đường đến trường": 1. Nhận diện loại đường → 2. Đi an toàn (căn cứ nguyên văn) → 3. Ghép biển vào cảnh 2D.
// Ghép biển: mức Dễ (biển nhiễu cùng hình dạng) / Khó (xen kẽ hình dạng, hình vẽ gần giống). Chọn xong, biển em chọn hiện
// lên cột trong cảnh, kèm ý nghĩa nguyên văn QCVN 41 của biển đúng và của biển em chọn.
import { stationMeta } from "@/seo/contentMeta";
import { useContentMeta } from "@/seo/useContentMeta";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Lightbulb, RotateCcw, XCircle } from "lucide-react";
import { Button, Container, LinkButton, Notice, PageHeader } from "@/components/ui";
import { BasisBlock } from "@/route/BasisBlock";
import { markDone } from "@/route/progress";
import { RouteScene } from "@/route/RouteScene";
import { stationArt, useLearn } from "@/learn/store";
import type { SignQuestion, Tip } from "@/route/stations";
import { SignIcon } from "@/signs/SignIcon";
import { signInfo, type AnySign } from "@/signs/anySign";
import NotFound from "@/pages/NotFound";
import { answerFx } from "@/components/fx/answerFx";
import { RoadProgress } from "@/components/fx/RoadProgress";
import { playSound } from "@/fx/sound";
import { useTx, type Tx } from "@/i18n/tx";
import { QuoteLines } from "@/i18n/RefQuote";

type Step = "nhan-dien" | "di-an-toan" | "ghep-bien";
const stepLabels = (tx: Tx): { id: Step; label: string }[] => [
  { id: "nhan-dien", label: tx("1. Nhận diện") },
  { id: "di-an-toan", label: tx("2. Đi an toàn") },
  { id: "ghep-bien", label: tx("3. Ghép biển") },
];

function TipList({ tips, advice }: { tips: readonly Tip[]; advice?: boolean }) {
  const tx = useTx("duongDen");
  return (
    <ul className="grid gap-3">
      {tips.map((t) => (
        <li key={t.text} className="rounded-2xl border border-line bg-white p-3">
          <p>{tx(t.text)}</p>
          {t.basis ? (
            <BasisBlock basis={t.basis} />
          ) : (
            advice && <p className="mt-1 text-xs font-semibold text-muted">{tx("Lời khuyên an toàn (không trích điều luật)")}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function shuffled<T>(a: readonly T[]): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function Meaning({ code }: { code: AnySign }) {
  const s = signInfo(code);
  const tx = useTx("duongDen");
  const tb = useTx("bienBao");
  const water = s.source.startsWith("QCVN 39");
  return (
    <div className="flex gap-3">
      <SignIcon code={code} size={56} className="shrink-0" />
      <div className="text-sm">
        <p className="font-bold">
          {water ? tx("Báo hiệu số {so} “{ten}”", { so: code, ten: tb(s.name) }) : tx("Biển số {so} “{ten}”", { so: code, ten: tb(s.name) })}
        </p>
        {water && <p className="text-xs text-muted">{tx("Báo hiệu đường thủy nội địa – {nguon}", { nguon: s.source })}</p>}
        {s.meaning && <QuoteLines area="bienBao" lines={[s.meaning.join(" ")]} className="mt-1 border-l-4 border-primary pl-2 italic text-muted" />}
      </div>
    </div>
  );
}

function Quiz({ questions, onFinish }: { questions: readonly SignQuestion[]; onFinish: () => void }) {
  const tx = useTx("duongDen");
  const tb = useTx("bienBao");
  const [level, setLevel] = useState<"de" | "kho">("de");
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<AnySign | null>(null);
  /** Biển đang gắn thử lên trụ (chưa chốt). */
  const [trial, setTrial] = useState<AnySign | null>(null);
  const [right, setRight] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = questions[i];
  const options = useMemo(() => shuffled([q.answer, ...(level === "de" ? q.easy : q.hard)]), [q, level]);

  const [marks, setMarks] = useState<boolean[]>([]);
  const choose = (c: AnySign, el?: Element) => {
    if (pick) return;
    answerFx(c === q.answer, el);
    setPick(c);
    setMarks((m) => [...m.slice(0, i), c === q.answer]);
    if (c === q.answer) setRight((r) => r + 1);
  };
  const next = () => {
    setPick(null);
    setTrial(null);
    if (i + 1 < questions.length) setI(i + 1);
    else {
      setFinished(true);
      playSound("ui.complete");
      onFinish();
    }
  };
  const restart = (lv: "de" | "kho") => {
    setLevel(lv);
    setI(0);
    setPick(null);
    setTrial(null);
    setRight(0);
    setMarks([]);
    setFinished(false);
  };

  if (finished)
    return (
      <div className="grid gap-4 rounded-2xl border border-line bg-white p-5 text-center">
        <p className="text-4xl" aria-hidden>
          {right === questions.length ? "🏆" : "👍"}
        </p>
        <p className="text-xl font-bold">
          {level === "de"
            ? tx("Em ghép đúng {dung}/{tong} biển (mức Dễ).", { dung: right, tong: questions.length })
            : tx("Em ghép đúng {dung}/{tong} biển (mức Khó).", { dung: right, tong: questions.length })}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" onClick={() => restart(level)}>
            <RotateCcw className="size-5" aria-hidden /> {tx("Chơi lại")}
          </Button>
          {level === "de" && <Button onClick={() => restart("kho")}>{tx("Thử mức Khó")}</Button>}
        </div>
      </div>
    );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2" role="radiogroup" aria-label={tx("Mức độ")}>
          {(["de", "kho"] as const).map((lv) => (
            <button
              key={lv}
              role="radio"
              aria-checked={level === lv}
              onClick={() => restart(lv)}
              className={`min-h-11 rounded-full border-2 px-4 font-bold ${level === lv ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
            >
              {lv === "de" ? tx("Dễ") : tx("Khó")}
            </button>
          ))}
        </div>
        <p className="text-sm font-bold text-muted">{tx("Đúng {n} biển", { n: right })}</p>
      </div>
      <RoadProgress current={i + 1} total={questions.length} marks={marks} />
      <p className="text-xs text-muted">
        {level === "de"
          ? tx("Mức Dễ: các biển cùng hình dạng – nhìn kỹ hình vẽ bên trong.")
          : tx("Mức Khó: biển tròn, tam giác, vuông xen kẽ, hình vẽ gần giống – phải hiểu ý nghĩa từng loại biển.")}
      </p>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <RouteScene art={q.art} sign={pick ?? trial} label={tx(q.prompt)} />
        <div className="grid content-start gap-3">
          <p className="text-lg font-bold">{tx(q.prompt)}</p>
          <div className="grid grid-cols-3 gap-2">
            {options.map((c) => {
              const state = !pick
                ? c === trial
                  ? "-translate-y-1 border-ink bg-primary-soft shadow-pop"
                  : ""
                : c === q.answer
                  ? "border-safe bg-safe-soft"
                  : c === pick
                    ? "border-danger bg-danger-soft"
                    : "border-line bg-white opacity-50";
              return (
                <button
                  key={c}
                  onClick={() => setTrial(c)}
                  aria-pressed={!pick ? c === trial : undefined}
                  disabled={!!pick}
                  aria-label={pick ? tb("Biển số {so} – {ten}", { so: c, ten: tb(signInfo(c).name) }) : tx("Phương án biển {n}", { n: options.indexOf(c) + 1 })}
                  className={`grid place-items-center gap-1 rounded-2xl border-[3px] p-2 transition hover:-translate-y-0.5 ${state || "border-line bg-white"}`}
                >
                  <SignIcon code={c} size={140} fluid />
                  {pick && <span className="text-xs font-bold">{c}</span>}
                </button>
              );
            })}
          </div>
          {!pick &&
            (trial ? (
              <Button onClick={(e) => choose(trial, e.currentTarget)}>
                <CheckCircle2 className="size-5" aria-hidden /> {tx("Xác nhận biển này")}
              </Button>
            ) : (
              <p className="text-sm text-muted">{tx("Bấm một biển để gắn thử lên trụ trong tranh, ưng rồi bấm “Xác nhận”.")}</p>
            ))}
          {pick && (
            <div
              className={`grid gap-3 rounded-2xl border p-3 ${pick === q.answer ? "border-safe/40 bg-safe-soft" : "border-danger/40 bg-danger-soft"}`}
              aria-live="polite"
            >
              <p className="flex items-center gap-2 font-bold">
                {pick === q.answer ? <CheckCircle2 className="size-5 text-safe" aria-hidden /> : <XCircle className="size-5 text-danger" aria-hidden />}
                {pick === q.answer ? tx("Đúng rồi!") : tx("Chưa đúng.")}
              </p>
              <p className="flex gap-2 text-sm">
                <Lightbulb className="size-5 shrink-0 text-primary-dark" aria-hidden />
                {tx(q.why)}
              </p>
              <Meaning code={q.answer} />
              {pick !== q.answer && (
                <>
                  <p className="text-sm font-bold">{tx("Biển em chọn có nghĩa khác:")}</p>
                  <Meaning code={pick} />
                </>
              )}
              <Button onClick={next}>
                {i + 1 < questions.length ? tx("Câu tiếp") : tx("Xem kết quả")} <ArrowRight className="size-5" aria-hidden />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RouteStation() {
  const { id = "" } = useParams();
  const tx = useTx("duongDen");
  const { stations } = useLearn();
  const station = stations.find((s) => s.id === id);
  useContentMeta((seo) => (station ? stationMeta(station, seo, tx) : undefined));
  const [step, setStep] = useState<Step>("nhan-dien");
  if (!station) return <NotFound />;
  const nextStation = stations[stations.indexOf(station) + 1] as (typeof stations)[number] | undefined;

  return (
    <>
      <PageHeader
        eyebrow={tx("Con đường đến trường · Trạm {so}/{tong}", { so: station.no, tong: stations.length })}
        title={`${station.emoji} ${tx(station.name)}`}
        intro={tx(station.short)}
      >
        <Link to="/duong-den-truong" className="mt-3 inline-flex items-center gap-1 font-bold text-info">
          <ArrowLeft className="size-4" aria-hidden /> {tx("Bản đồ các trạm")}
        </Link>
      </PageHeader>
      <Container className="grid gap-6 py-6">
        <nav className="flex flex-wrap gap-2" aria-label={tx("Các bước")}>
          {stepLabels(tx).map((s) => (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              aria-current={step === s.id ? "step" : undefined}
              className={`min-h-11 rounded-full border-2 px-4 font-bold ${step === s.id ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {step === "nhan-dien" && (
          <section className="grid gap-4 lg:grid-cols-[3fr_2fr]">
            <RouteScene art={stationArt(station)} label={tx("Cảnh minh hoạ: {ten}", { ten: tx(station.name) })} />
            <div className="grid content-start gap-3">
              <h2 className="text-2xl">{tx("Đây là đường gì?")}</h2>
              <TipList tips={station.recognize} />
              <Button onClick={() => setStep("di-an-toan")}>
                {tx("Tiếp: Đi an toàn")} <ArrowRight className="size-5" aria-hidden />
              </Button>
            </div>
          </section>
        )}

        {step === "di-an-toan" && (
          <section className="grid gap-3">
            <h2 className="text-2xl">{tx("Đi qua đoạn đường này thế nào cho an toàn?")}</h2>
            <TipList tips={station.safe} advice />
            {station.pending && <Notice title={tx("Còn chờ văn bản")}>{tx(station.pending)}</Notice>}
            <Button className="justify-self-start" onClick={() => setStep("ghep-bien")}>
              {tx("Tiếp: Ghép biển")} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </section>
        )}

        {step === "ghep-bien" && (
          <section className="grid gap-4">
            <h2 className="text-2xl">{tx("Ghép đúng biển vào cột “?”")}</h2>
            {station.questions.length > 0 ? (
              <Quiz key={station.id} questions={station.questions} onFinish={() => markDone(station.id)} />
            ) : (
              <Notice title={tx("Chưa có câu hỏi")}>{tx("Trạm này đang được thầy cô soạn câu ghép biển – em xem trạm khác nhé.")}</Notice>
            )}
            {nextStation && (
              <LinkButton variant="secondary" className="justify-self-start" to={`/duong-den-truong/${nextStation.id}`} onClick={() => setStep("nhan-dien")}>
                {tx("Trạm tiếp:")} {nextStation.emoji} {tx(nextStation.name)} <ArrowRight className="size-5" aria-hidden />
              </LinkButton>
            )}
          </section>
        )}
      </Container>
    </>
  );
}
