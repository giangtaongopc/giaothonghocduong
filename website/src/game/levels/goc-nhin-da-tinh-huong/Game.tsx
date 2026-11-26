// Màn "Góc nhìn đa tình huống": Phần 1 khởi động (nguyên màn "Ngồi ghế tài xế", không sửa) → Phần 2 tình huống động
// chế độ "Ít xe" → nộp điểm thang 100 (score.ts).

import { lazy, Suspense, useCallback, useRef, useState } from "react";
import { ArrowRight, Armchair, CircleCheck, Users, X } from "lucide-react";
import type { GameProps } from "../../LevelShell";
import type { Mistake } from "../../logic/scoring";
import { Button, HazardBar, Spinner } from "@/components/ui";
import { Mascot } from "@/components/Mascot";
import { DynGame } from "./DynGame";
import { SCENARIOS_IT_XE, type ScenarioInfo } from "./scenarios";
import { dynMistakes, totalScore, type DynResult } from "./score";

const GheTaiXeGame = lazy(() => import("../ghe-tai-xe/Game"));

type Stage = { kind: "intro1" } | { kind: "warm" } | { kind: "intro2" } | { kind: "dyn"; i: number };

export default function GocNhinGame({ elapsed, onFinish, onExit }: GameProps) {
  // Chỉ khi chạy thử trên máy (npm run dev): ?phan=2 vào thẳng Phần 2 để kiểm tra nhanh – bản web thật bỏ qua tham số này
  const [stage, setStage] = useState<Stage>(() =>
    import.meta.env.DEV && new URLSearchParams(window.location.search).get("phan") === "2" ? { kind: "intro2" } : { kind: "intro1" },
  );
  const warm = useRef<{ score: number; mistakes: Mistake[] }>({ score: 0, mistakes: [] });
  const dyn = useRef<{ sc: ScenarioInfo; r: DynResult }[]>([]);
  const scenarios = SCENARIOS_IT_XE;

  const onWarm = useCallback((r: { score: number; mistakes: Mistake[] }) => {
    warm.current = r;
    setStage({ kind: "intro2" });
  }, []);

  const onDyn = useCallback(
    (i: number, r: DynResult) => {
      dyn.current = [...dyn.current.filter((x) => x.r.scenarioId !== r.scenarioId), { sc: scenarios[i], r }];
      if (i + 1 < scenarios.length) return setStage({ kind: "dyn", i: i + 1 });
      onFinish({
        score: totalScore(warm.current.score, dyn.current),
        mistakes: [...warm.current.mistakes, ...dyn.current.flatMap((x) => dynMistakes(x.sc, x.r))],
      });
    },
    [scenarios, onFinish],
  );

  function exit() {
    if (window.confirm("Thoát màn chơi? Lượt này sẽ không được tính điểm.")) onExit();
  }

  if (stage.kind === "warm") {
    return (
      <Suspense fallback={<Spinner />}>
        <GheTaiXeGame elapsed={elapsed} onFinish={onWarm} onExit={onExit} />
      </Suspense>
    );
  }
  if (stage.kind === "dyn") {
    const i = stage.i;
    return (
      <DynGame
        key={scenarios[i].id}
        sc={scenarios[i]}
        index={i}
        total={scenarios.length}
        partLabel="Phần 2 – Tình huống động"
        elapsed={elapsed}
        onDone={(r) => onDyn(i, r)}
        onExit={onExit}
      />
    );
  }

  const first = stage.kind === "intro1";
  return (
    <div className="fixed inset-0 overflow-y-auto bg-cream">
      <HazardBar />
      <div className="mx-auto flex min-h-[calc(100%-8px)] max-w-xl flex-col px-4 py-6">
        <button
          type="button"
          onClick={exit}
          aria-label="Thoát màn chơi"
          className="inline-flex size-11 items-center justify-center self-start rounded-full hover:bg-ink/10"
        >
          <X className="size-6" aria-hidden />
        </button>
        <div className="mt-2 flex flex-1 flex-col justify-center">
          <div className="card p-6 md:p-8">
            <div className="flex items-center gap-4">
              <Mascot mood={first ? "smile" : "think"} className="h-24 w-auto shrink-0" />
              <div>
                <p className="text-sm font-bold uppercase tracking-wide text-muted">{first ? "Phần 1/2" : "Phần 2/2"}</p>
                <h1 className="text-2xl md:text-3xl">{first ? "Khởi động – Ngồi ghế tài xế" : "Tình huống động"}</h1>
              </div>
            </div>
            {first ? (
              <ul className="mt-5 grid gap-2 text-[17px]">
                <li className="flex gap-2">
                  <Armchair className="mt-0.5 size-5 shrink-0" aria-hidden /> 5 tình huống đứng yên: nhìn kính chắn gió và cả 3 gương, chạm vào mọi xe máy bạn
                  thấy.
                </li>
                <li className="flex gap-2">
                  <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden /> Xem từ trên cao: xe nào tài xế không thể thấy dù đã nhìn kỹ.
                </li>
              </ul>
            ) : (
              <>
                <p className="mt-5 rounded-2xl bg-safe-soft p-3 font-bold text-safe-ink">Xong Phần 1: {warm.current.score}/100 điểm khởi động.</p>
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-sm font-bold text-white">
                  <Users className="size-4" aria-hidden /> Chế độ: Ít xe
                </p>
                <ul className="mt-3 grid gap-2 text-[17px]">
                  <li>• Đèn tín hiệu đổi màu thật, người đi đường chạy thật – dừng khi đèn đỏ, đi khi đèn xanh. Mọi xe hai bánh đều có gương chiếu hậu.</li>
                  <li>• Theo dõi kính và cả 3 gương, chạm vào người bạn thấy – có người vừa hiện trong gương rồi “biến mất”.</li>
                  <li>• Tự bấm cho xe rẽ / lùi khi chắc chắn an toàn. Sau đó xem lại từ trên cao.</li>
                </ul>
                <p className="mt-3 text-sm text-muted">
                  {scenarios.length} tình huống: {scenarios.map((s) => s.short).join(" · ")}.
                </p>
              </>
            )}
            <Button size="lg" className="mt-6 w-full" onClick={() => setStage(first ? { kind: "warm" } : { kind: "dyn", i: 0 })}>
              {first ? "Bắt đầu Phần 1" : "Bắt đầu Phần 2"} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
