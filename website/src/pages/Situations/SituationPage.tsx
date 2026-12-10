// /tinh-huong/:id – một TÌNH HUỐNG TRÊN ĐƯỜNG (~60 giây): Xem → Dừng → Chọn (3 cách) → Thấy hậu quả + giải thích + căn
// cứ. Quét mã QR thầy cô in ra (ở lớp, ở nhà) là vào thẳng trang này – không cần đăng nhập.
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router";
import { useFrame } from "@react-three/fiber";
import { ArrowLeft, ArrowRight, Eye, Map as MapIcon, Play, QrCode, RotateCcw, Scale, ShieldCheck, Shuffle, TriangleAlert, Video } from "lucide-react";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { prefersReducedMotion } from "@/lib/webgl";
import { LAW36 } from "@/content/law36";
import { orTx, setDocumentMeta, situationMeta } from "@/seo/meta";
import { APPENDIX, QCVN41, SIGN_SOURCE } from "@/signs/qcvn41";
import { SignIcon } from "@/signs/SignIcon";
import { nextIn, useSituations } from "@/situations/content";
import { Spinner } from "@/components/ui";
import { actorsFor, movingPose, replay, type Moving, type Replay } from "@/situations/sim";
import { speedAt } from "@/situations/timeline";
import { useStreetAudio, type SourceKind, type StreetFrame } from "@/fx/street";
import { SituationScene, type CamMode, type SceneClock } from "@/situations/SituationScene";
import { STAGES, type Choice, type Outcome, type Situation } from "@/situations/types";
import { generateSituation, randomVariantSeed, signsOf } from "@/situations/variants";
import { useAuth } from "@/lib/auth";
import { saveSituationResult, type SitSaveState } from "@/lib/situationApi";
import { useDangerFx } from "@/components/fx/useDangerFx";
import { SoundToggle } from "@/components/fx/SoundToggle";
import { ReadAloud } from "@/components/fx/ReadAloud";
import { withChoices } from "@/fx/voice";
import { playSound } from "@/fx/sound";
import { fxActivityStart } from "@/fx/store";
import { lawRef, useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { QuoteLines } from "@/i18n/RefQuote";
import { num, useLang, useT } from "@/i18n";

type Phase = "intro" | "play" | "choose" | "result";

const OUTCOME: Record<Outcome, { text: string; cls: string }> = {
  safe: { text: "An toàn", cls: "bg-[#15803D] text-white" },
  near: { text: "Suýt va chạm", cls: "bg-[#B45309] text-white" },
  crash: { text: "Va chạm", cls: "bg-[#B91C1C] text-white" },
};

// Tiếng đường phố (GĐ4): loại máy xe của từng loại xe trong cảnh (người đi bộ, bóng, cửa xe… không có tiếng máy)
const STREET_KIND: Partial<Record<Situation["actors"][number]["kind"], SourceKind>> = {
  moto: "moto",
  cargo: "moto",
  car: "car",
  truck: "truck",
  bus: "truck",
  train: "truck",
  ambulance: "car",
  firetruck: "truck",
};

/** Vị trí các xe lúc t → khung tiếng đường phố (tai nghe = xe em; em đi xe đạp điện / xe máy điện → máy điện). */
function streetFrame(s: Situation, moving: readonly Moving[], t: number): StreetFrame | null {
  const me = moving.find((m) => m.a.kind === "me");
  if (!me) return null;
  const p = movingPose(me, t);
  const sources: StreetFrame["sources"][number][] = [];
  for (const m of moving) {
    const kind = STREET_KIND[m.a.kind];
    if (!kind) continue;
    const q = movingPose(m, t);
    const v = Math.max(0, speedAt(m.speed, t));
    sources.push({ id: m.a.id, kind, x: q.x, y: q.y, v });
    // xe ưu tiên làm nhiệm vụ: còi từ lúc kịch bản có tiếng còi (Luật 36 Điều 27)
    if ((m.a.kind === "ambulance" || m.a.kind === "firetruck") && t >= (s.sound?.from ?? 0)) sources.push({ id: m.a.id, kind: "siren", x: q.x, y: q.y, v });
  }
  return { ear: { x: p.x, y: p.y, h: p.h, v: Math.max(0, speedAt(me.speed, t)), engine: "electric" }, sources };
}

/** Đảo thứ tự lựa chọn theo mã tình huống (cố định – không để đáp án đúng luôn ở đầu). */
function shuffled<T>(list: readonly T[], seed: string): T[] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Dòng nhỏ báo đã lưu kết quả vào tài khoản / cần đăng nhập để lưu. */
function SaveNote({ state }: { state: SitSaveState | null }) {
  const tx = useTx("tinhHuong");
  if (state === "saved") return <p className="text-sm font-bold text-safe-ink">✓ {tx("Đã lưu vào tài khoản của em")}</p>;
  if (state === "guest")
    return (
      <p className="text-sm text-muted">
        <Rich
          text={tx("<l>Đăng nhập</l> để lưu kết quả các tình huống em đã làm.")}
          tags={{
            l: (c) => (
              <Link to="/dang-nhap" className="font-bold underline underline-offset-2">
                {c}
              </Link>
            ),
          }}
        />
      </p>
    );
  if (state === "not_allowed")
    return (
      <p className="text-sm text-muted">
        <Rich
          text={tx("Tài khoản chưa được lưu kết quả – <l>xem cần làm gì</l>.")}
          tags={{
            l: (c) => (
              <Link to="/ho-so" className="font-bold underline underline-offset-2">
                {c}
              </Link>
            ),
          }}
        />
      </p>
    );
  return null;
}

/** Đồng hồ cảnh (trong Canvas): chạy tới lúc dừng chọn / hết cảnh; chậm lại quanh lúc nguy hiểm khi xem hậu quả. */
function Driver({
  clock,
  phase,
  situation,
  result,
  slow,
  onDecision,
  onEnd,
  mark,
  onAlert,
}: {
  clock: MutableRefObject<SceneClock>;
  phase: Phase;
  situation: Situation;
  result: Replay | null;
  slow: boolean;
  onDecision: () => void;
  onEnd: () => void;
  mark: MutableRefObject<"none" | "near" | "crash">;
  /** Đúng lúc va chạm / lúc hai xe gần nhau nhất (suýt va chạm) – hiện cảnh báo đỏ / cam (GĐ2 bản sắc giao thông). */
  onAlert?: (level: "crash" | "near") => void;
}) {
  const fired = useRef(false);
  const alerted = useRef(false);
  useEffect(() => {
    fired.current = false;
    alerted.current = false;
  }, [phase, result]);
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    const c = clock.current;
    if (phase === "play") {
      c.t = Math.min(situation.decisionAt, c.t + dt);
      if (c.t >= situation.decisionAt && !fired.current) {
        fired.current = true;
        onDecision();
      }
    } else if (phase === "result" && result) {
      const end = result.crashAt !== null ? result.crashAt + 0.05 : situation.duration;
      // quay chậm quanh lúc nguy hiểm nhất: giảm dần / tăng dần tốc độ phát (không đổi đột ngột)
      const d = Math.abs(c.t - result.minAt);
      const k = d >= 1.6 ? 0 : d <= 0.6 ? 1 : 1 - (d - 0.6) / 1.0;
      const rate = slow ? 1 - 0.65 * k * k * (3 - 2 * k) : 1;
      c.t = Math.min(end, c.t + dt * rate);
      mark.current = result.outcome !== "safe" && c.t >= result.minAt - 0.6 ? (result.outcome === "crash" ? "crash" : "near") : "none";
      if (!alerted.current && result.outcome !== "safe" && c.t >= (result.crashAt ?? result.minAt)) {
        alerted.current = true;
        onAlert?.(result.outcome === "crash" ? "crash" : "near");
      }
      if (c.t >= end && !fired.current) {
        fired.current = true;
        onEnd();
      }
    }
  });
  return null;
}

