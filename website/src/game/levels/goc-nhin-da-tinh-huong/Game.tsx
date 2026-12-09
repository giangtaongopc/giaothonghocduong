// Màn "Góc nhìn đa tình huống" – trang TỔNG HỢP kiến thức: người chơi tự chọn bất kỳ tình huống nào trong danh sách
// (khởi động "Ngồi ghế tài xế" và các tình huống động), không đi theo thứ tự, chơi lại tuỳ ý. Bấm "Kết thúc và lưu điểm"
// để nộp: điểm = trung bình điểm cao nhất của mọi mục đang có (chưa chơi tính 0) – score.ts.

import { lazy, Suspense, useCallback, useMemo, useState, type ComponentType } from "react";
import {
  ArrowLeftRight,
  Armchair,
  Bus,
  CircleCheck,
  CornerUpRight,
  Flag,
  Footprints,
  Moon,
  Play,
  RotateCcw,
  School,
  TrafficCone,
  Truck,
  Undo2,
  Users,
  X,
} from "lucide-react";
import type { GameProps } from "../../LevelShell";
import type { Mistake } from "../../logic/scoring";
import { Button, HazardBar, Spinner } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { DEFAULT_HEAVY, HEAVY, setHeavy } from "../../logic/heavy";
import { DynGame } from "./DynGame";
import { SCENARIOS_IT_XE, type ScenarioInfo } from "./scenarios";
import { withTraffic } from "./traffic";
import type { LawKey } from "@/content/law36";
import { CloudRain } from "lucide-react";
import { dynMistakes, dynPercent, hubScore } from "./score";
import { useTx } from "@/i18n/tx";

const GheTaiXeGame = lazy(() => import("../ghe-tai-xe/Game"));

const WARM_ID = "khoi-dong";
const PAGE_LABEL = "Góc nhìn đa tình huống";

type Stage = { kind: "hub" } | { kind: "warm" } | { kind: "dyn"; id: string };
/** Kết quả tốt nhất của từng mục (theo id). */
type Best = Record<string, { score: number; mistakes: Mistake[]; plays: number }>;

const ICONS: Record<string, ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  "re-phai-xe-dap": CornerUpRight,
  "lui-xe-em-nho": Undo2,
  "xe-buyt-don-hoc-sinh": Bus,
  "container-vao-cua": Truck,
  "xe-bon-chuyen-lan": ArrowLeftRight,
  "cong-truong-tan-hoc": School,
  "khoi-hanh-den-do": Footprints,
  "ban-dem-re-phai": Moon,
};

