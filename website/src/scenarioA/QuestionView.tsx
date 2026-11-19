// Một câu "Tình huống biến đổi": xem cảnh (dừng đúng lúc hỏi) → chọn → kết quả: đúng / sai, giải thích từng lựa chọn,
// kết quả mô phỏng phản chứng ("nếu bạn chọn B thì…" – phát lại được), nguyên văn căn cứ (chỉ căn cứ đã đối chiếu).
// Dùng chung cho luyện tập (chấm trên máy) và xếp hạng (máy chủ chấm).

import { useEffect, useRef, useState } from "react";
import type { VariantActor } from "../../supabase/functions/_shared/algo/scenario.ts";
import type { ReplayClip } from "../game/replay/recorder";
import type { PublicProvision } from "../lib/legalApi";
import { Badge, Button, Notice } from "../components/ui";
import { ScenarioCanvas } from "./ScenarioCanvas";
import { answerFx } from "../components/fx/answerFx";
import { fxActivityStart } from "../fx/store";
import { withChoices } from "../fx/voice";
import { ReadAloud } from "../components/fx/ReadAloud";

export interface OptionResult {
  text: string;
  explain: string;
  correct: boolean;
  /** Kết quả mô phỏng: an toàn / nguy hiểm, va chạm sau mấy giây, khoảng hở nhỏ nhất, thời gian trong vùng mù. */
  sim: { outcome: string; minGap: number; collisionAt: number | null; hiddenTime: number } | null;
  /** Đoạn phát lại của lựa chọn (null: chưa dựng lại được trên máy). */
  clip: ReplayClip | null;
}

export interface QuestionResult {
  choice: number;
  isCorrect: boolean;
  points?: number;
  lesson: string;
  options: OptionResult[];
  provisions: PublicProvision[];
  provisionCodes: readonly string[];
}