export default function SituationPage() {
  const tx = useTx("tinhHuong");
  const { id } = useParams();
  const { list, loaded } = useSituations();
  const situation = list.find((s) => s.id === id);
  // ?bt=<hạt giống>: BIẾN THỂ do máy sinh (Thuật toán A) – cảnh khác, cùng câu hỏi / đáp án / căn cứ, đã mô phỏng kiểm chứng
  const [params] = useSearchParams();
  const bt = params.get("bt");
  const seed = bt !== null && /^[0-9]{1,10}$/.test(bt) && Number(bt) < 2 ** 32 ? Number(bt) : null;
  const variant = useMemo(() => (situation && seed !== null ? generateSituation(situation, seed) : null), [situation, seed]);
  if (!situation) return loaded ? <Navigate to="/tinh-huong" replace /> : <Spinner label={tx("Đang tải tình huống…")} />;
  if (variant?.ok)
    return <Player key={`${situation.id}:${variant.variant.seed}`} s={variant.situation} order={variant.variant.order} variantSeed={variant.variant.seed} />;
  return <Player key={situation.id} s={situation} />;
}

function Player({ s, order, variantSeed }: { s: Situation; order?: readonly number[]; variantSeed?: number }) {
  const tx = useTx("tinhHuong");
  const seo = useTx("seo");
  const lang = useLang();
  const { t } = useT();
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>("intro");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [ended, setEnded] = useState(false);
  const [cam, setCam] = useState<CamMode>("follow");
  const [reduced] = useState(prefersReducedMotion);
  const clock = useRef<SceneClock>({ t: 0 });
  const camRef = useRef<CamMode>("follow");
  camRef.current = cam;
  const mark = useRef<"none" | "near" | "crash">("none");
  const danger = useDangerFx();
  const streetMoving = useMemo(() => actorsFor(s, phase === "result" ? choice : null), [s, phase, choice]);
  useStreetAudio(() => streetFrame(s, streetMoving, clock.current.t), phase === "play" || (phase === "result" && !ended));
  const choices = useMemo(() => (order ? order.map((i) => s.choices[i]) : shuffled(s.choices, s.id)), [s, order]);
  const result = useMemo(() => (choice ? replay(s, choice) : null), [s, choice]);
  const next = nextIn(useSituations().list, s.id);
  const stage = STAGES[s.stage];
  // lưu kết quả vào tài khoản (chỉ khi đã đăng nhập): lần chọn thứ mấy trong lượt xem này
  const { user } = useAuth();
  const attempt = useRef(0);
  const [save, setSave] = useState<SitSaveState | null>(null);

  useEffect(() => {
    setDocumentMeta(situationMeta(s, orTx(seo, tx)));
  }, [s, seo, tx]);

  function start() {
    fxActivityStart();
    danger.clear();
    clock.current.t = 0;
    mark.current = "none";
    setChoice(null);
    setEnded(false);
    attempt.current = 0;
    setPhase(reduced ? "choose" : "play");
    if (reduced) clock.current.t = s.decisionAt;
  }
  function pick(c: Choice) {
    fxActivityStart();
    danger.clear();
    clock.current.t = s.decisionAt;
    mark.current = "none";
    setEnded(false);
    setChoice(c);
    setPhase("result");
    attempt.current += 1;
    if (!user) {
      setSave("guest");
      return;
    }
    setSave(null);
    void saveSituationResult(crypto.randomUUID(), s.id, c.id, attempt.current).then(setSave);
  }
  function replayAgain() {
    danger.clear();
    clock.current.t = s.decisionAt;
    mark.current = "none";
    setEnded(false);
    setPhase("choose");
    window.setTimeout(() => setPhase("result"), 0);
  }

  const panel = (
    <div className="grid gap-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-muted">
          {tx(stage.name)} · {tx("Tình huống {n}", { n: s.no })}
        </p>
        <h1 className="text-2xl">{tx(s.title)}</h1>
      </div>

      {phase === "intro" && (
        <>
          <p>{tx(s.brief)}</p>
          <ReadAloud lang={lang} text={tx(s.brief)} className="justify-self-start" />
          <button
            type="button"
            onClick={start}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-lg font-extrabold text-ink"
          >
            <Play className="size-5" aria-hidden /> {tx("Xem tình huống")}
          </button>
        </>
      )}

      {phase === "play" && (
        <p className="flex items-center gap-2 font-bold text-muted">
          <Eye className="size-5" aria-hidden /> {tx("Quan sát kỹ…")}
        </p>
      )}

      {phase === "choose" && (
        <>
          <div className="flex items-start gap-2">
            <p className="flex-1 text-lg font-bold">{tx(s.question)}</p>
            <ReadAloud
              lang={lang}
              compact
              text={() =>
                withChoices(
                  tx(s.question),
                  choices.map((c) => tx(c.text)),
                  t("voice.option"),
                )
              }
            />
          </div>
          <div className="grid gap-2">
            {choices.map((c, i) => (
              <button
                key={c.id}
                type="button"
                onClick={() => pick(c)}
                className="rounded-2xl border-2 border-line bg-white p-3 text-left font-bold hover:border-ink"
              >
                <span className="mr-2 inline-grid size-7 place-items-center rounded-full bg-ink text-sm text-white">{String.fromCharCode(65 + i)}</span>
                {tx(c.text)}
              </button>
            ))}
          </div>
        </>
      )}

      {phase === "result" && choice && result && (
        <>
          <p className={`rounded-2xl p-3 text-xl font-black ${OUTCOME[result.outcome].cls}`} aria-live="polite">
            {tx(OUTCOME[result.outcome].text)}
            {result.outcome === "crash" ? "!" : result.outcome === "near" ? ` – ${tx("thân xe chỉ cách {m} m", { m: num(result.minGap, 1) })}` : ""}
          </p>
          <p className="text-sm text-muted">{tx("Em chọn: {lua_chon}", { lua_chon: tx(choice.text) })}</p>
          <SaveNote state={save} />
          {ended || reduced ? (
            <>
              <ReadAloud
                lang={lang}
                label={tx("Đọc lời giải thích")}
                text={`${tx(choice.explain)} ${tx("Ghi nhớ: {bai_hoc}", { bai_hoc: tx(s.lesson) })}`}
                className="justify-self-start"
              />
              <p>{tx(choice.explain)}</p>
              <p className="rounded-2xl bg-primary-soft p-3 font-bold">💡 {tx(s.lesson)}</p>
              <Basis s={s} />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={replayAgain} className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-ink px-3 font-bold">
                  <Video className="size-4" aria-hidden /> {tx("Xem lại")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clock.current.t = s.decisionAt;
                    mark.current = "none";
                    setPhase("choose");
                  }}
                  className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-ink px-3 font-bold"
                >
                  <RotateCcw className="size-4" aria-hidden /> {tx("Chọn cách khác")}
                </button>
                {next && (
                  <Link to={`/tinh-huong/${next.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-2xl bg-primary px-3 font-extrabold">
                    {tx("Tình huống tiếp")} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                )}
              </div>
            </>
          ) : (
            <p className="font-bold text-muted">{tx("Xem chuyện gì xảy ra…")}</p>
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 flex flex-col bg-ink landscape-phone:flex-row lg:flex-row">
      <div ref={danger.shakeRef} className="relative min-h-[45dvh] flex-1 landscape-phone:min-h-0">
        <SafeCanvas
          className="absolute inset-0"
          fov={55}
          allowShadows={false}
          label={tx("Cảnh 3D tình huống: {ten}", { ten: tx(s.title) })}
          fallback={<p className="p-6 text-white">{tx("Máy không hiển thị được 3D – vẫn đọc và chọn được ở bảng bên cạnh.")}</p>}
        >
          <SituationScene situation={s} choice={phase === "result" ? choice : null} clock={clock} camMode={camRef} mark={mark} />
          <Driver
            clock={clock}
            phase={phase}
            situation={s}
            result={result}
            slow={!reduced}
            mark={mark}
            onDecision={() => setPhase("choose")}
            onEnd={() => {
              setEnded(true);
              if (result?.outcome === "safe") playSound("ui.correct");
            }}
            onAlert={(level) =>
              danger.fire(level, level === "near" && result ? tx("Thân xe chỉ cách {m} m", { m: num(result.minGap, 1) }) : tx("Đọc giải thích để biết vì sao"))
            }
          />
        </SafeCanvas>
        {s.sound && phase !== "intro" && <SoundCue clock={clock} sound={s.sound} />}
        {danger.overlay}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
          <Link
            to="/tinh-huong"
            className="pointer-events-auto inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white/90 px-3 font-bold whitespace-nowrap text-ink"
            aria-label={tx("Về danh sách tình huống")}
          >
            <ArrowLeft className="size-4" aria-hidden /> <span className="hidden sm:inline landscape-phone:hidden">{tx("Tình huống")}</span>
          </Link>
          <div className="pointer-events-auto flex gap-2">
            <SoundToggle className="bg-white/90" />
            <button
              type="button"
              onClick={() => setCam(cam === "follow" ? "top" : "follow")}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-white/90 px-3 font-bold whitespace-nowrap text-ink"
              aria-label={cam === "follow" ? tx("Nhìn từ trên cao") : tx("Nhìn sau lưng xe em")}
            >
              {cam === "follow" ? <MapIcon className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              <span className="hidden sm:inline landscape-phone:hidden">{cam === "follow" ? tx("Trên cao") : tx("Sau lưng")}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/tinh-huong/${s.id}?bt=${randomVariantSeed()}`)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-white/90 px-3 font-bold whitespace-nowrap text-ink"
              title={variantSeed !== undefined ? tx("Biến thể số {n}", { n: variantSeed }) : tx("Tình huống gốc")}
              aria-label={tx("Cảnh khác: máy dựng lại tình huống này với xe, tốc độ, vị trí khác")}
            >
              <Shuffle className="size-4" aria-hidden /> <span className="hidden sm:inline landscape-phone:hidden">{tx("Cảnh khác")}</span>
            </button>
            <Link
              to={`/tinh-huong/in?id=${s.id}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-white/90 px-3 font-bold whitespace-nowrap text-ink"
              aria-label={tx("In mã QR tình huống này")}
            >
              <QrCode className="size-4" aria-hidden /> <span className="hidden sm:inline landscape-phone:hidden">QR</span>
            </Link>
          </div>
        </div>
      </div>
      <aside className="max-h-[55dvh] overflow-y-auto bg-cream p-4 text-ink landscape-phone:max-h-none landscape-phone:w-[min(42%,22rem)] lg:max-h-none lg:w-[26rem]">
        {panel}
      </aside>
    </div>
  );
}

/** Dòng nhắc âm thanh (còi xe ưu tiên…) hiện từ lúc `from` của cảnh – đọc đồng hồ cảnh 4 lần / giây. */
function SoundCue({ clock, sound }: { clock: MutableRefObject<SceneClock>; sound: NonNullable<Situation["sound"]> }) {
  const tx = useTx("tinhHuong");
  const [on, setOn] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => setOn(clock.current.t >= sound.from), 250);
    return () => window.clearInterval(id);
  }, [clock, sound.from]);
  if (!on) return null;
  return (
    <p
      role="status"
      className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit animate-pulse rounded-full bg-danger-ink px-4 py-2 font-extrabold text-white motion-reduce:animate-none"
    >
      🔊 {tx(sound.text)}
    </p>
  );
}

/** Biển báo QCVN 41 có trong cảnh (theo cách bố trí của biến thể đang xem). */
function SignsInScene({ s }: { s: Situation }) {
  const tx = useTx("tinhHuong");
  const bb = useTx("bienBao");
  const codes = [...new Set(signsOf(s).flatMap((p) => p.codes))];
  if (codes.length === 0) return null;
  return (
    <div className="grid gap-2">
      <p className="font-bold">{tx("Biển báo trong cảnh")}</p>
      {codes.map((code) => {
        const sign = QCVN41[code];
        return (
          <details key={code} className="rounded-xl bg-cream p-2">
            <summary className="flex cursor-pointer items-center gap-2">
              <SignIcon code={code} size={40} />
              <span>
                <span className="font-bold">{tx("Biển số {so}", { so: code })}</span> – {bb(sign.name)}
              </span>
            </summary>
            {"meaning" in sign && sign.meaning && (
              <QuoteLines area="bienBao" lines={[sign.meaning.join(" ")]} className="mt-1 border-l-4 border-primary pl-2 italic text-muted" />
            )}
            <p className="mt-1 text-xs text-muted">
              {tx("{nguon}, {phu_luc} (trang {trang}). Hình vẽ đơn giản hoá theo quy cách Điều 11, Bảng 1.", {
                nguon: SIGN_SOURCE,
                phu_luc: tx(APPENDIX[sign.group]),
                trang: sign.page,
              })}
            </p>
          </details>
        );
      })}
    </div>
  );
}

function Basis({ s }: { s: Situation }) {
  const tx = useTx("tinhHuong");
  const lx = useTx("luat36");
  const laws = s.basis.laws ?? [];
  return (
    <section className="grid gap-2 rounded-2xl border border-line bg-white p-3 text-sm" aria-label={tx("Căn cứ")}>
      <SignsInScene s={s} />
      {laws.map((l) => {
        const law = LAW36[l.key];
        return (
          <details key={l.key}>
            <summary className="cursor-pointer font-bold">
              <Scale className="mr-1 inline size-4" aria-hidden />
              {tx("{dieu}, {khoan} Luật 36/2024/QH15: {y}", { dieu: lawRef(law.article, lx), khoan: lawRef(law.clause, lx), y: tx(l.gist) })}
            </summary>
            <QuoteLines area="luat36" lines={[law.lines.join(" ")]} className="mt-1 border-l-4 border-primary pl-2 italic text-muted" />
          </details>
        );
      })}
      {s.basis.skill && (
        <p>
          <ShieldCheck className="mr-1 inline size-4" aria-hidden />
          {tx(s.basis.skill)}
        </p>
      )}
      <p className="text-xs text-muted">
        <TriangleAlert className="mr-1 inline size-3" aria-hidden />
        {tx("Cảnh mô phỏng minh hoạ, tốc độ / khoảng cách là thông số trò chơi.")}{" "}
        <Link to="/minh-bach" className="underline">
          {tx("Tính minh bạch")}
        </Link>
      </p>
    </section>
  );
}

/** Tình huống 3D GỌN nằm trong bài học (/kien-thuc/:slug): cùng cảnh, cùng chấm hậu quả + căn cứ như trang tình huống,
 *  nhưng không chiếm toàn màn hình; nhiều tình huống thì chọn bằng thẻ. Tải riêng (lazy) khi cuộn tới. */
export function InlineSituations({ ids }: { ids: readonly string[] }) {
  const tx = useTx("tinhHuong");
  const { list, loaded } = useSituations();
  const items = ids.map((id) => list.find((s) => s.id === id)).filter((s): s is Situation => !!s);
  const [cur, setCur] = useState(0);
  if (items.length === 0) return loaded ? null : <Spinner label={tx("Đang tải tình huống…")} />;
  const s = items[Math.min(cur, items.length - 1)];
  return (
    <div className="grid gap-3">
      {items.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={tx("Chọn tình huống")}>
          {items.map((x, i) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={x === s}
              onClick={() => setCur(i)}
              className={`min-h-11 rounded-full border-2 px-4 text-sm font-bold ${x === s ? "border-ink bg-primary" : "border-line bg-white text-muted"}`}
            >
              {tx(x.title)}
            </button>
          ))}
        </div>
      )}
      <InlinePlayer key={s.id} s={s} />
    </div>
  );
}

function InlinePlayer({ s }: { s: Situation }) {
  const tx = useTx("tinhHuong");
  const lang = useLang();
  const { t } = useT();
  const [phase, setPhase] = useState<Phase>("intro");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [ended, setEnded] = useState(false);
  const [cam, setCam] = useState<CamMode>("follow");
  const [reduced] = useState(prefersReducedMotion);
  const clock = useRef<SceneClock>({ t: 0 });
  const camRef = useRef<CamMode>("follow");
  camRef.current = cam;
  const mark = useRef<"none" | "near" | "crash">("none");
  const danger = useDangerFx();
  const streetMoving = useMemo(() => actorsFor(s, phase === "result" ? choice : null), [s, phase, choice]);
  useStreetAudio(() => streetFrame(s, streetMoving, clock.current.t), phase === "play" || (phase === "result" && !ended));
  const choices = useMemo(() => shuffled(s.choices, s.id), [s]);
  const result = useMemo(() => (choice ? replay(s, choice) : null), [s, choice]);
  const { user } = useAuth();
  const attempt = useRef(0);
  const [save, setSave] = useState<SitSaveState | null>(null);

  function start() {
    fxActivityStart();
    danger.clear();
    clock.current.t = reduced ? s.decisionAt : 0;
    mark.current = "none";
    setChoice(null);
    setEnded(false);
    setPhase(reduced ? "choose" : "play");
  }
  function pick(c: Choice) {
    fxActivityStart();
    danger.clear();
    clock.current.t = s.decisionAt;
    mark.current = "none";
    setEnded(false);
    setChoice(c);
    setPhase("result");
    attempt.current += 1;
    if (!user) return setSave("guest");
    setSave(null);
    void saveSituationResult(crypto.randomUUID(), s.id, c.id, attempt.current).then(setSave);
  }

  return (
    <div className="grid overflow-hidden rounded-[var(--radius-card)] border border-line bg-cream lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div ref={danger.shakeRef} className="relative aspect-[4/3] w-full sm:aspect-[16/10] bg-ink lg:aspect-auto lg:min-h-[420px]">
        <SafeCanvas
          className="absolute inset-0"
          fov={55}
          allowShadows={false}
          label={tx("Cảnh 3D tình huống: {ten}", { ten: tx(s.title) })}
          fallback={<p className="p-6 text-white">{tx("Máy không hiển thị được 3D – vẫn đọc và chọn được ở bên cạnh.")}</p>}
        >
          <SituationScene situation={s} choice={phase === "result" ? choice : null} clock={clock} camMode={camRef} mark={mark} />
          <Driver
            clock={clock}
            phase={phase}
            situation={s}
            result={result}
            slow={!reduced}
            mark={mark}
            onDecision={() => setPhase("choose")}
            onEnd={() => {
              setEnded(true);
              if (result?.outcome === "safe") playSound("ui.correct");
            }}
            onAlert={(level) =>
              danger.fire(level, level === "near" && result ? tx("Thân xe chỉ cách {m} m", { m: num(result.minGap, 1) }) : tx("Đọc giải thích để biết vì sao"))
            }
          />
        </SafeCanvas>
        {s.sound && phase !== "intro" && <SoundCue clock={clock} sound={s.sound} />}
        {danger.overlay}
        <SoundToggle className="absolute left-2 top-2 bg-white/90" />
        <button
          type="button"
          onClick={() => setCam(cam === "follow" ? "top" : "follow")}
          className="absolute right-2 top-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/90 px-3 text-sm font-bold text-ink"
          aria-label={cam === "follow" ? tx("Nhìn từ trên cao") : tx("Nhìn sau lưng xe em")}
        >
          {cam === "follow" ? <MapIcon className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
          <span className="hidden sm:inline">{cam === "follow" ? tx("Trên cao") : tx("Sau lưng")}</span>
        </button>
      </div>
      <div className="grid content-start gap-3 p-4">
        <h3 className="text-xl">{tx(s.title)}</h3>
        {phase === "intro" && (
          <>
            <p>{tx(s.brief)}</p>
            <ReadAloud lang={lang} text={tx(s.brief)} className="justify-self-start" />
            <button
              type="button"
              onClick={start}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-lg font-extrabold text-ink"
            >
              <Play className="size-5" aria-hidden /> {tx("Xem tình huống")}
            </button>
          </>
        )}
        {phase === "play" && (
          <p className="flex items-center gap-2 font-bold text-muted">
            <Eye className="size-5" aria-hidden /> {tx("Quan sát kỹ…")}
          </p>
        )}
        {phase === "choose" && (
          <>
            <div className="flex items-start gap-2">
              <p className="flex-1 text-lg font-bold">{tx(s.question)}</p>
              <ReadAloud
                lang={lang}
                compact
                text={() =>
                  withChoices(
                    tx(s.question),
                    choices.map((c) => tx(c.text)),
                    t("voice.option"),
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              {choices.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => pick(c)}
                  className="rounded-2xl border-2 border-line bg-white p-3 text-left font-bold hover:border-ink"
                >
                  <span className="mr-2 inline-grid size-7 place-items-center rounded-full bg-ink text-sm text-white">{String.fromCharCode(65 + i)}</span>
                  {tx(c.text)}
                </button>
              ))}
            </div>
          </>
        )}
        {phase === "result" && choice && result && (
          <>
            <p className={`rounded-2xl p-3 text-xl font-black ${OUTCOME[result.outcome].cls}`} aria-live="polite">
              {tx(OUTCOME[result.outcome].text)}
              {result.outcome === "crash" ? "!" : result.outcome === "near" ? ` – ${tx("thân xe chỉ cách {m} m", { m: num(result.minGap, 1) })}` : ""}
            </p>
            <p className="text-sm text-muted">{tx("Em chọn: {lua_chon}", { lua_chon: tx(choice.text) })}</p>
            <SaveNote state={save} />
            {ended || reduced ? (
              <>
                <ReadAloud
                  lang={lang}
                  label={tx("Đọc lời giải thích")}
                  text={`${tx(choice.explain)} ${tx("Ghi nhớ: {bai_hoc}", { bai_hoc: tx(s.lesson) })}`}
                  className="justify-self-start"
                />
                <p>{tx(choice.explain)}</p>
                <p className="rounded-2xl bg-primary-soft p-3 font-bold">💡 {tx(s.lesson)}</p>
                <Basis s={s} />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      clock.current.t = s.decisionAt;
                      mark.current = "none";
                      setPhase("choose");
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-ink px-3 font-bold"
                  >
                    <RotateCcw className="size-4" aria-hidden /> {tx("Chọn cách khác")}
                  </button>
                  <Link to={`/tinh-huong/${s.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-2 border-line bg-white px-3 font-bold">
                    {tx("Mở toàn màn hình")} <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </div>
              </>
            ) : (
              <p className="font-bold text-muted">{tx("Xem chuyện gì xảy ra…")}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
