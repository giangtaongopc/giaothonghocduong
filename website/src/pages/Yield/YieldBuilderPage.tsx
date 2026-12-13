// Trang công khai "Tự dựng ngã tư" (trình diễn, không lưu): đặt biển, đèn, người điều khiển, xe → máy giải theo luật.
// Thẻ thứ hai "Câu trong đề thi": câu thứ tự nhường đường Chương VI bộ 600 câu dựng lại 3D (?de=<số câu>).
// Thẻ thứ ba "Ví dụ của luật": từng khoản luật + cảnh cho xe chạy (?vd=<mã>); mở sang Tự dựng bằng ?dung=<cảnh>.
// Thẻ thứ tư "Tình huống của bạn": học sinh gõ tình huống → luật áp dụng + cho xe chạy (?th=<câu>).
// Thẻ thứ năm "Đoạn đường": gần trường học / công trường / xe chữa cháy tới đám cháy – cho xe chạy theo luật (?dd=<tình huống>).
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router";
import { BookOpenCheck, MessageSquareText, Milestone, Scale, Wrench } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { YieldBuilder } from "@/yield/YieldBuilder";
import { useTx } from "@/i18n/tx";
import type { BuilderCfg } from "@/yield/builderModel";
import { dungParam } from "@/yield/lawExamples";

const YieldYourSituation = lazy(() => import("@/yield/YieldYourSituation").then((m) => ({ default: m.YieldYourSituation })));
const YieldLawExamples = lazy(() => import("@/yield/YieldLawExamples").then((m) => ({ default: m.YieldLawExamples })));
const YieldRoadCases = lazy(() => import("@/yield/road/YieldRoadCases").then((m) => ({ default: m.YieldRoadCases })));
const YieldOfficial = lazy(() => import("@/yield/YieldOfficial").then((m) => ({ default: m.YieldOfficial })));

type Tab = "tu-dung" | "de-thi" | "vi-du" | "tinh-huong" | "duong";
/** Tham số đường dẫn riêng của từng thẻ. */
const PARAMS: Record<Tab, string[]> = { "tu-dung": ["ma", "muc", "dung"], "de-thi": ["de"], "vi-du": ["vd"], "tinh-huong": ["th"], duong: ["dd"] };

export default function YieldBuilderPage() {
  const tx = useTx("nhuongDuong");
  const [tab, setTab] = useState<Tab>(() => {
    const p = new URLSearchParams(window.location.search);
    return p.has("de") ? "de-thi" : p.has("vd") ? "vi-du" : p.has("th") ? "tinh-huong" : p.has("dd") ? "duong" : "tu-dung";
  });
  // đổi thẻ: bỏ tham số của thẻ khác khỏi đường dẫn, đặt tham số mới (nếu có) – thẻ mới đọc đường dẫn khi mở
  const [mount, setMount] = useState(0);
  const choose = (t: Tab, set?: [string, string]) => {
    const u = new URL(window.location.href);
    for (const x of Object.values(PARAMS).flat()) if (!PARAMS[t].includes(x) || set) u.searchParams.delete(x);
    if (set) u.searchParams.set(set[0], set[1]);
    window.history.replaceState(window.history.state, "", u);
    setTab(t);
    setMount((m) => m + 1);
    if (set) window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openBuilder = (cfg: BuilderCfg, lightKey?: string) => choose("tu-dung", ["dung", dungParam(cfg, lightKey)]);
  return (
    <>
      <PageHeader
        eyebrow={tx("Mô phỏng theo Luật 36/2024")}
        title={tx("Mô phỏng tình huống giao thông")}
        intro={tx(
          "Dựng tình huống trên đường – ngã tư, gần trường học, công trường, xe ưu tiên – rồi cho xe chạy theo luật: xem xe nào đi trước, xe nào phải nhường và vì sao, kèm căn cứ Luật 36/2024 và QCVN 41:2024.",
        )}
      />
      {/* giãn hết bề ngang màn hình: cảnh 3D lớn + cột bảng chọn bên phải */}
      <div className="mx-auto w-full max-w-[1920px] px-4 py-6 lg:px-6">
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={tx("Chế độ")}>
          {(
            [
              ["tu-dung", "Tự dựng tình huống", Wrench],
              ["de-thi", "Câu trong đề thi (bộ 600 câu)", BookOpenCheck],
              ["vi-du", "Ví dụ của luật", Scale],
              ["tinh-huong", "Tình huống của bạn", MessageSquareText],
              ["duong", "Đoạn đường", Milestone],
            ] as const
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => choose(k)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 font-extrabold transition-colors ${tab === k ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/40"}`}
            >
              <Icon className="size-5" aria-hidden /> {tx(label)}
            </button>
          ))}
        </div>
        {tab === "tu-dung" ? (
          <YieldBuilder key={mount} />
        ) : (
          <Suspense fallback={<p className="text-muted">{tx("Đang tải…")}</p>}>
            {tab === "de-thi" ? (
              <YieldOfficial key={mount} />
            ) : tab === "duong" ? (
              <YieldRoadCases key={mount} />
            ) : tab === "tinh-huong" ? (
              <YieldYourSituation key={mount} onOpenBuilder={openBuilder} />
            ) : (
              <YieldLawExamples key={mount} onOpenExam={(so) => choose("de-thi", ["de", String(so)])} onOpenBuilder={openBuilder} />
            )}
          </Suspense>
        )}
        <p className="mt-4 text-sm text-muted">
          {tx("Muốn luyện tập?")}{" "}
          <Link to="/nhuong-duong" className="underline">
            {tx("Xe nào đi trước?")}
          </Link>
        </p>
      </div>
    </>
  );
}
