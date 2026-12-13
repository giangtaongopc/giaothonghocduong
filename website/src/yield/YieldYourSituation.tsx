// Thẻ "TÌNH HUỐNG CỦA BẠN" ("Luật chạy được" GĐ4 bước 1) – /mo-phong-tinh-huong-giao-thong?th=<câu>.
// Học sinh gõ tình huống bằng tiếng Việt → situationParse đọc theo từ khoá (chưa dùng AI) → hiện "Máy hiểu là…" để học
// sinh soát → Thuật toán E giải + cho xe chạy → "Luật áp dụng cho tình huống này" (trích nguyên văn Luật 36, căn cứ QCVN).
// Câu kể tự nhiên: nút "Nhờ AI đọc lại" gọi Edge Function situation-ai (Gemini, giới hạn lượt ở máy chủ – SQL 081); AI chỉ
// đọc câu, kết quả kiểm lại bằng fromAi. Sai chỗ nào thì mở sang Tự dựng ngã tư để sửa từng ô. Không lưu câu học sinh gõ.
// Thêm hình: ảnh thu nhỏ + bỏ EXIF ngay trên máy (photoShrink), gửi kèm câu cho AI đọc (giới hạn riêng 5 ảnh/giờ); hình
// gốc hiện cạnh cảnh 3D máy dựng lại để học sinh so. Không lưu ảnh.
// Khung "AI xem tình huống": AI tả cảnh (seen), hỏi lại khi chưa chắc (ask – bấm trả lời là AI đọc lại), chọn mã điều /
// khoản / điểm Luật 36 trong danh mục law36Rules.json (đã áp Luật 118/2025) – web hiện NGUYÊN VĂN từ danh mục, AI không
// viết chữ luật – và giải thích "Vì sao" (ghi rõ AI có thể sai). Hình / câu không phải câu hỏi xe nào đi trước
// (yieldScene=false) → không dựng ngã tư.
import { useEffect, useMemo, useRef, useState } from "react";
import { Bot, Camera, LoaderCircle, MessageCircleQuestion, Route, Sparkles, Square, Wrench, X } from "lucide-react";
import type { RuleUnit } from "../../supabase/functions/_shared/law36Prompt.ts";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { LawExcerptQuote, LawQuote } from "@/components/LawQuote";
import { useLang } from "@/i18n";
import { Button } from "@/components/ui";
import { buildScene, COLOR_NAME, CONTROLS, KINDS, LETTERS, MOVES, REL_NAME, type BuilderCfg } from "./builderModel";
import { appliedLaws } from "./lawExampleRules";
import { shrinkPhoto, type SituationPhoto } from "./photoShrink";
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
  const lang = useLang();
  const { tx } = yt;
  const [draft, setDraft] = useState(readText);
  const [text, setText] = useState(readText);
  const [simOn, setSimOn] = useState(true);
  const [camView, setCamView] = useState<CamView>("tren");
  const stage = useRef<HTMLDivElement>(null);
  const leftCol = useRef<HTMLDivElement>(null);
  useNoPageWheel(stage);
  useNoPageWheel(leftCol, undefined, "(min-width: 1024px)");

  // Hình tình huống (tuỳ chọn) – chỉ ở trong trang, gửi kèm khi nhờ AI đọc
  const [photo, setPhoto] = useState<SituationPhoto | null>(null);
  const [photoErr, setPhotoErr] = useState(false);
  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    setPhotoErr(false);
    try {
      setPhoto(await shrinkPhoto(f));
    } catch {
      setPhotoErr(true);
    }
  };

  // AI đọc lại (Edge Function situation-ai) – chỉ khi học sinh bấm; gắn với đúng câu + hình đã đọc
  const keyOf = (t: string, ph: SituationPhoto | null) => t + "#" + (ph?.id ?? "");
  const [ai, setAi] = useState<{
    key: string;
    state: "loading" | "ok" | "error";
    result?: ParseResult;
    model?: string;
    error?: string;
    reason?: string;
  } | null>(null);
  const aiFor = ai && ai.key === keyOf(text, photo) ? ai : null;
  const keyword = useMemo(() => (text.trim() ? parseSituation(text) : null), [text]);
  const parsed = aiFor?.state === "ok" && aiFor.result ? aiFor.result : keyword;
  const askAi = async (t = text, ph = photo) => {
    const key = keyOf(t, ph);
    setAi({ key, state: "loading" });
    const { readSituationAi } = await import("@/lib/situationAiApi");
    const r = await readSituationAi(t, ph ?? undefined, lang);
    setAi((cur) =>
      cur?.key !== key
        ? cur
        : "ai" in r
          ? { key, state: "ok", result: fromAi(r.ai), model: r.model }
          : { key, state: "error", error: r.error, reason: r.reason },
    );
  };
  const aiRes = aiFor?.state === "ok" ? aiFor.result : undefined;
  const findings = aiRes?.findings ?? [];
  // Danh mục Luật 36 (nguyên văn) – chỉ tải khi AI có chọn điều luật
  const [rules, setRules] = useState<Record<string, RuleUnit> | null>(null);
  useEffect(() => {
    if (findings.length && !rules)
      void import("../../supabase/functions/_shared/law36Rules.json").then((m) => setRules((m.default as { units: Record<string, RuleUnit> }).units));
  }, [findings.length, rules]);
  const answer = (opt: string) => {
    const q = aiRes?.ask?.question ?? "";
    const t = ((text.trim() ? text.trim() + "\n" : "") + `${q} – ${opt}`).slice(0, MAX);
    setDraft(t);
    setText(t);
    void askAi(t, photo);
  };
  const showYield = !!parsed && parsed.yieldScene !== false;
  const scene = useMemo(() => (parsed && showYield ? buildScene(parsed.cfg, parsed.lightKey ?? "", "") : null), [parsed, showYield]);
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
  const submit = (t: string, ph: SituationPhoto | null = photo) => {
    setDraft(t);
    setText(t);
    setSimOn(true);
    // có hình thì máy từ khoá không nhìn được → nhờ AI ngay
    if (ph && aiFor?.key !== keyOf(t, ph)) void askAi(t, ph);
  };
  const aiErrText = (a: { error?: string; reason?: string }) =>
    a.error === "ai_rate_limited"
      ? a.reason === "quota"
        ? tx("AI đã dùng hết lượt miễn phí hôm nay – mai thử lại; câu chữ vẫn được máy đọc theo từ khoá.")
        : a.reason === "global"
          ? tx("Hôm nay AI đã đọc đủ số lượt cho phép của cả trang – mai thử lại, hoặc sửa câu cho rõ hơn.")
          : photo
            ? tx("Máy này đã gửi nhiều hình trong một giờ – chờ một lúc rồi thử lại, hoặc gõ tình huống bằng chữ.")
            : tx("Máy này đã nhờ AI nhiều lần trong một giờ – chờ một lúc rồi thử lại.")
      : a.error === "image_invalid" || a.error === "image_too_big"
        ? tx("Hình này không gửi được – chọn hình chụp khác (JPG hoặc PNG).")
        : photo
          ? tx("AI chưa đọc được hình lúc này – thử lại, hoặc gõ tình huống bằng chữ.")
          : tx("AI chưa đọc được lúc này – vẫn dùng cách đọc theo từ khoá ở trên.");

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
            <Button type="submit" disabled={!draft.trim() && !photo}>
              <Sparkles className="size-4" aria-hidden /> {tx("Xem luật áp dụng")}
            </Button>
            <label className={`${chip(!!photo)} cursor-pointer focus-within:ring-2 focus-within:ring-primary`}>
              <Camera className="size-4" aria-hidden /> {photo ? tx("Đổi hình") : tx("Thêm hình")}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  void pickPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <span className="text-xs font-bold text-muted">{tx("Thử câu mẫu:")}</span>
            {SITUATION_SAMPLES.map((s, i) => (
              <button
                key={i}
                type="button"
                title={s}
                onClick={() => {
                  setPhoto(null);
                  submit(s, null);
                }}
                className={chip(text === s && !photo)}
              >
                {i + 1}
              </button>
            ))}
          </div>
          {photo && (
            <div className="flex items-start gap-2 rounded-xl bg-white p-2">
              <img src={photo.url} alt={tx("Hình tình huống bạn chọn")} className="h-16 w-24 shrink-0 rounded-lg object-cover" />
              <p className="min-w-0 flex-1 text-xs text-muted">
                {tx(
                  "Hình được thu nhỏ và xoá thông tin vị trí ngay trên máy bạn, chỉ gửi cho AI đọc một lần, không lưu lại. Gõ thêm một câu (bạn đi hướng nào, xe nào) để AI đọc đúng hơn.",
                )}
              </p>
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label={tx("Bỏ hình")}
                title={tx("Bỏ hình")}
                className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-line bg-white hover:border-ink/40"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )}
          <p className="text-xs text-muted">{tx("Chỉ chụp đường, xe, đèn, biển – không chụp rõ mặt người hay biển số xe.")}</p>
          {photoErr && (
            <p className="rounded-lg bg-danger-soft px-2 py-1 text-xs text-danger-ink" role="alert">
              {tx("Không mở được hình này – chọn hình JPG hoặc PNG khác.")}
            </p>
          )}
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
          ) : photo && aiFor ? (
            <img src={photo.url} alt={tx("Hình tình huống bạn chọn")} className="h-full w-full bg-ink/5 object-contain" />
          ) : (
            <div className="grid h-full place-items-center bg-cream p-6 text-center text-muted">
              {tx("Gõ tình huống (có thể thêm hình) rồi bấm Xem luật áp dụng – hoặc chọn một câu mẫu.")}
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
        {aiFor && photo && scene && (
          <figure className="grid gap-1.5 rounded-2xl border border-line bg-white p-3 text-sm shadow-sm">
            <img src={photo.url} alt={tx("Hình tình huống bạn chọn")} className="max-h-64 w-full rounded-xl object-contain" />
            <figcaption className="text-xs text-muted">{tx("Hình của bạn – so với cảnh máy dựng lại bên cạnh.")}</figcaption>
          </figure>
        )}
        {aiRes && (aiRes.seen || findings.length > 0 || aiRes.explain || aiRes.ask) && (
          <section className="grid gap-3 rounded-2xl border-2 border-ink bg-white p-4 text-sm shadow-sm sm:p-5" aria-label={tx("AI xem tình huống")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold">{tx("AI xem tình huống")}</h3>
              <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-muted">Gemini</span>
            </div>
            {aiFor?.model?.includes("lite") && (
              <p className="rounded-lg bg-primary/15 px-2 py-1 text-xs">
                {tx("Mẫu AI chính đã hết lượt hôm nay – đang dùng mẫu nhẹ hơn, có thể kém chính xác.")}
              </p>
            )}
            {aiRes.seen && (
              <div className="grid gap-0.5">
                <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{tx("AI thấy gì")}</p>
                <p>{aiRes.seen}</p>
              </div>
            )}
            {aiRes.ask && (
              <div className="grid gap-2 rounded-xl bg-primary/15 p-3">
                <p className="flex items-start gap-1.5 font-bold">
                  <MessageCircleQuestion className="mt-0.5 size-4 shrink-0" aria-hidden /> {aiRes.ask.question}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {aiRes.ask.options.map((o) => (
                    <button key={o} type="button" onClick={() => answer(o)} className={chip(false)}>
                      {o}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted">{tx("Chọn câu trả lời để AI đọc lại cho đúng hơn.")}</p>
              </div>
            )}
            {findings.length > 0 && (
              <div className="grid gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{tx("Điều luật liên quan")}</p>
                {findings.map((f, i) => (
                  <div key={i} className="grid gap-1 rounded-xl bg-cream p-3">
                    <p className="font-bold">{f.what}</p>
                    {!rules ? (
                      <LoaderCircle className="size-4 animate-spin text-muted" aria-hidden />
                    ) : (
                      f.laws
                        .filter((id) => rules[id])
                        .map((id) => (
                          <LawExcerptQuote
                            key={id}
                            l={rules[id]}
                            open
                            note={rules[id].amended ? tx("Đã sửa đổi theo Luật 118/2025/QH15, hiệu lực từ 01/07/2026.") : undefined}
                          />
                        ))
                    )}
                  </div>
                ))}
              </div>
            )}
            {aiRes.explain && (
              <div className="grid gap-0.5">
                <p className="text-xs font-extrabold uppercase tracking-wide text-muted">{tx("Vì sao")}</p>
                <p>{aiRes.explain}</p>
                <p className="text-xs text-muted">{tx("Lời giải thích do AI viết, có thể sai – hãy đọc nguyên văn điều luật ở trên.")}</p>
              </div>
            )}
            <p className="text-xs text-muted">
              {tx("AI có thể nhìn nhầm – hãy so lại với hình / câu của bạn. Đây là điều luật để hiểu, không phải kết luận xử phạt.")}
            </p>
          </section>
        )}
        {!parsed && aiFor?.state === "loading" ? (
          <section className="flex items-center gap-2 rounded-2xl border border-line bg-white p-4 text-sm font-bold shadow-sm sm:p-5" aria-live="polite">
            <LoaderCircle className="size-5 animate-spin" aria-hidden /> {tx("AI đang xem hình… (có thể mất đến một phút)")}
          </section>
        ) : !parsed && aiFor?.state === "error" ? (
          <p className="rounded-2xl bg-danger-soft p-4 text-sm text-danger-ink" role="alert">
            {aiErrText(aiFor)}
          </p>
        ) : parsed && !showYield ? (
          <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm shadow-sm sm:p-5" aria-label={tx("Máy hiểu là")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold">{tx("Máy hiểu là")}</h3>
              <span className="rounded-full bg-cream px-2 py-0.5 text-xs font-bold text-muted">
                {photo ? tx("AI đọc câu + hình (Gemini)") : tx("AI đọc (Gemini)")}
              </span>
            </div>
            <p>{tx("Đây không phải câu hỏi xe nào đi trước ở nút giao – máy không dựng ngã tư.")}</p>
            {findings.length === 0 && (
              <p className="text-muted">
                {tx("AI chưa tìm thấy điều luật nào liên quan rõ. Kể thêm bằng chữ: bạn đi xe gì, tới chỗ nào, các xe khác đi hướng nào.")}
              </p>
            )}
          </section>
        ) : !parsed || !scene || !sol || !names ? (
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
                  {aiFor?.state === "ok" ? (photo ? tx("AI đọc câu + hình (Gemini)") : tx("AI đọc (Gemini)")) : tx("đọc theo từ khoá")}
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
                    {aiFor?.state === "loading"
                      ? photo
                        ? tx("AI đang xem hình…")
                        : tx("AI đang đọc…")
                      : photo
                        ? tx("Nhờ AI đọc câu + hình")
                        : tx("Nhờ AI đọc lại câu này")}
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
                  {aiErrText(aiFor)}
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
