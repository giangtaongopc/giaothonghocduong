// CÂU TRONG ĐỀ THI: các câu thứ tự nhường đường Chương VI bộ 600 câu (Công văn 2262/CSGT-P5) đã mô tả lại thành cảnh
// (chuong6.ts) → dựng 3D, đặt cạnh hình gốc của đề; học sinh chọn phương án rồi mới xem đáp án chính thức + lời giải
// từng bước của Thuật toán E. Chỉ đưa câu máy giải KHỚP đáp án chính thức (câu lệch còn chờ thầy cô soát mô tả).
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, CircleCheck, CircleX, Play, Route, Square } from "lucide-react";
import { CHUONG6 } from "../../supabase/functions/_shared/algo/yield/chuong6.ts";
import { evaluateCase } from "../../supabase/functions/_shared/algo/yield/evaluate.ts";
import { RULESET_VERSION } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import { Button } from "@/components/ui";
import { RingNote } from "./RingNote";
import { SimBar, SimStatus, useSim } from "./SimPlayer";
import { useNoPageWheel, YieldScene3D } from "./YieldScene3D";
import { useYieldText } from "./yieldText";

/** Câu máy giải khớp đáp án chính thức – tính một lần (28 cảnh, rất nhanh). */
const CASES = CHUONG6.map((c) => ({ c, r: evaluateCase(c) }))
  .filter((x) => x.r.match)
  .sort((a, b) => a.c.so - b.c.so);

const lowerFirst = (x: string) => x.charAt(0).toLocaleLowerCase("vi") + x.slice(1);

const readSo = () => {
  const n = Number(new URLSearchParams(window.location.search).get("de"));
  return CASES.some((x) => x.c.so === n) ? n : CASES[0].c.so;
};

