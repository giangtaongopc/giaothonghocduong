// Thẻ "TÌNH HUỐNG CỦA BẠN" ("Luật chạy được" GĐ4 bước 1) – /tu-dung-nga-tu?th=<câu>.
// Học sinh gõ tình huống bằng tiếng Việt → situationParse đọc theo từ khoá (chưa dùng AI) → hiện "Máy hiểu là…" để học
// sinh soát → Thuật toán E giải + cho xe chạy → "Luật áp dụng cho tình huống này" (trích nguyên văn Luật 36, căn cứ QCVN).
// Câu kể tự nhiên: nút "Nhờ AI đọc lại" gọi Edge Function situation-ai (Gemini, giới hạn lượt ở máy chủ – SQL 081); AI chỉ
// đọc câu, kết quả kiểm lại bằng fromAi. Sai chỗ nào thì mở sang Tự dựng ngã tư để sửa từng ô. Không lưu câu học sinh gõ.
import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, LoaderCircle, Route, Sparkles, Square, Wrench } from "lucide-react";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { LawQuote } from "@/components/LawQuote";
import { Button } from "@/components/ui";
import { buildScene, COLOR_NAME, CONTROLS, KINDS, LETTERS, MOVES, REL_NAME, type BuilderCfg } from "./builderModel";
import { appliedLaws } from "./lawExampleRules";
import { relNames } from "./relNames";
import { SimBar, SimStatus, useSim } from "./SimPlayer";
import { fromAi, KIND_NAME, NOTE, parseSituation, SITUATION_SAMPLES, type ParseResult } from "./situationParse";
import { useNoPageWheel, YieldScene3D, type CamView } from "./YieldScene3D";
import { useYieldText } from "./yieldText";

const MAX = 500;
const chip = (on: boolean) =>
  `inline-flex min-h-10 items-center gap-1 rounded-full border-2 px-3 text-xs font-bold shadow-sm transition-colors sm:text-sm ${on ? "border-ink bg-primary" : "border-line bg-white hover:border-ink/40"}`;

const readText = () => (new URLSearchParams(window.location.search).get("th") ?? "").slice(0, MAX);

