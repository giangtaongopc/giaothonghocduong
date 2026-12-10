// Khung chung cho mọi màn: Giới thiệu → Chơi → Kết quả (điểm, sao, lỗi kèm giải thích, câu hỏi củng cố).
// SECURITY: phiên chơi do SERVER mở (start_session) để thời gian tính ở server; điểm nộp qua Edge Function.

import { Suspense, useCallback, useMemo, useRef, useState, type ComponentType } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeft, ArrowRight, BookOpen, Hand, MousePointerClick, Play, RotateCcw, Eye } from "lucide-react";
import type { LevelConfig } from "./levels/types";
import { clampScore, starsFor, type Mistake } from "./logic/scoring";
import { Mascot } from "@/components/Mascot";
import { Quiz } from "@/components/Quiz";
import { Button, HazardBar, LinkButton, Notice, Spinner, Stars } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { ApiError, startSession, submitScore } from "@/lib/api";
import { useProgress } from "@/lib/progress";
import { fxActivityStart } from "@/fx/store";
import { ACTIVE, HEAVY, LEVEL_HEAVY_IDS } from "./logic/heavy";
import { VehicleIcon } from "./components/VehicleIcon";
import { useLevelText } from "./levels/levelText";
import { useTx } from "@/i18n/tx";
import { useLang } from "@/i18n";
import { Rich } from "@/i18n/Rich";

export interface GameProps {
  /** Số giây kể từ khi bấm "Bắt đầu" (đồng hồ phía client, chỉ để ghi thời điểm lỗi). */
  elapsed: () => number;
  onFinish: (r: { score: number; mistakes: Mistake[] }) => void;
  onExit: () => void;
}

type SaveState =
  { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "unsaved" } | { kind: "error"; message: string } | { kind: "guest" } | { kind: "demo" };

const STAR_MESSAGES = [
  "Không sao – ai cũng cần luyện tập. Đọc phần giải thích rồi thử lại nhé!",
  "Khá rồi! Xem lại những chỗ chưa an toàn bên dưới nhé.",
  "Rất tốt! Sửa nốt lỗi bên dưới để đạt 3 sao.",
  "Xuất sắc! Bạn luôn chọn nơi tài xế nhìn thấy mình.",
];

const HOWTO_ICONS = [Eye, MousePointerClick, Hand];

/** Nơi quay về + dòng chữ nhỏ trên tiêu đề. Mặc định: bản đồ 3 trạm /choi, "Màn {order}". */
export interface LevelHome {
  to: string;
  label: string;
  eyebrow: string;
}

