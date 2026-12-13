// Thẻ "Đoạn đường" (GĐ5 – Luật chạy được): ba tình huống trên đoạn đường thẳng – gần trường học, công trường đang thi công,
// xe chữa cháy đi tới đám cháy. Cho xe chạy theo luật (roadSim), mỗi lúc nói rõ từng xe / người đang làm gì và vì sao,
// trích NGUYÊN VĂN khoản luật (danh mục law36Rules.json, đã áp Luật 118/2025) + ý nghĩa biển QCVN 41. "Đổi một điều" cho
// thấy luật làm cách đi thay đổi ra sao. Đường dẫn: ?dd=<tình huống>.
import { useEffect, useMemo, useState } from "react";
import { Camera, Flame, School, Shuffle, TrafficCone } from "lucide-react";
import type { RuleUnit } from "../../../supabase/functions/_shared/law36Prompt.ts";
import { LawExcerptQuote } from "@/components/LawQuote";
import { lawRef, useTx } from "@/i18n/tx";
import { QuoteLines } from "@/i18n/RefQuote";
import { APPENDIX, QCVN41, SIGN_SOURCE } from "@/signs/qcvn41";
import { SignIcon } from "@/signs/SignIcon";
import { KINDS } from "../builderModel";
import { SimBar, useClock } from "../SimPlayer";
import { CASE_SIGN, noteAt, poseAt, ROAD_CASES, ROAD_HALF, simulateRoad, type NoteCode, type RoadActor, type RoadCase } from "./roadSim";
import { RoadScene3D } from "./RoadScene3D";
import { CASE_INFO, LINE } from "./roadText";

const ICON: Record<RoadCase, typeof School> = { "truong-hoc": School, "cong-truong": TrafficCone, "dam-chay": Flame };

/** Lúc này xe đang phải chậm / dừng / nhường (nhãn vàng). */
const WAIT: readonly NoteCode[] = ["dung-nhuong-di-bo", "cho-xe-nguoc-chieu", "nhuong-uu-tien", "theo-sau", "khong-vuot"];

const pickCase = (): RoadCase => {
  const v = new URLSearchParams(window.location.search).get("dd");
  return (ROAD_CASES as readonly string[]).includes(v ?? "") ? (v as RoadCase) : "truong-hoc";
};

/** Mã khoản → "Điều 12 khoản 3 điểm a" (theo danh mục). */
const refOf = (u: RuleUnit | undefined, id: string, tx: (s: string, v?: Record<string, string | number>) => string) =>
  u ? `${lawRef(u.article, tx)}, ${lawRef(u.clause, tx)}` : id;

