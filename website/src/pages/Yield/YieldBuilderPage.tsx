// Trang công khai "Tự dựng ngã tư" (trình diễn, không lưu): đặt biển, đèn, người điều khiển, xe → máy giải theo luật.
// Thẻ thứ hai "Câu trong đề thi": câu thứ tự nhường đường Chương VI bộ 600 câu dựng lại 3D (?de=<số câu>).
import { lazy, Suspense, useState } from "react";
import { Link } from "react-router";
import { BookOpenCheck, Wrench } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { YieldBuilder } from "@/yield/YieldBuilder";
import { useTx } from "@/i18n/tx";

const YieldOfficial = lazy(() => import("@/yield/YieldOfficial").then((m) => ({ default: m.YieldOfficial })));

type Tab = "tu-dung" | "de-thi";

export default function YieldBuilderPage() {
  const tx = useTx("nhuongDuong");
  const [tab, setTab] = useState<Tab>(() => (new URLSearchParams(window.location.search).has("de") ? "de-thi" : "tu-dung"));
  const choose = (t: Tab) => {
    setTab(t);
    // bỏ tham số của thẻ kia khỏi đường dẫn
    const u = new URL(window.location.href);
    for (const k of t === "de-thi" ? ["ma", "muc"] : ["de"]) u.searchParams.delete(k);
    window.history.replaceState(window.history.state, "", u);
  };
  return (
    <>
      <PageHeader
        eyebrow={tx("Thử thách nhường đường")}
        title={tx("Tự dựng ngã tư")}
        intro={tx(
          "Đặt biển báo, đèn, người điều khiển giao thông và các xe – bấm Giải để xem thứ tự đi, lời giải từng bước kèm căn cứ Luật 36/2024 và QCVN 41:2024.",
        )}
      />
      {/* giãn hết bề ngang màn hình: cảnh 3D lớn + cột bảng chọn bên phải */}
      <div className="mx-auto w-full max-w-[1920px] px-4 py-6 lg:px-6">
        <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={tx("Chế độ")}>
          {(
            [
              ["tu-dung", "Tự dựng tình huống", Wrench],
              ["de-thi", "Câu trong đề thi (bộ 600 câu)", BookOpenCheck],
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
          <YieldBuilder />
        ) : (
          <Suspense fallback={<p className="text-muted">{tx("Đang tải…")}</p>}>
            <YieldOfficial />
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