export interface QuestionViewProps {
  title: string;
  question: string;
  options: readonly string[];
  actors: readonly VariantActor[];
  layers: Readonly<Record<string, string | string[]>>;
  clip: ReplayClip;
  result: QuestionResult | null;
  busy?: boolean;
  onAnswer: (choice: number) => void;
  footer?: React.ReactNode;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function simText(s: OptionResult["sim"]): string {
  if (!s) return "";
  if (s.collisionAt !== null) return `Mô phỏng: va chạm sau ${s.collisionAt.toLocaleString("vi-VN")} giây.`;
  if (s.outcome === "danger") return `Mô phỏng: suýt va chạm (thân xe cách nhau ${s.minGap.toLocaleString("vi-VN")} m).`;
  if (s.outcome === "safe") return `Mô phỏng: an toàn (thân xe luôn cách nhau ít nhất ${s.minGap.toLocaleString("vi-VN")} m).`;
  return "";
}

/** Mốc cảnh báo khi xem lại một lựa chọn: va chạm (đỏ) / suýt va chạm (cam) ở khoảnh khắc nguy hiểm nhất của đoạn. */
function dangerMark(o: OptionResult, clip: ReplayClip): { at: number; level: "crash" | "near"; detail?: string } | null {
  if (o.correct || !o.sim) return null;
  if (o.sim.collisionAt !== null) return { at: clip.peakT, level: "crash" };
  if (o.sim.outcome === "danger") return { at: clip.peakT, level: "near", detail: `Thân xe chỉ cách ${o.sim.minGap.toLocaleString("vi-VN")} m` };
  return null;
}

export function QuestionView({ title, question, options, actors, layers, clip, result, busy, onAnswer, footer }: QuestionViewProps) {
  const [replay, setReplay] = useState<number | null>(null);
  // ô vừa bấm – kết quả (chấm trên máy / máy chủ) về sau thì phát hiệu ứng đúng / sai một lần
  const clicked = useRef<Element | null>(null);
  const fxFor = useRef<QuestionResult | null>(null);
  useEffect(() => {
    if (!result || fxFor.current === result) return;
    fxFor.current = result;
    if (clicked.current) answerFx(result.isCorrect, clicked.current);
    clicked.current = null;
  }, [result]);
  const shown = result && replay !== null ? result.options[replay]?.clip : null;
  return (
    <div className="grid gap-4">
      <ScenarioCanvas
        clip={shown ?? clip}
        actors={actors}
        layers={layers}
        label={`Cảnh tình huống nhìn từ trên cao: ${title}`}
        caption={shown && result && replay !== null ? `Nếu chọn ${LETTERS[replay]}: ${result.options[replay].correct ? "an toàn" : "nguy hiểm"}` : undefined}
        danger={shown && result && replay !== null ? dangerMark(result.options[replay], shown) : null}
      />
      <div className="flex items-start gap-2">
        <h2 className="flex-1 text-xl font-extrabold text-ink">{question}</h2>
        <ReadAloud compact text={() => withChoices(question, options)} />
      </div>
      <div className="grid gap-2" role="group" aria-label="Các lựa chọn">
        {options.map((text, k) => {
          const r = result?.options[k];
          const tone = !result ? "" : r?.correct ? "border-safe bg-safe-soft" : k === result.choice ? "border-danger bg-danger-soft" : "opacity-80";
          return (
            <button
              key={k}
              type="button"
              disabled={!!result || busy}
              onClick={(e) => {
                fxActivityStart();
                clicked.current = e.currentTarget;
                onAnswer(k);
              }}
              className={`flex min-h-12 items-start gap-3 rounded-2xl border-2 border-line bg-white p-3 text-left font-semibold ${tone}`}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-extrabold text-white">{LETTERS[k]}</span>
              <span className="pt-1">{text}</span>
            </button>
          );
        })}
      </div>
      {result && (
        <div className="grid gap-3">
          <ReadAloud
            label="Đọc giải thích"
            className="justify-self-start"
            text={() =>
              [
                result.isCorrect ? "Đúng rồi!" : "Chưa đúng.",
                result.lesson,
                ...result.options.map((o, k) => `Đáp án ${LETTERS[k]}: ${o.correct ? "đáp án đúng" : "nguy hiểm"}. ${o.explain}`),
              ].join(" ")
            }
          />
          <Notice tone={result.isCorrect ? "safe" : "danger"} title={result.isCorrect ? "Đúng rồi!" : "Chưa đúng"}>
            {result.lesson}
            {result.points !== undefined && <span className="ml-1 font-bold">(+{result.points} điểm)</span>}
          </Notice>
          <ul className="grid gap-2">
            {result.options.map((o, k) => (
              <li key={k} className="rounded-2xl border border-line bg-white p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold">{LETTERS[k]}.</span>
                  {o.correct ? <Badge tone="safe">Đáp án đúng</Badge> : <Badge tone="danger">Nguy hiểm</Badge>}
                  {o.clip && (
                    <button type="button" className="ml-auto min-h-11 rounded-full border-2 border-line px-3 text-sm font-bold" onClick={() => setReplay(k)}>
                      Xem nếu chọn {LETTERS[k]}
                    </button>
                  )}
                </div>
                <p className="mt-1">{o.explain}</p>
                {o.sim && (
                  <p className="mt-1 text-sm text-muted">
                    {simText(o.sim)}
                    {o.sim.hiddenTime > 0 ? ` Xe máy nằm trong vùng tài xế không thấy ${o.sim.hiddenTime.toLocaleString("vi-VN")} giây.` : ""}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <section className="rounded-2xl border border-line bg-white p-3">
            <h3 className="font-extrabold">Căn cứ</h3>
            {result.provisions.length > 0 ? (
              result.provisions.map((p) => (
                <blockquote key={p.code} className="mt-2 border-l-4 border-line pl-3">
                  <p className="text-sm font-bold">
                    {[p.article, p.clause, p.point].filter(Boolean).join(", ")} – {p.doc_title}
                  </p>
                  <p className="whitespace-pre-wrap text-sm">{p.excerpt}</p>
                </blockquote>
              ))
            ) : (
              <p className="mt-1 text-sm text-muted">
                Mã căn cứ {result.provisionCodes.join(", ")} – nguyên văn chỉ hiện khi thầy cô đã đối chiếu xong trong Kho căn cứ pháp lý.
              </p>
            )}
          </section>
          {footer}
        </div>
      )}
      {!result && busy && (
        <Button loading disabled>
          Đang chấm…
        </Button>
      )}
    </div>
  );
}
