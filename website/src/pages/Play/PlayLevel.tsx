import { Navigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft, Hammer } from "lucide-react";
import { getLevel, LEVEL_GAMES } from "@/game/levels";
import { LevelShell } from "@/game/LevelShell";
import { Mascot } from "@/components/Mascot";
import { HazardBar, LinkButton } from "@/components/ui";
import { DEFAULT_HEAVY, LEVEL_HEAVY_IDS, useHeavy, type HeavyId } from "@/game/logic/heavy";
import { useTx } from "@/i18n/tx";

export default function PlayLevel() {
  const { levelId } = useParams();
  const level = getLevel(levelId);
  const [params] = useSearchParams();
  const tx = useTx("choi");
  // Xe lớn của màn chơi: chọn ở màn hình giới thiệu (?xe=…, 6 loại – GĐ5), mặc định xe tải
  const xe = params.get("xe");
  useHeavy(level?.chooseVehicle && xe && (LEVEL_HEAVY_IDS as readonly string[]).includes(xe) ? (xe as HeavyId) : DEFAULT_HEAVY);
  if (!level) return <Navigate to="/choi" replace />;

  const Game = LEVEL_GAMES[level.id];
  if (level.status !== "open" || !Game) {
    return (
      <div className="fixed inset-0 overflow-y-auto bg-cream">
        <HazardBar />
        <div className="mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-4 px-4 py-10 text-center">
          <Mascot mood="think" className="h-36 w-auto" />
          <Hammer className="size-8" aria-hidden />
          <h1 className="text-3xl">{tx("“{ten}” đang được xây dựng", { ten: tx(level.title) })}</h1>
          <p className="text-muted">{tx(level.lesson)}</p>
          <LinkButton to="/choi" variant="secondary">
            <ArrowLeft className="size-5" aria-hidden /> {tx("Về bản đồ")}
          </LinkButton>
        </div>
      </div>
    );
  }

  // đổi xe → dựng lại màn (vị trí, đáp án tính theo hình học xe mới)
  return <LevelShell key={xe ?? DEFAULT_HEAVY} config={level} Game={Game} />;
}
