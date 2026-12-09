// "Xe nào đi trước?" – chế độ XẾP HẠNG: máy chủ chọn câu từ kho đã duyệt, chỉ gửi cảnh + chữ phương án; máy chủ chấm
// (Edge Function yield-play). Đáp án, lời giải, căn cứ chỉ hiện SAU khi trả lời. Đăng nhập + đủ điều kiện thì điểm vào
// bảng xếp hạng.
import { useEffect, useState } from "react";
import { CheckCircle2, Timer, Trophy, XCircle } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { deviceId } from "@/lib/contestRoomsApi";
import { yieldRankAnswer, yieldRankItem, yieldRankStart, type YieldRankItem, type YieldRankResult, type YieldRankStart } from "@/lib/yieldApi";
import { RingNote } from "./RingNote";
import { YieldScene3D } from "./YieldScene3D";
import { answerFx } from "@/components/fx/answerFx";
import { RoadProgress } from "@/components/fx/RoadProgress";
import { fxActivityStart } from "@/fx/store";
import { useLang } from "@/i18n";
import { useYieldText } from "./yieldText";

export function YieldRanked() {
  const [session, setSession] = useState<YieldRankStart | null>(null);
  const [item, setItem] = useState<YieldRankItem | null>(null);
  const [result, setResult] = useState<YieldRankResult | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [total, setTotal] = useState({ points: 0, right: 0 });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);
  const yt = useYieldText();
  const { tx } = yt;
  const loc = useLang() === "vi" ? "vi-VN" : "en-US";

  // đồng hồ theo giờ máy chủ (lệch giờ máy học sinh không ảnh hưởng)
  useEffect(() => {
    if (!item || result) return;
    const skew = Date.parse(item.server_now) - Date.now();
    const tick = () => setLeft(Math.max(0, Math.ceil((Date.parse(item.deadline_at) - (Date.now() + skew)) / 1000)));
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [item, result]);

  const run = async <T,>(f: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    setErr("");
    try {
      return await f();
    } catch (e) {
      setErr((e as Error).message);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const start = async (count: 5 | 10) => {
    const s = await run(() => yieldRankStart(deviceId(), count));
    if (!s) return;
    setSession(s);
    setTotal({ points: 0, right: 0 });
    setMarks([]);
    setDone(false);
    await load(s, 0);
  };
  const load = async (s: YieldRankStart, idx: number) => {
    const it = await run(() => yieldRankItem(s, idx));
    if (!it) return;
    setItem(it);
    setPick(it.result?.choice ?? null);
    setResult(it.result ?? null);
  };
  const [marks, setMarks] = useState<boolean[]>([]);
  const answer = async (i: number, el?: Element) => {
    if (!session || !item || pick !== null) return;
    fxActivityStart(); // thao tác chạm – mở tiếng trước khi máy chủ chấm xong
    setPick(i);
    const r = await run(() => yieldRankAnswer(session, item.idx, i));
    if (!r) return setPick(null);
    answerFx(r.is_correct, el);
    setMarks((m) => {
      const n = [...m];
      n[item.idx] = r.is_correct;
      return n;
    });
    setResult(r);
    setTotal((t) => ({ points: t.points + r.points, right: t.right + (r.is_correct ? 1 : 0) }));
  };
  const next = () => {
    if (!session || !item) return;
    if (item.idx + 1 >= item.total) setDone(true);
    else void load(session, item.idx + 1);
  };

  if (!session || done)
    return (
      <div className="grid gap-3">
        {done && (
          <Notice tone="safe">
            <Trophy className="mr-1 inline size-5" aria-hidden />{" "}
            {tx("Xong lượt: đúng {d}/{n} câu, {p} điểm.", { d: total.right, n: item?.total ?? 0, p: total.points.toLocaleString(loc) })}
          </Notice>
        )}
        <p>{tx("Máy chủ chọn câu từ kho đã được thầy cô duyệt và chấm điểm; trả lời nhanh được nhiều điểm hơn. Đăng nhập để điểm vào bảng xếp hạng.")}</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => start(5)} disabled={busy}>
            {tx("Chơi {n} câu", { n: 5 })}
          </Button>
          <Button variant="secondary" onClick={() => start(10)} disabled={busy}>
            {tx("Chơi {n} câu", { n: 10 })}
          </Button>
        </div>
        {err && <Notice tone="warn">{err}</Notice>}
      </div>
    );
  if (!item) return err ? <Notice tone="warn">{err}</Notice> : <Spinner label={tx("Đang lấy câu…")} />;
  const q = item.question;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="w-full min-w-0 self-start overflow-hidden rounded-2xl border border-line bg-white">
        <YieldScene3D scene={q.scene} className="aspect-[4/3] w-full" />
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <p className="flex items-center justify-between text-sm font-bold">
          <span>{tx("{p} điểm", { p: total.points.toLocaleString(loc) })}</span>
          {!result && (
            <span className={left <= 10 ? "text-danger-ink" : ""}>
              <Timer className="mr-1 inline size-4" aria-hidden />
              {tx("{n} giây", { n: left })}
            </span>
          )}
        </p>
        <RoadProgress current={item.idx + 1} total={item.total} marks={marks} />
        <p className="text-lg font-bold">{tx(q.question)}</p>
        <div className="grid gap-2">
          {q.options.map((text, i) => {
            const state = !result ? "" : i === result.answer ? "border-safe bg-safe-soft" : i === pick ? "border-danger bg-danger-soft" : "opacity-60";
            return (
              <button
                key={i}
                type="button"
                disabled={pick !== null || busy || left === 0}
                onClick={(e) => answer(i, e.currentTarget)}
                className={`min-h-11 rounded-2xl border-2 border-line bg-white p-3 text-left font-semibold ${state}`}
              >
                <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-ink text-xs text-white">{String.fromCharCode(65 + i)}</span>
                {yt.option(text, q.scene)}
              </button>
            );
          })}
        </div>
        {!result && left === 0 && (
          <Button variant="secondary" onClick={() => load(session, item.idx)}>
            {tx("Hết giờ – xem đáp án")}
          </Button>
        )}
        {result && (
          <section className="grid gap-2 rounded-2xl border border-line bg-cream p-3 text-sm" aria-live="polite">
            {result.is_correct ? (
              <p className="flex items-center gap-2 text-base font-extrabold text-safe-ink">
                <CheckCircle2 className="size-5" aria-hidden /> {tx("Chính xác! +{p} điểm", { p: result.points })}
              </p>
            ) : (
              <>
                <p className="flex items-center gap-2 text-base font-extrabold text-danger-ink">
                  <XCircle className="size-5" aria-hidden />{" "}
                  {result.misconception ? tx("Chưa đúng – hiểu sai: “{ten}”.", { ten: tx(result.misconception.name) }) : tx("Chưa đúng.")}
                </p>
                {result.misconception && <p>{tx(result.misconception.fix)}</p>}
              </>
            )}
            <ol className="list-decimal pl-5">
              {result.proof.map((p, i) => (
                <li key={i}>{yt.line(p, q.scene)}</li>
              ))}
            </ol>
            <RingNote scene={q.scene} basis={result.basis} />
            <p className="text-xs text-muted">{tx("Căn cứ: {ds}", { ds: result.basis.map((b) => yt.basis(b.label)).join("; ") })}</p>
            {result.saved && !result.saved.logged_in && <p className="text-xs text-muted">{tx("Đăng nhập để điểm được lưu vào bảng xếp hạng.")}</p>}
            <Button onClick={next} disabled={busy}>
              {item.idx + 1 >= item.total ? tx("Xem kết quả") : tx("Câu tiếp")}
            </Button>
          </section>
        )}
        {err && <Notice tone="warn">{err}</Notice>}
      </div>
    </div>
  );
}
