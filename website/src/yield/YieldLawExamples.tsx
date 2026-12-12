// Thẻ "VÍ DỤ CỦA LUẬT" ("Luật chạy được" GĐ3) – trang /tu-dung-nga-tu?vd=<mã>.
// Mỗi ví dụ: khoản luật trích nguyên văn (LawQuote) + cảnh 3D cho xe chạy theo luật (SimPlayer) + "Đổi một điều" (cảnh
// gốc ↔ cảnh đổi) + câu trong đề thi cùng quy tắc + mở trong Tự dựng ngã tư để đổi thêm. Lời giải do Thuật toán E sinh.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRightLeft, BookOpenCheck, Route, Square, Wrench } from "lucide-react";
import { solve } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { LawQuote } from "@/components/LawQuote";
import { buildScene, KINDS, LETTERS, REL_PHRASE } from "./builderModel";
import { examQuestionsFor } from "./lawExampleRules";
import { LAW_EXAMPLES, type LawExample } from "./lawExamples";
import { SimBar, SimStatus, useSim } from "./SimPlayer";
import { useNoPageWheel, YieldScene3D, type CamView } from "./YieldScene3D";
import { useYieldText } from "./yieldText";

const readId = () => {
  const id = new URLSearchParams(window.location.search).get("vd");
  return LAW_EXAMPLES.some((e) => e.id === id) ? id! : LAW_EXAMPLES[0].id;
};

const chip = (on: boolean) =>
  `inline-flex min-h-10 items-center gap-1 rounded-full border-2 px-3 text-xs font-bold shadow-sm transition-colors sm:text-sm ${on ? "border-ink bg-primary" : "border-line bg-white hover:border-ink/40"}`;