export function YieldOfficial() {
  const yt = useYieldText();
  const { tx } = yt;
  const [so, setSo] = useState(readSo);
  const [pick, setPick] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [view, setView] = useState<string>("tren");
  // "Luật chạy được": sau khi kiểm tra đáp án, cho các xe chạy theo đúng thứ tự luật (trước đó không cho – tránh lộ đáp án)
  const [simOn, setSimOn] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const leftCol = useRef<HTMLDivElement>(null);
  useNoPageWheel(stage);
  useNoPageWheel(leftCol, undefined, "(min-width: 1024px)");

  const i = CASES.findIndex((x) => x.c.so === so);
  const { c, r } = CASES[i];
  const sol = r.solution;
  const scene = c.scene;
  // chữ trên bong bóng: giữ chữ có sẵn trong tên ("Xe con (A)"), xe khác lần lượt nhận chữ còn trống A, B, C…
  const tags = useMemo(() => {
    const used = new Set(scene.vehicles.map((v) => v.label.match(/\(([A-H])\)$/)?.[1]).filter(Boolean));
    const free = "ABCDEFGH".split("").filter((x) => !used.has(x));
    return Object.fromEntries(scene.vehicles.map((v) => [v.id, v.label.match(/\(([A-H])\)$/)?.[1] ?? free.shift()!]));
  }, [scene]);
  /** Tên xe kèm chữ trên bong bóng: "Xe tải (B)". */
  const rename = (label: string) => {
    const v = scene.vehicles.find((x) => x.label === label);
    return v && !/\([A-H]\)$/.test(label) ? `${yt.vehicle(label)} (${tags[v.id]})` : undefined;
  };
  const nameOf = (id: string) => {
    const label = scene.vehicles.find((v) => v.id === id)?.label ?? id;
    return rename(label) ?? yt.vehicle(label);
  };
  const upFirst = (x: string) => x.charAt(0).toLocaleUpperCase("vi") + x.slice(1);
  const sim = useSim(scene, simOn && checked);

  const go = (n: number) => {
    setSo(n);
    setPick(null);
    setChecked(false);
    setSimOn(false);
    setView("tren");
  };
  // đường dẫn ?de=… mở đúng câu (chia sẻ được)
  useEffect(() => {
    const u = new URL(window.location.href);
    u.searchParams.set("de", String(so));
    window.history.replaceState(window.history.state, "", u);
  }, [so]);

  const views = useMemo(
    () => [{ id: "tren", t: tx("Trên cao") }, ...scene.vehicles.map((v) => ({ id: v.id, t: tx("Sau {xe}", { xe: lowerFirst(nameOf(v.id)) }) }))],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scene, tx, yt, tags],
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start 2xl:grid-cols-[minmax(0,1fr)_minmax(420px,26%)]">
      <div ref={leftCol} className="grid min-w-0 content-start gap-3 lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-6rem)] lg:flex-col">
        <div className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
          <Button variant="secondary" disabled={i === 0} onClick={() => go(CASES[i - 1].c.so)} aria-label={tx("Câu trước")}>
            <ChevronLeft className="size-5" aria-hidden />
          </Button>
          <select
            aria-label={tx("Chọn câu")}
            className="min-h-11 w-full min-w-0 truncate rounded-xl border-2 border-line bg-white px-3 font-bold transition-colors hover:border-ink/40"
            value={so}
            onChange={(e) => go(Number(e.target.value))}
          >
            {CASES.map((x) => (
              <option key={x.c.so} value={x.c.so}>
                {tx("Câu {so}", { so: x.c.so })} – {tx(x.c.question)}
              </option>
            ))}
          </select>
          <Button variant="secondary" disabled={i === CASES.length - 1} onClick={() => go(CASES[i + 1].c.so)} aria-label={tx("Câu sau")}>
            <ChevronRight className="size-5" aria-hidden />
          </Button>
        </div>
        <div className="flex shrink-0 flex-wrap gap-1.5" role="group" aria-label={tx("Góc nhìn")}>
          {checked &&
            (simOn ? (
              <button
                type="button"
                onClick={() => setSimOn(false)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border-2 border-ink bg-white px-3 text-xs font-bold shadow-sm sm:text-sm"
              >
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
            ))}
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
              className={`min-h-10 rounded-full border-2 px-3 text-xs font-bold shadow-sm transition-colors sm:text-sm ${view === v.id ? "border-ink bg-primary" : "border-line bg-white hover:border-ink/40"}`}
            >
              {v.t}
            </button>
          ))}
        </div>
        <div
          ref={stage}
          className="relative h-[min(75vw,calc(100svh-9rem))] w-full overflow-hidden rounded-2xl border border-line sm:h-[min(56.25vw,calc(100svh-9rem))] lg:h-auto lg:min-h-0 lg:flex-1"
        >
          <YieldScene3D
            scene={scene}
            tags={tags}
            me={view === "tren" ? null : view}
            camView={view === "tren" ? "tren" : "ba"}
            run={simOn && checked ? sim.run : null}
            className="h-full w-full"
          />
        </div>
        {simOn && checked && (
          <div className="grid shrink-0 gap-2">
            <SimBar sim={sim} tx={tx} />
            {sim.runs && <SimStatus sim={sim} scene={scene} yt={yt} nameRel={nameOf} rename={rename} compact />}
          </div>
        )}
        <p className="shrink-0 text-xs text-muted">
          {tx(
            "Cảnh 3D do máy dựng lại từ hình trong đề (mô tả: {ai}, chưa được thầy cô soát) – so với hình gốc bên cạnh. Đáp án theo bộ 600 câu hỏi sát hạch (Công văn 2262/CSGT-P5, Cục CSGT).",
            { ai: c.describedBy },
          )}
        </p>
      </div>

      <div className="grid min-w-0 content-start gap-4 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:pr-1">
        <section className="grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5" aria-label={tx("Câu {so}", { so })}>
          <p className="text-sm font-bold text-muted">
            {tx("Câu {so}", { so })} · {tx("Bộ 600 câu hỏi sát hạch")}
          </p>
          <img
            src={`/de-thi-600/cau-${so}.jpeg`}
            alt={tx("Hình câu {so} trong bộ 600 câu hỏi sát hạch", { so })}
            className="w-full rounded-xl border border-line"
            width={607}
            height={341}
          />
          <h3 className="text-base font-extrabold sm:text-lg">{tx(c.question)}</h3>
          <div className="grid gap-2" role="radiogroup" aria-label={tx("Phương án")}>
            {c.options.map((o, k) => {
              const right = checked && k === c.answer;
              const wrong = checked && k === pick && k !== c.answer;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={pick === k}
                  disabled={checked}
                  onClick={() => setPick(k)}
                  className={`flex min-h-11 items-start gap-3 rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                    right
                      ? "border-safe bg-safe-soft"
                      : wrong
                        ? "border-danger bg-danger-soft"
                        : pick === k
                          ? "border-ink bg-primary/20"
                          : "border-line bg-white hover:border-ink/40 hover:bg-cream"
                  }`}
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-sm font-extrabold text-white">{k + 1}</span>
                  <span className="pt-0.5">{o.text}</span>
                </button>
              );
            })}
          </div>
          {!checked ? (
            <Button disabled={pick === null} onClick={() => setChecked(true)}>
              <Play className="size-4" aria-hidden /> {tx("Kiểm tra")}
            </Button>
          ) : (
            <p
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-base font-extrabold ${pick === c.answer ? "bg-safe-soft text-safe-ink" : "bg-danger-soft text-danger-ink"}`}
              aria-live="polite"
            >
              {pick === c.answer ? <CircleCheck className="size-5" aria-hidden /> : <CircleX className="size-5" aria-hidden />}
              {pick === c.answer ? tx("Đúng rồi!") : tx("Chưa đúng – đáp án đúng là phương án {n}.", { n: c.answer + 1 })}
            </p>
          )}
        </section>

        {checked && (
          <section className="grid gap-2 rounded-2xl border border-line bg-cream p-4 text-sm" aria-label={tx("Lời giải từng bước")}>
            <h3 className="text-base font-extrabold">{tx("Lời giải từng bước")}</h3>
            {sol.layers.length > 0 && (
              <p className="font-extrabold">{tx("Thứ tự đi: {ds}", { ds: upFirst(sol.layers.map((l) => l.map(nameOf).join(" + ")).join(" → ")) })}</p>
            )}
            {sol.waiting.length > 0 && (
              <p>
                {tx("Phải chờ: {ds}", {
                  ds:
                    yt.list(
                      sol.waiting.map((w) => scene.vehicles.find((v) => v.id === w.id)?.label ?? w.id),
                      rename,
                    ) + yt.stop,
                })}
              </p>
            )}
            {simOn ? (
              <div className="rounded-xl border-2 border-ink bg-white p-3">
                <p className="mb-2 font-extrabold">{tx("Xe chạy theo luật – vì sao xe dừng, vì sao xe đi")}</p>
                <SimStatus sim={sim} scene={scene} yt={yt} nameRel={nameOf} rename={rename} />
              </div>
            ) : (
              <Button variant="secondary" onClick={() => setSimOn(true)}>
                <Route className="size-4" aria-hidden /> {tx("Xem các xe chạy theo luật")}
              </Button>
            )}
            <ol className="list-decimal pl-5">
              {sol.proof.map((p, k) => (
                <li key={k}>{upFirst(yt.line(p, scene, rename))}</li>
              ))}
            </ol>
            <RingNote scene={scene} basis={sol.edges.flatMap((e) => e.basis)} />
            <p className="text-xs text-muted">
              {tx("Căn cứ: {ds}", {
                ds: [...new Set([...sol.edges, ...sol.waiting].flatMap((e) => e.basis.map((b) => b.label)))].map(yt.basis).join("; ") || "–",
              })}{" "}
              · {tx("Bảng quy tắc {v}", { v: RULESET_VERSION })}
            </p>
            {i < CASES.length - 1 && (
              <Button variant="secondary" onClick={() => go(CASES[i + 1].c.so)}>
                {tx("Câu sau")} <ChevronRight className="size-4" aria-hidden />
              </Button>
            )}
          </section>
        )}
        <p className="text-xs text-muted">
          {tx("Đang có {n} câu: chỉ đưa câu mà lời giải của máy khớp đáp án chính thức. Câu máy giải lệch hoặc chưa mô tả được đang chờ thầy cô soát lại.", {
            n: CASES.length,
          })}
        </p>
      </div>
    </div>
  );
}