export default function GocNhinGame({ elapsed, onFinish, onExit }: GameProps) {
  const tx = useTx("gocNhin");
  const scenarios = SCENARIOS_IT_XE;
  const itemCount = 1 + scenarios.length;
  const [stage, setStage] = useState<Stage>({ kind: "hub" });
  const [best, setBest] = useState<Best>({});
  // Chế độ: Ít xe (chỉ người, xe của tình huống) / Nhiều xe (thêm dòng xe nền theo đèn – traffic.ts)
  const [busy, setBusy] = useState(false);
  const busyScenarios = useMemo(() => (busy ? scenarios.map(withTraffic) : null), [busy, scenarios]);
  // Trời mưa: chỉ đổi hình vẽ (mưa, trời u ám) + lời nhắc + căn cứ luật về trời mưa – mô phỏng, điểm giữ nguyên
  const [rain, setRain] = useState(false);
  const withRain = useCallback(
    (sc: ScenarioInfo): ScenarioInfo =>
      rain
        ? {
            ...sc,
            rain: true,
            laws: [...new Set<LawKey>([...sc.laws, "D12_K3_M", "D20_K1"])],
          }
        : sc,
    [rain],
  );

  const record = useCallback((id: string, score: number, mistakes: Mistake[]) => {
    setBest((b) => {
      const old = b[id];
      const keep: { score: number; mistakes: Mistake[] } = old && old.score > score ? old : { score, mistakes, plays: 0 };
      return { ...b, [id]: { ...keep, plays: (old?.plays ?? 0) + 1 } };
    });
    setStage({ kind: "hub" });
  }, []);

  const toHub = useCallback(() => setStage({ kind: "hub" }), []);
  const played = Object.values(best);
  const score = hubScore(
    played.map((x) => x.score),
    itemCount,
  );

  function finish() {
    const missing = itemCount - played.length;
    if (missing > 0 && !window.confirm(tx("Còn {n} tình huống chưa chơi (tính 0 điểm). Kết thúc và lưu điểm {diem}/100?", { n: missing, diem: score }))) return;
    onFinish({ score, mistakes: played.flatMap((x) => x.mistakes) });
  }

  function exit() {
    if (played.length === 0 || window.confirm(tx("Thoát? Các tình huống đã chơi trong lượt này sẽ không được lưu điểm."))) onExit();
  }

  // Danh sách + khởi động dùng xe tải (như màn "Ngồi ghế tài xế"); tình huống động tự đặt xe của mình (DynGame)
  if (stage.kind !== "dyn") setHeavy(DEFAULT_HEAVY);
  if (stage.kind === "warm") {
    return (
      <Suspense fallback={<Spinner />}>
        <GheTaiXeGame elapsed={elapsed} onFinish={(r) => record(WARM_ID, r.score, r.mistakes)} onExit={toHub} />
      </Suspense>
    );
  }
  if (stage.kind === "dyn") {
    const base = (busyScenarios ?? scenarios).find((s) => s.id === stage.id);
    const sc = base && withRain(base);
    if (sc) {
      return (
        <DynGame
          key={`${busy ? "nhieu" : "it"}:${rain ? "mua" : "quang"}:${sc.id}`}
          sc={sc}
          partLabel={PAGE_LABEL}
          elapsed={elapsed}
          onDone={(r) => record(sc.id, dynPercent(sc, r), dynMistakes(sc, r))}
          onExit={toHub}
        />
      );
    }
  }

  return (
    <div className="fixed inset-0 overflow-y-auto bg-cream">
      <HazardBar />
      <div className="mx-auto max-w-4xl px-4 pb-32 pt-4 md:pt-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={exit}
            aria-label={tx("Thoát màn chơi")}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-ink/10"
          >
            <X className="size-6" aria-hidden />
          </button>
          <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx(PAGE_LABEL)}</p>
        </div>

        <div className="mt-3 flex items-center gap-4">
          <Mascot mood="think" className="h-20 w-auto shrink-0 md:h-24" />
          <div>
            <h1 className="text-2xl md:text-3xl">{tx("Chọn tình huống để học")}</h1>
            <p className="mt-1 text-muted">
              {tx("Không cần theo thứ tự – chọn tình huống bạn chưa biết, chơi lại bao nhiêu lần cũng được. Điểm tính lần cao nhất của mỗi tình huống.")}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div role="group" aria-label={tx("Chế độ tình huống")} className="flex gap-1 rounded-full bg-white p-1 shadow-sm">
            {(
              [
                [false, "Ít xe"],
                [true, "Nhiều xe"],
              ] as const
            ).map(([v, label]) => (
              <button
                key={label}
                type="button"
                aria-pressed={busy === v}
                onClick={() => setBusy(v)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-extrabold ${busy === v ? "bg-ink text-white" : "text-ink hover:bg-cream"}`}
              >
                <Users className="size-4" aria-hidden /> {tx(label)}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={rain}
            onClick={() => setRain((r) => !r)}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-extrabold ${rain ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-primary"}`}
          >
            <CloudRain className="size-4" aria-hidden /> {tx("Trời mưa")}
          </button>
          <p className="min-w-0 text-sm text-muted sm:flex-1">
            {busy
              ? tx(
                  "Nhiều xe: thêm dòng xe ô tô, xe máy, xe buýt, xe bồn… dừng đèn đỏ, xếp hàng, chờ người qua đường – khó quan sát hơn. Xem lại có thể ngồi vào xe khác để xem gương của họ.",
                )
              : tx("Ít xe: chỉ những người, xe thuộc tình huống – dễ tập trung quan sát gương. Xe nào cũng có gương chiếu hậu.")}
          </p>
        </div>

        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          <Card
            id={WARM_ID}
            Icon={Armchair}
            tag={tx("Đứng yên · 5 tình huống")}
            title={tx("Khởi động – Ngồi ghế tài xế")}
            blurb={tx("Xe tải đứng yên. Nhìn kính chắn gió và cả 3 gương, chạm vào mọi xe máy bạn thấy – rồi xem từ trên cao xe nào tài xế không thể thấy.")}
            best={best[WARM_ID]}
            onPlay={() => setStage({ kind: "warm" })}
          />
          {scenarios.map((sc: ScenarioInfo) => (
            <Card
              key={sc.id}
              id={sc.id}
              Icon={ICONS[sc.id] ?? TrafficCone}
              tag={`${busy ? tx("Nhiều xe") : tx("Ít xe")} · ${tx(HEAVY[sc.heavy].name)}${sc.night ? ` · ${tx("ban đêm")}` : ""}${rain ? ` · ${tx("mưa")}` : ""}`}
              title={tx(sc.title)}
              blurb={tx(sc.blurb)}
              best={best[sc.id]}
              onPlay={() => setStage({ kind: "dyn", id: sc.id })}
            />
          ))}
        </ul>
      </div>

      {/* Thanh dưới: điểm lượt + nộp điểm */}
      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-extrabold tabular-nums">{tx("Điểm: {n}/100", { n: score })}</p>
            <p className="text-sm text-muted">
              {tx("Đã chơi {n}/{tong}", { n: played.length, tong: itemCount })}
              <span className="hidden sm:inline"> {tx("tình huống · chưa chơi tính 0 điểm")}</span>
            </p>
          </div>
          <Button onClick={finish} disabled={played.length === 0}>
            <Flag className="size-5" aria-hidden /> <span className="hidden sm:inline">{tx("Kết thúc và lưu điểm")}</span>
            <span className="sm:hidden">{tx("Lưu điểm")}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Card({
  id,
  Icon,
  tag,
  title,
  blurb,
  best,
  onPlay,
}: {
  id: string;
  Icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  tag: string;
  title: string;
  blurb: string;
  best?: { score: number; plays: number };
  onPlay: () => void;
}) {
  const tx = useTx("gocNhin");
  const done = !!best;
  return (
    <li className={`card flex flex-col p-5 ${done ? "ring-2 ring-safe" : ""}`} data-item={id}>
      <div className="flex items-start gap-3">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft">
          <Icon className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">{tag}</p>
          <h2 className="text-lg leading-snug">{title}</h2>
        </div>
      </div>
      <p className="mt-3 flex-1 text-[15px]">{blurb}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        {done ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-safe-soft px-3 py-1 text-sm font-bold text-safe-ink">
            <CircleCheck className="size-4" aria-hidden /> {tx("Đã chơi · {n} điểm", { n: best.score })}
          </span>
        ) : (
          <span className="text-sm font-bold text-muted">{tx("Chưa chơi")}</span>
        )}
        <Button variant={done ? "secondary" : "primary"} onClick={onPlay}>
          {done ? <RotateCcw className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />} {done ? tx("Chơi lại") : tx("Chơi")}
        </Button>
      </div>
    </li>
  );
}