export function YieldRoadCases() {
  const tx = useTx("nhuongDuong");
  const lx = useTx("luat36");
  const bb = useTx("bienBao");
  const [c, setC] = useState<RoadCase>(pickCase);
  const [contrast, setContrast] = useState(false);
  // đám cháy: đoạn đường dài – mặc định máy quay bám theo xe chữa cháy (bấm "Xem toàn cảnh" để nhìn cả đoạn)
  const [follow, setFollow] = useState(() => pickCase() === "dam-chay");
  const [rules, setRules] = useState<Record<string, RuleUnit> | null>(null);
  useEffect(() => {
    void import("../../../supabase/functions/_shared/law36Rules.json").then((m) => setRules((m.default as { units: Record<string, RuleUnit> }).units));
  }, []);
  const r = useMemo(() => simulateRoad(c, contrast), [c, contrast]);
  const clock = useClock(r, true, r.moments);
  const choose = (k: RoadCase) => {
    setC(k);
    setContrast(false);
    setFollow(k === "dam-chay");
    const u = new URL(window.location.href);
    u.searchParams.set("dd", k);
    window.history.replaceState(window.history.state, "", u);
  };
  const info = CASE_INFO[c];
  const kindName = (a: RoadActor) =>
    a.kind === "hoc-sinh"
      ? tx("Học sinh {n}", { n: a.tag.slice(2) })
      : a.kind === "xe-chua-chay"
        ? tx("Xe chữa cháy {a}", { a: a.tag })
        : `${tx(KINDS.find((k) => k.v === a.kind)?.t ?? a.kind)} ${a.tag}`;
  const t = clock.t;
  const rows = r.actors.map((a) => {
    const n = noteAt(r, a.id, t);
    let text: string;
    let tone: "wait" | "go" | "done" | "idle" = "go";
    const name = kindName(a);
    if (n) {
      text = tx(n.code === "khong-vuot" && c === "dam-chay" ? "{a} đi sau xe chữa cháy, không vượt xe ưu tiên." : LINE[n.code], { a: name });
      tone = WAIT.includes(n.code) ? "wait" : n.code === "do-xe-chua-chay" ? "done" : "go";
    } else if (a.kind === "hoc-sinh") {
      const p = poseAt(r.frames[a.id], r.dt, t);
      const crossed = p.y > ROAD_HALF;
      text = tx(crossed ? "{a} đã qua đường, vào cổng trường." : "{a} đứng trên vỉa hè, chờ qua đường.", { a: name });
      tone = crossed ? "done" : "idle";
    } else {
      const p = poseAt(r.frames[a.id], r.dt, t);
      const gone = a.dir * (p.x - a.dir * a.len) > 58;
      text = tx(gone ? "{a} đã đi qua đoạn có tình huống." : "{a} đang chạy bình thường trên làn của mình.", { a: name });
      tone = gone ? "done" : "idle";
    }
    return { a, n, text, tone };
  });
  const tags: Record<string, string> = {};
  const tones: Record<string, "info" | "warn" | "danger" | "safe"> = {};
  for (const row of rows) {
    tags[row.a.id] = row.tone === "wait" ? `${row.a.tag} · ${tx("nhường")}` : row.a.tag;
    tones[row.a.id] = row.tone === "wait" ? "warn" : row.a.kind === "xe-chua-chay" && !contrast ? "danger" : row.n?.code === "qua-duong" ? "safe" : "info";
  }
  const laws = [...new Set(r.notes.flatMap((n) => n.laws))];
  const sign = CASE_SIGN[c] ? QCVN41[CASE_SIGN[c]!] : null;
  const focus = c === "dam-chay" ? "F" : "A";
  const dot = { wait: "bg-primary-dark", go: "bg-safe", done: "bg-muted/50", idle: "bg-line" } as const;
  const btn = "inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-3 text-sm font-bold transition-colors";
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start 2xl:grid-cols-[minmax(0,1fr)_minmax(420px,28%)]">
      <div className="grid min-w-0 content-start gap-3 lg:sticky lg:top-20 lg:flex lg:h-[calc(100svh-6rem)] lg:flex-col">
        <div className="flex flex-wrap gap-2" role="group" aria-label={tx("Chọn tình huống trên đường")}>
          {ROAD_CASES.map((k) => {
            const Icon = ICON[k];
            return (
              <button
                key={k}
                type="button"
                aria-pressed={c === k}
                onClick={() => choose(k)}
                className={`${btn} ${c === k ? "border-ink bg-primary" : "border-line bg-white hover:border-ink/40"}`}
              >
                <Icon className="size-4" aria-hidden /> {tx(CASE_INFO[k].title)}
              </button>
            );
          })}
        </div>
        <div className="relative h-[min(75vw,calc(100svh-9rem))] w-full overflow-hidden rounded-2xl border border-line sm:h-[min(56.25vw,calc(100svh-9rem))] lg:h-auto lg:min-h-0 lg:flex-1">
          <RoadScene3D
            key={`${c}${contrast}`}
            r={r}
            clock={clock.clock}
            t={t}
            tags={tags}
            tones={tones}
            follow={follow ? focus : null}
            className="h-full w-full"
          />
          <button
            type="button"
            aria-pressed={follow}
            onClick={() => setFollow((f) => !f)}
            className={`absolute right-2 top-2 ${btn} ${follow ? "border-ink bg-primary" : "border-line bg-white/90 hover:border-ink"}`}
          >
            <Camera className="size-4" aria-hidden /> {follow ? tx("Xem toàn cảnh") : tx("Máy quay theo xe {a}", { a: focus })}
          </button>
        </div>
        <SimBar sim={clock} tx={tx} />
      </div>
      <div className="grid min-w-0 content-start gap-4 lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto lg:pr-1">
        <section className="grid gap-2 rounded-2xl border-2 border-line bg-white p-4">
          <h2 className="text-lg font-extrabold">{tx(info.title)}</h2>
          <p className="text-sm">{tx(info.intro)}</p>
          <button
            type="button"
            aria-pressed={contrast}
            onClick={() => setContrast((x) => !x)}
            className={`${btn} w-fit ${contrast ? "border-ink bg-primary" : "border-line bg-white hover:border-ink"}`}
          >
            <Shuffle className="size-4" aria-hidden /> {tx("Đổi một điều: {x}", { x: tx(info.contrast) })}
          </button>
          {contrast && <p className="rounded-xl bg-cream p-2 text-sm">{tx(info.contrastWhy)}</p>}
        </section>
        <section className="grid gap-2 rounded-2xl border-2 border-line bg-white p-4" aria-live="polite">
          <h2 className="font-extrabold">{tx("Lúc này trên đường")}</h2>
          <ul className="grid gap-1.5 text-sm">
            {rows.map((row) => (
              <li key={row.a.id} className="flex gap-2">
                <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${dot[row.tone]}`} aria-hidden />
                <span>
                  {row.text}
                  {row.n && row.n.laws.length > 0 && (
                    <span className="block text-xs text-muted">
                      {tx("Căn cứ: {ds}", { ds: row.n.laws.map((id) => refOf(rules?.[id], id, lx)).join("; ") })}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="grid gap-2 rounded-2xl border-2 border-line bg-white p-4">
          <h2 className="font-extrabold">{tx("Căn cứ trong tình huống này")}</h2>
          {sign && (
            <details className="rounded-xl bg-cream p-2 text-sm" open>
              <summary className="flex cursor-pointer items-center gap-2">
                <SignIcon code={sign.code as keyof typeof QCVN41} size={40} />
                <span>
                  <span className="font-bold">{tx("Biển số {so}", { so: sign.code })}</span> – {bb(sign.name)}
                </span>
              </summary>
              {"meaning" in sign && sign.meaning && (
                <QuoteLines area="bienBao" lines={[sign.meaning.join(" ")]} className="mt-1 border-l-4 border-primary pl-2 italic text-muted" />
              )}
              <p className="mt-1 text-xs text-muted">
                {tx("{nguon}, {phu_luc} (trang {trang}).", { nguon: SIGN_SOURCE, phu_luc: tx(APPENDIX[sign.group]), trang: sign.page })}
              </p>
            </details>
          )}
          {!rules ? (
            <p className="text-sm text-muted">{tx("Đang tải…")}</p>
          ) : (
            laws
              .filter((id) => rules[id])
              .map((id) => (
                <LawExcerptQuote
                  key={id}
                  l={rules[id]}
                  note={rules[id].amended ? tx("Đã sửa đổi theo Luật 118/2025/QH15, hiệu lực từ 01/07/2026.") : undefined}
                />
              ))
          )}
          <p className="text-xs text-muted">
            {tx(
              "Trường học, máy thi công, toà nhà cháy là hình minh hoạ. Tốc độ, khoảng cách trong cảnh là số minh hoạ – luật chỉ nói phải giảm tốc độ, nhường đường, không ghi con số cho các tình huống này.",
            )}
          </p>
        </section>
      </div>
    </div>
  );
}