export function YieldLawExamples({
  onOpenExam,
  onOpenBuilder,
}: {
  onOpenExam: (so: number) => void;
  onOpenBuilder: (ex: LawExample, changed: boolean) => void;
}) {
  const yt = useYieldText();
  const { tx } = yt;
  const [id, setId] = useState(readId);
  const [changed, setChanged] = useState(false);
  const [simOn, setSimOn] = useState(false);
  const [camView, setCamView] = useState<CamView>("tren");
  const stage = useRef<HTMLDivElement>(null);
  const leftCol = useRef<HTMLDivElement>(null);
  useNoPageWheel(stage);
  useNoPageWheel(leftCol, undefined, "(min-width: 1024px)");

  const ex = LAW_EXAMPLES.find((e) => e.id === id)!;
  const cur = changed && ex.contrast ? ex.contrast : ex;
  const cfg = cur.cfg;
  const scene = useMemo(() => buildScene(cfg, cur.lightKey ?? "", ""), [cfg, cur.lightKey]);
  const sol = useMemo(() => solve(scene), [scene]);
  const baseSol = useMemo(() => solve(buildScene(ex.cfg, ex.lightKey ?? "", "")), [ex]);
  const sim = useSim(scene, simOn);
  const exams = useMemo(() => examQuestionsFor(ex.rule), [ex.rule]);

  useEffect(() => {
    const u = new URL(window.location.href);
    u.searchParams.set("vd", id);
    window.history.replaceState(window.history.state, "", u);
  }, [id]);
  const choose = (x: string) => {
    setId(x);
    setChanged(false);
    setSimOn(false);
  };

  /** Tên xe theo góc nhìn của bạn – cùng cách gọi với trang Tự dựng ngã tư. */
  const rename = (label: string): string | undefined => {
    const v = scene.vehicles.find((x) => x.label === label);
    const c = v && cfg.veh[Number(v.id.slice(1)) - 1];
    if (!v || !c) return undefined;
    const chu = LETTERS[Number(v.id.slice(1)) - 1];
    if (c.rel === "ban") return tx("bạn ({chu})", { chu });
    const xe = tx(KINDS.find((k) => k.v === c.kind)!.t);
    return tx("{xe} {vitri} ({chu})", { xe: xe.charAt(0).toLocaleLowerCase("vi") + xe.slice(1), vitri: tx(REL_PHRASE[c.rel]), chu });
  };
  const nameOf = (vid: string) => {
    const label = scene.vehicles.find((v) => v.id === vid)?.label ?? vid;
    return rename(label) ?? yt.vehicle(label);
  };
  const up = (x: string) => x.charAt(0).toLocaleUpperCase("vi") + x.slice(1);
  const order = (s: typeof sol) => {
    if (s.status !== "ok") return tx("Luật không đủ xác định");
    const go = s.layers.map((l) => l.map(nameOf).join(" + ")).join(" → ");
    const wait = s.waiting.map((w) => nameOf(w.id)).join(yt.comma);
    return up(go || tx("Chưa xe nào được đi.")) + (wait ? " · " + tx("Phải chờ: {ds}", { ds: wait }) : "");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start 2xl:grid-cols-[minmax(0,1fr)_minmax(420px,28%)]">
      <div ref={leftCol} className="grid min-w-0 content-start gap-3 lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-6rem)] lg:flex-col">
        <label className="grid shrink-0 gap-1.5 text-sm font-bold">
          {tx("Chọn ví dụ")}
          <select
            className="min-h-11 w-full min-w-0 rounded-xl border-2 border-line bg-white px-3 font-bold transition-colors hover:border-ink/40"
            value={id}
            onChange={(e) => choose(e.target.value)}
          >
            {LAW_EXAMPLES.map((e, i) => (
              <option key={e.id} value={e.id}>
                {i + 1}. {tx(e.title)}
              </option>
            ))}
          </select>
        </label>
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
        <div
          ref={stage}
          className="relative h-[min(75vw,calc(100svh-9rem))] w-full overflow-hidden rounded-2xl border border-line sm:h-[min(56.25vw,calc(100svh-9rem))] lg:h-auto lg:min-h-0 lg:flex-1"
        >
          <YieldScene3D scene={scene} me="x1" camView={camView} run={simOn ? sim.run : null} className="h-full w-full" />
        </div>
        {simOn && (
          <div className="grid shrink-0 gap-2">
            <SimBar sim={sim} tx={tx} />
            {sim.runs && <SimStatus sim={sim} scene={scene} yt={yt} nameRel={nameOf} rename={rename} compact />}
          </div>
        )}
        <p className="shrink-0 text-xs text-muted">
          {tx("Xe A là bạn. Đoán trước xe nào đi, xe nào chờ – rồi bấm Chạy theo luật. Thứ tự đi và lời giải do Thuật toán E tính từ cảnh, không viết tay.")}
        </p>
      </div>

      <div className="grid min-w-0 content-start gap-4 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:pr-1">
        <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5" aria-label={tx(ex.title)}>
          <h3 className="text-lg font-extrabold">{tx(ex.title)}</h3>
          <p className="text-sm font-bold text-muted">{tx("Luật nói (trích nguyên văn):")}</p>
          {ex.law.map((k) => (
            <LawQuote key={k} k={k} open />
          ))}
        </section>

        <section className="grid gap-2 rounded-2xl border border-line bg-cream p-4 text-sm sm:p-5" aria-label={tx("Áp vào cảnh này")}>
          <h3 className="text-base font-extrabold">{tx("Áp vào cảnh này")}</h3>
          <p className="text-base font-extrabold">{order(sol)}</p>
          {simOn && sim.runs ? (
            <div className="rounded-xl border-2 border-ink bg-white p-3">
              <SimStatus sim={sim} scene={scene} yt={yt} nameRel={nameOf} rename={rename} />
            </div>
          ) : (
            <ol className="list-decimal pl-5">
              {sol.proof.map((p, k) => (
                <li key={k}>{up(yt.line(p, scene, rename))}</li>
              ))}
            </ol>
          )}
          {ex.contrast && (
            <div className="grid gap-2 border-t border-line pt-3">
              <p className="font-bold">{tx("Đổi một điều:")}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!changed} onClick={() => setChanged(false)} className={chip(!changed)}>
                  {tx("Cảnh gốc")}
                </button>
                <button type="button" aria-pressed={changed} onClick={() => setChanged(true)} className={chip(changed)}>
                  <ArrowRightLeft className="size-4" aria-hidden /> {tx(ex.contrast.label)}
                </button>
              </div>
              {changed && (
                <p className="rounded-xl bg-white p-2">
                  <b>{tx("Trước khi đổi:")}</b> {order(baseSol)}
                </p>
              )}
            </div>
          )}
          <button type="button" onClick={() => onOpenBuilder(ex, changed)} className={`${chip(false)} justify-self-start`}>
            <Wrench className="size-4" aria-hidden /> {tx("Mở trong Tự dựng ngã tư để đổi thêm")}
          </button>
        </section>

        <section className="grid gap-2 rounded-2xl border border-line bg-white p-4 text-sm sm:p-5" aria-label={tx("Câu trong đề thi cùng quy tắc")}>
          <h3 className="flex items-center gap-2 text-base font-extrabold">
            <BookOpenCheck className="size-5" aria-hidden /> {tx("Câu trong đề thi cùng quy tắc")}
          </h3>
          {exams.length ? (
            <div className="flex flex-wrap gap-2">
              {exams.map((so) => (
                <button key={so} type="button" onClick={() => onOpenExam(so)} className={chip(false)}>
                  {tx("Câu {so}", { so })}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-muted">{tx("Chưa có câu nào trong phần đã dựng lại của bộ 600 câu dùng quy tắc này.")}</p>
          )}
          <p className="text-xs text-muted">
            {tx(
              "Tình huống thực tế chỉ được thêm khi có nguồn kiểm chứng (văn bản, bài báo, ảnh của nhóm) – máy không tự bịa vụ việc. Ví dụ ở đây do nhóm dựng để minh hoạ đúng khoản luật.",
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