export function LevelShell({ config: raw, Game, home }: { config: LevelConfig; Game: ComponentType<GameProps>; home?: LevelHome }) {
  const lt = useLevelText();
  const tx = lt.tx;
  const config = useMemo(() => lt.level(raw), [lt, raw]);
  const back: LevelHome = home
    ? { ...home, label: tx(home.label), eyebrow: tx(home.eyebrow) }
    : { to: "/choi", label: tx("Bản đồ"), eyebrow: tx("Màn {n}", { n: config.order }) };
  const navigate = useNavigate();
  const [, setParams] = useSearchParams();
  const { user, profile } = useAuth();
  const recordLevel = useProgress((s) => s.recordLevel);
  const [phase, setPhase] = useState<"intro" | "playing" | "result">("intro");
  const [attempt, setAttempt] = useState(0);
  const [starting, setStarting] = useState(false);
  const [startNote, setStartNote] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; mistakes: Mistake[]; stars: number } | null>(null);
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const sessionId = useRef<string | null>(null);
  const startedAt = useRef(0);

  const canSave = !isDemoMode && !!user && !!profile;

  async function begin() {
    fxActivityStart(); // bắt đầu chơi → tự bật tiếng (trừ khi học sinh đã tự tắt)
    setStarting(true);
    setStartNote(null);
    sessionId.current = null;
    if (canSave) {
      try {
        sessionId.current = await startSession(config.id);
      } catch (e) {
        setStartNote(e instanceof ApiError ? e.message : "Không kết nối được máy chủ – lượt này sẽ không được lưu điểm.");
      }
    }
    startedAt.current = performance.now();
    setStarting(false);
    setResult(null);
    setSave({ kind: "idle" });
    setAttempt((a) => a + 1);
    setPhase("playing");
  }

  const elapsed = useCallback(() => (performance.now() - startedAt.current) / 1000, []);

  const finish = useCallback(
    async (r: { score: number; mistakes: Mistake[] }) => {
      const score = clampScore(r.score, config.maxScore);
      const stars = starsFor(score, config.maxScore, r.mistakes.length);
      setResult({ score, mistakes: r.mistakes, stars });
      recordLevel(config.id, score, stars);
      setPhase("result");
      if (isDemoMode) return setSave({ kind: "demo" });
      if (!sessionId.current) return setSave({ kind: "guest" });
      setSave({ kind: "saving" });
      try {
        const res = await submitScore(sessionId.current, score, r.mistakes.slice(0, 200));
        // Tài khoản chưa đủ điều kiện lưu điểm (chưa xác minh email / hồ sơ thiếu / chờ phụ huynh) – máy chủ quyết định
        setSave({ kind: res.saved === false ? "unsaved" : "saved" });
      } catch (e) {
        setSave({ kind: "error", message: e instanceof ApiError ? e.message : "Chưa lưu được điểm." });
      } finally {
        sessionId.current = null;
      }
    },
    [config.id, config.maxScore, recordLevel],
  );

  const exit = useCallback(() => navigate(back.to), [navigate, back.to]);

  if (phase === "playing") {
    return (
      <Suspense fallback={<LoadingTip />}>
        <Game key={attempt} elapsed={elapsed} onFinish={finish} onExit={exit} />
      </Suspense>
    );
  }

  if (phase === "result" && result) {
    return <ResultScreen config={config} result={result} save={save} home={back} onReplay={() => setPhase("intro")} />;
  }

  // Giới thiệu
  return (
    <div className="fixed inset-0 overflow-y-auto bg-cream">
      <HazardBar />
      <div className="mx-auto flex min-h-[calc(100%-8px)] max-w-xl flex-col px-4 py-6">
        <Link to={back.to} className="inline-flex min-h-11 items-center gap-2 self-start font-bold text-muted hover:text-ink">
          <ArrowLeft className="size-5" aria-hidden /> {back.label}
        </Link>
        <div className="mt-2 flex flex-1 flex-col justify-center">
          <div className="card p-6 md:p-8">
            <div className="flex items-center gap-4">
              <Mascot mood="smile" wave className="h-28 w-auto shrink-0" />
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-muted">{back.eyebrow}</p>
                <h1 className="text-3xl">{config.title}</h1>
                <p className="mt-1 text-muted">{config.tagline}</p>
              </div>
            </div>
            <p className="mt-5 rounded-2xl bg-primary-soft p-4 font-bold">🎯 {config.lesson}</p>
            <h2 className="mt-6 text-lg">{tx("Cách chơi")}</h2>
            <ol className="mt-3 grid gap-3">
              {config.howTo.map((h, i) => {
                const Icon = HOWTO_ICONS[i % HOWTO_ICONS.length];
                return (
                  <li key={h} className="flex items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-cream">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span>{h}</span>
                  </li>
                );
              })}
            </ol>
            {config.chooseVehicle && (
              <fieldset className="mt-6">
                <legend className="text-lg font-extrabold">{tx("Chọn xe lớn")}</legend>
                <p className="mt-1 text-sm text-muted">
                  {tx("Mỗi loại xe có vùng mù khác nhau – tính từ kích thước cabin, vị trí ghế lái và gương của xe đó.")}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {LEVEL_HEAVY_IDS.map((id) => {
                    const on = ACTIVE.id === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setParams((p) => (p.set("xe", id), p), { replace: true })}
                        className={`flex min-h-11 flex-col items-center gap-1 rounded-2xl border-2 p-2 text-xs font-bold leading-tight transition-colors ${
                          on ? "border-ink bg-primary-soft" : "border-line bg-white hover:border-primary"
                        }`}
                      >
                        <VehicleIcon id={id} className="h-8 w-auto" />
                        <span className="first-letter:uppercase">{tx(HEAVY[id].name)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
            <div className="mt-6 grid gap-3">
              {isDemoMode ? (
                <Notice tone="info">{tx("Chế độ demo: bạn chơi được đầy đủ, nhưng điểm không lưu lên bảng xếp hạng.")}</Notice>
              ) : !user || !profile ? (
                <Notice tone="warn">
                  {tx("Bạn đang chơi thử – điểm sẽ không được lưu.")}{" "}
                  <Link to={`/dang-nhap?from=${encodeURIComponent(window.location.pathname)}`} className="font-bold underline underline-offset-4">
                    {tx("Đăng nhập để lưu điểm")}
                  </Link>
                </Notice>
              ) : null}
              {startNote && <Notice tone="warn">{tx(startNote)}</Notice>}
              <Button size="lg" onClick={begin} loading={starting}>
                <Play className="size-5" aria-hidden /> {tx("Bắt đầu")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadingTip() {
  const tx = useTx("choi");
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
      <Mascot mood="think" className="h-32 w-auto" />
      <Spinner label={tx("Đang dựng ngã tư 3D…")} />
      <p className="max-w-sm text-muted">{tx("Mẹo: Nếu bạn không nhìn thấy tài xế qua gương, tài xế cũng không nhìn thấy bạn.")}</p>
    </div>
  );
}

function ResultScreen({
  config,
  result,
  save,
  home,
  onReplay,
}: {
  config: LevelConfig;
  result: { score: number; mistakes: Mistake[]; stars: number };
  save: SaveState;
  home: LevelHome;
  onReplay: () => void;
}) {
  const grouped = new Map<string, number>();
  const tx = useTx("choi");
  const lang = useLang();
  for (const m of result.mistakes) grouped.set(m.code, (grouped.get(m.code) ?? 0) + 1);

  return (
    <div className="fixed inset-0 overflow-y-auto bg-cream">
      <HazardBar />
      <div className="mx-auto grid max-w-2xl gap-6 px-4 py-8">
        <section className="card flex flex-col items-center p-6 text-center md:p-8" aria-live="polite">
          <Mascot mood={result.stars >= 2 ? "happy" : "think"} wave={result.stars === 3} className="h-32 w-auto" />
          <p className="mt-2 text-sm font-bold uppercase tracking-wide text-muted">{tx("Kết quả · {ten}", { ten: config.title })}</p>
          <p className="mt-1 text-6xl font-extrabold">
            {result.score}
            <span className="text-2xl text-muted">/{config.maxScore}</span>
          </p>
          <div className="mt-2">
            <Stars count={result.stars} size="lg" />
          </div>
          <p className="mt-3 max-w-md text-lg">{tx((config.starMessages ?? STAR_MESSAGES)[result.stars])}</p>
          <div className="mt-4 w-full">
            {save.kind === "saving" && <Notice tone="info">{tx("Đang lưu điểm…")}</Notice>}
            {save.kind === "saved" && <Notice tone="safe">{tx("Đã lưu điểm vào bảng xếp hạng tuần này.")}</Notice>}
            {save.kind === "error" && <Notice tone="warn">{tx(save.message)}</Notice>}
            {save.kind === "unsaved" && (
              <Notice tone="warn">
                <Rich
                  text={tx("Điểm chưa được lưu vì tài khoản chưa hoàn tất. <l>Xem cần làm gì</l>.")}
                  tags={{
                    l: (c) => (
                      <Link to="/ho-so" className="font-bold underline underline-offset-4">
                        {c}
                      </Link>
                    ),
                  }}
                />
              </Notice>
            )}
            {save.kind === "guest" && (
              <Notice tone="warn">
                <Rich
                  text={tx("Điểm chưa được lưu. <l>Đăng nhập</l> để lưu điểm và nhận chứng nhận.")}
                  tags={{
                    l: (c) => (
                      <Link to={`/dang-nhap?from=${encodeURIComponent(window.location.pathname)}`} className="font-bold underline underline-offset-4">
                        {c}
                      </Link>
                    ),
                  }}
                />
              </Notice>
            )}
            {save.kind === "demo" && <Notice tone="info">{tx("Chế độ demo – điểm không được lưu lên máy chủ.")}</Notice>}
          </div>
        </section>

        {grouped.size > 0 && (
          <section className="card p-6">
            <h2 className="text-xl">{tx("Những chỗ cần nhớ")}</h2>
            <ul className="mt-4 grid gap-3">
              {[...grouped.entries()].map(([code, n]) => {
                const info = config.mistakeInfo[code];
                return (
                  <li key={code} className="rounded-2xl border border-danger/30 bg-danger-soft p-4">
                    <p className="font-bold text-danger-ink">
                      {info?.title ?? code}
                      {n > 1 && ` (×${n})`}
                    </p>
                    {info && <p className="mt-1">{info.explain}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {config.quiz.length > 0 && <Quiz questions={config.quiz} title={tx("Câu hỏi củng cố")} speakLang={lang} />}

        <nav className="grid gap-3 sm:grid-cols-3" aria-label={tx("Tiếp theo")}>
          <Button variant="secondary" onClick={onReplay}>
            <RotateCcw className="size-5" aria-hidden /> {tx("Chơi lại")}
          </Button>
          <LinkButton to={`/kien-thuc/${config.lessonSlug}`} variant="secondary">
            <BookOpen className="size-5" aria-hidden /> {tx("Bài học")}
          </LinkButton>
          <LinkButton to={home.to}>
            {home.to === "/choi" ? tx("Màn khác") : home.label} <ArrowRight className="size-5" aria-hidden />
          </LinkButton>
        </nav>
      </div>
    </div>
  );
}