export function YieldYourSituation({ onOpenBuilder }: { onOpenBuilder: (cfg: BuilderCfg, lightKey?: string) => void }) {
  const yt = useYieldText();
  const { tx } = yt;
  const [draft, setDraft] = useState(readText);
  const [text, setText] = useState(readText);
  const [simOn, setSimOn] = useState(true);
  const [camView, setCamView] = useState<CamView>("tren");
  const stage = useRef<HTMLDivElement>(null);
  const leftCol = useRef<HTMLDivElement>(null);
  useNoPageWheel(stage);
  useNoPageWheel(leftCol, undefined, "(min-width: 1024px)");

  // AI đọc lại (Edge Function situation-ai) – chỉ khi học sinh bấm; gắn với đúng câu đã đọc
  const [ai, setAi] = useState<{ text: string; state: "loading" | "ok" | "error"; result?: ParseResult; error?: string; reason?: string } | null>(null);
  const aiFor = ai && ai.text === text ? ai : null;
  const keyword = useMemo(() => (text.trim() ? parseSituation(text) : null), [text]);
  const parsed = aiFor?.state === "ok" && aiFor.result ? aiFor.result : keyword;
  const askAi = async () => {
    const t = text;
    setAi({ text: t, state: "loading" });
    const { readSituationAi } = await import("@/lib/situationAiApi");
    const r = await readSituationAi(t);
    setAi("ai" in r ? { text: t, state: "ok", result: fromAi(r.ai) } : { text: t, state: "error", error: r.error, reason: r.reason });
  };
  const scene = useMemo(() => (parsed ? buildScene(parsed.cfg, parsed.lightKey ?? "", "") : null), [parsed]);
  const sol = useMemo(() => (scene ? solve(scene) : null), [scene]);
  const empty = useMemo(() => buildScene({ ...parseSituation("").cfg, veh: [] }, "", ""), []);
  const sim = useSim(scene ?? empty, !!scene && simOn);
  const applied = useMemo(() => (sol && sol.status === "ok" ? appliedLaws(sol) : []), [sol]);

  useEffect(() => {
    const u = new URL(window.location.href);
    if (text.trim()) u.searchParams.set("th", text);
    else u.searchParams.delete("th");
    window.history.replaceState(window.history.state, "", u);
  }, [text]);
  const submit = (t: string) => {
    setDraft(t);
    setText(t);
    setSimOn(true);
  };

  const names = scene && parsed ? relNames(scene, parsed.cfg.veh, yt) : null;
  const up = (x: string) => x.charAt(0).toLocaleUpperCase("vi") + x.slice(1);
  const order = () => {
    if (!sol || !names) return "";
    if (sol.status !== "ok") return tx("Luật không đủ xác định");
    const go = sol.layers.map((l) => l.map(names.nameOf).join(" + ")).join(" → ");
    const wait = sol.waiting.map((w) => names.nameOf(w.id)).join(yt.comma);
    return up(go || tx("Chưa xe nào được đi.")) + (wait ? " · " + tx("Phải chờ: {ds}", { ds: wait }) : "");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start 2xl:grid-cols-[minmax(0,1fr)_minmax(420px,28%)]">
      <div ref={leftCol} className="grid min-w-0 content-start gap-3 lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-6rem)] lg:flex-col">
        <form
          className="grid shrink-0 gap-2 rounded-2xl border-2 border-primary bg-primary/10 p-3 sm:p-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
        >
          <label className="grid gap-1.5 text-sm font-bold">
            {tx("Kể tình huống của bạn (tiếng Việt, có dấu hay không dấu đều được)")}
            <textarea
              value={draft}
              maxLength={MAX}
              rows={2}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(draft);
                }
              }}
              placeholder={SITUATION_SAMPLES[0]}
              className="w-full resize-y rounded-xl border-2 border-line bg-white px-3 py-2 text-base font-normal focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" disabled={!draft.trim()}>
              <Sparkles className="size-4" aria-hidden /> {tx("Xem luật áp dụng")}
            </Button>
            <span className="text-xs font-bold text-muted">{tx("Thử câu mẫu:")}</span>
            {SITUATION_SAMPLES.map((s, i) => (
              <button key={i} type="button" title={s} onClick={() => submit(s)} className={chip(text === s)}>
                {i + 1}
              </button>
            ))}
          </div>
        </form>
        {scene && (
          <div className="flex shrink-0 flex-wrap gap-1.5">
            {simOn ? (
              <button type="button" onClick={() => setSimOn(false)} className={chip(false)}>
                <Square className="size-4" aria-hidden /> {tx("Thôi chạy xe")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSimOn(true)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border-2 border-ink bg-ink px-3 text-xs font-bold text-white shadow-sm sm:text-sm"
              >
                <Route className="size-4" aria-hidden /> {tx("Chạy theo luật")}
              </button>
            )}
            <span className="mx-1 hidden w-px bg-line sm:block" aria-hidden />
            {(
              [
                ["tren", "Trên cao"],
                ["ba", "Sau lưng bạn"],
                ["mot", "Mắt bạn"],
              ] as const
            ).map(([k, t]) => (
              <button key={k} type="button" aria-pressed={camView === k} onClick={() => setCamView(k)} className={chip(camView === k)}>
                {tx(t)}
              </button>
            ))}
          </div>
        )}
        <div
          ref={stage}
          className="relative h-[min(75vw,calc(100svh-9rem))] w-full overflow-hidden rounded-2xl border border-line sm:h-[min(56.25vw,calc(100svh-9rem))] lg:h-auto lg:min-h-0 lg:flex-1"
        >
          {scene ? (
            <YieldScene3D scene={scene} me="x1" camView={camView} run={simOn ? sim.run : null} className="h-full w-full" />
          ) : (
            <div className="grid h-full place-items-center bg-cream p-6 text-center text-muted">
              {tx("Gõ tình huống rồi bấm Xem luật áp dụng – hoặc chọn một câu mẫu.")}
            </div>
          )}
        </div>
        {scene && simOn && (
          <div className="grid shrink-0 gap-2">
            <SimBar sim={sim} tx={tx} />
            {sim.runs && names && <SimStatus sim={sim} scene={scene} yt={yt} nameRel={names.nameOf} rename={names.rename} compact />}
          </div>
        )}
      </div>

      <div className="grid min-w-0 content-start gap-4 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:pr-1">
        {!parsed || !scene || !sol || !names ? (
          <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm shadow-sm sm:p-5">
            <h3 className="text-base font-extrabold">{tx("Máy đọc tình huống thế nào?")}</h3>
            <p>
              {tx(
                "Máy tìm trong câu của bạn: loại nút giao (ngã tư, ngã ba, vòng xuyến), đèn, biển hoặc người điều khiển giao thông, xe của bạn và hướng đi, các xe khác ở phía nào (bên trái, bên phải, trước mặt, phía sau) và đi hướng nào.",
              )}
            </p>
            <p className="text-muted">
              {tx('Máy đọc theo từ khoá trước; câu kể dài, tự nhiên thì bấm "Nhờ AI đọc lại câu này". Luôn soát phần "Máy hiểu là" trước khi đọc lời giải.')}
            </p>
          </section>
        ) : (
          <>
            <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm shadow-sm sm:p-5" aria-label={tx("Máy hiểu là")}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-extrabold">{tx("Máy hiểu là")}</h3>
                <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-muted">
                  {aiFor?.state === "ok" ? tx("AI đọc (Gemini)") : tx("đọc theo từ khoá")}
                </span>
              </div>
              <ul className="grid gap-1">
                <li>
                  <b>{tx(KIND_NAME[parsed.cfg.kind])}</b> · {tx(CONTROLS[parsed.cfg.kind].find((c) => c.v === parsed.cfg.control)!.t)}
                  {parsed.lightKey && <> · {tx("đèn phía bạn: {mau}", { mau: tx(COLOR_NAME[parsed.lightKey.split("|")[0]]) })}</>}
                </li>
                {parsed.cfg.veh.map((v, i) => (
                  <li key={i}>
                    <b>{v.rel === "ban" ? tx("bạn ({chu})", { chu: LETTERS[i] }) : LETTERS[i]}</b>: {tx(KINDS.find((k) => k.v === v.kind)!.t)}
                    {v.rel !== "ban" && <> · {tx(REL_NAME[v.rel])}</>} · {tx(MOVES.find((m) => m.v === v.move)!.t)}
                  </li>
                ))}
              </ul>
              {parsed.notes.map((n, i) => (
                <p key={i} className="rounded-lg bg-primary/15 px-2 py-1 text-xs">
                  {tx(NOTE[n.code], { part: n.part ?? "" })}
                </p>
              ))}
              <div className="flex flex-wrap gap-2">
                {aiFor?.state !== "ok" && (
                  <button type="button" disabled={aiFor?.state === "loading"} onClick={() => void askAi()} className={chip(false)}>
                    {aiFor?.state === "loading" ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <Bot className="size-4" aria-hidden />}{" "}
                    {aiFor?.state === "loading" ? tx("AI đang đọc…") : tx("Nhờ AI đọc lại câu này")}
                  </button>
                )}
                {aiFor?.state === "ok" && (
                  <button type="button" onClick={() => setAi(null)} className={chip(false)}>
                    {tx("Xem lại cách đọc theo từ khoá")}
                  </button>
                )}
                <button type="button" onClick={() => onOpenBuilder(parsed.cfg, parsed.lightKey)} className={chip(false)}>
                  <Wrench className="size-4" aria-hidden /> {tx("Chưa đúng? Mở trong Tự dựng ngã tư để sửa")}
                </button>
              </div>
              {aiFor?.state === "error" && (
                <p className="rounded-lg bg-danger-soft px-2 py-1 text-xs text-danger-ink" role="alert">
                  {aiFor.error === "ai_rate_limited"
                    ? aiFor.reason === "global"
                      ? tx("Hôm nay AI đã đọc đủ số lượt cho phép của cả trang – mai thử lại, hoặc sửa câu cho rõ hơn.")
                      : tx("Máy này đã nhờ AI nhiều lần trong một giờ – chờ một lúc rồi thử lại.")
                    : tx("AI chưa đọc được lúc này – vẫn dùng cách đọc theo từ khoá ở trên.")}
                </p>
              )}
              {aiFor?.state === "ok" && (
                <p className="text-xs text-muted">{tx("AI chỉ đọc câu của bạn thành dữ liệu; thứ tự đi và căn cứ luật vẫn do Thuật toán E tính.")}</p>
              )}
            </section>

            <section className="grid gap-2 rounded-2xl border border-line bg-cream p-4 text-sm sm:p-5" aria-label={tx("Luật áp dụng cho tình huống này")}>
              <h3 className="text-base font-extrabold">{tx("Luật áp dụng cho tình huống này")}</h3>
              <p className="text-base font-extrabold">{order()}</p>
              {sol.status !== "ok" ? (
                <>
                  <p className="font-bold text-danger-ink">{tx("LUẬT KHÔNG ĐỦ XÁC ĐỊNH – máy không đoán.")}</p>
                  {sol.proof.map((p, k) => (
                    <p key={k}>{up(yt.line(p, scene, names.rename))}</p>
                  ))}
                  <p className="text-muted">{tx("Tình huống này nên hỏi thầy cô hoặc người có chuyên môn – máy chỉ trả lời khi luật nói rõ.")}</p>
                </>
              ) : (
                <>
                  {simOn && sim.runs ? (
                    <div className="rounded-xl border-2 border-ink bg-white p-3">
                      <SimStatus sim={sim} scene={scene} yt={yt} nameRel={names.nameOf} rename={names.rename} />
                    </div>
                  ) : (
                    <ol className="list-decimal pl-5">
                      {sol.proof.map((p, k) => (
                        <li key={k}>{up(yt.line(p, scene, names.rename))}</li>
                      ))}
                    </ol>
                  )}
                  {applied.map((a) => (
                    <div key={a.rule} className="grid gap-1 rounded-xl bg-white p-3">
                      <p className="font-bold">{tx("Áp dụng cho: {ds}", { ds: a.who.map(names.nameOf).join(yt.comma) })}</p>
                      {a.law.map((k) => (
                        <LawQuote key={k} k={k} open />
                      ))}
                      {a.other.length > 0 && (
                        <p className="text-xs text-muted">{tx("Căn cứ: {ds}", { ds: a.other.map((b) => yt.basis(b.label)).join("; ") })}</p>
                      )}
                    </div>
                  ))}
                  {applied.length === 0 && <p className="text-muted">{tx("Không xe nào phải nhường hay chờ – các xe đi không cắt đường nhau.")}</p>}
                </>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
