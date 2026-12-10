// Phần "Tình huống thực tế" + tx("Tự tay mô phỏng") của bài học: dùng lại các phần đã làm ở chuyên đề / luyện tập (mũ 3D,
// bóc tách xe, ghép biển – ghép xe, xe nào đi trước, vùng mù xe lớn, tình huống 3D). Mỗi khối chỉ tải + dựng 3D khi cuộn
// tới gần – bài học vẫn mở nhanh, máy yếu không phải chạy nhiều cảnh 3D cùng lúc.
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Spinner } from "@/components/ui";
import type { LessonPractice as PracticeKind } from "@/content/types";
import { useTx } from "@/i18n/tx";

const InlineSituations = lazy(() => import("@/pages/Situations/SituationPage").then((m) => ({ default: m.InlineSituations })));
const HelmetExplorer = lazy(() => import("@/pages/Topic/Helmet").then((m) => ({ default: m.HelmetExplorer })));
const HelmetFit = lazy(() => import("@/helmet/HelmetFit").then((m) => ({ default: m.HelmetFit })));
const LabelCheck = lazy(() => import("@/helmet/LabelCheck").then((m) => ({ default: m.LabelCheck })));
const VehicleExplorer = lazy(() => import("@/pages/Topic/Vehicles").then((m) => ({ default: m.VehicleExplorer })));
const SignVehicleGame = lazy(() => import("@/pages/Topic/VehicleTypes").then((m) => ({ default: m.SignVehicleGame })));
const YieldQuiz = lazy(() => import("@/pages/Yield/YieldPractice").then((m) => ({ default: m.YieldQuiz })));
const LaneDrill = lazy(() => import("@/components/LaneDrill").then((m) => ({ default: m.LaneDrill })));
const BlindSpotExplorer = lazy(() => import("@/components/BlindSpotExplorer").then((m) => ({ default: m.BlindSpotExplorer })));

const PRACTICE: Record<PracticeKind, { title: string; hint: string; to: string; more: string; view: () => ReactNode }> = {
  "sign-vehicle": {
    title: "Ghép biển – ghép xe",
    hint: "Biển này cấm xe nào? Xe này bị biển nào cấm? Bấm thử từng phương án, thấy đúng thì bấm Xác nhận.",
    to: "/chuyen-de/nhan-biet-xe#ghep",
    more: "Xem 17 loại xe 3D",
    view: () => <SignVehicleGame mode="2d" />,
  },
  "e-bike-3d": {
    title: "Bóc tách xe đạp điện 3D",
    hint: "Bấm “Bóc tách”, rồi bấm từng bộ phận: bàn đạp, ắc quy, động cơ… Chú ý bàn đạp – dấu hiệu phân biệt xe đạp điện với xe máy điện.",
    to: "/chuyen-de/cau-tao-xe",
    more: "Mở chuyên đề Cấu tạo xe",
    view: () => <VehicleExplorer initial="xe-dap-dien" />,
  },
  "helmet-fit": {
    title: "Tự tay đội mũ cho đúng",
    hint: "Chỉnh vành mũ, dây quai chữ V và độ chặt quai cằm, rồi bấm “Thử va chạm” xem mũ có nằm yên trên đầu không.",
    to: "/chuyen-de/mu-bao-hiem",
    more: "Mở chuyên đề Mũ bảo hiểm",
    view: () => <HelmetFit />,
  },
  "helmet-3d": {
    title: "Mũ bảo hiểm 3D – bóc tách từng lớp",
    hint: "Xoay mũ, bóc tách các lớp, cắt đôi xem lớp xốp bên trong, mở – gài khóa quai.",
    to: "/chuyen-de/mu-bao-hiem",
    more: "Mở chuyên đề Mũ bảo hiểm",
    view: () => <HelmetExplorer />,
  },
  "helmet-label": {
    title: "Soi nhãn mũ – mũ thật hay mũ thời trang?",
    hint: "Nhìn nhãn và dấu CR để nhận ra mũ đạt quy chuẩn.",
    to: "/chuyen-de/mu-bao-hiem",
    more: "Mở chuyên đề Mũ bảo hiểm",
    view: () => <LabelCheck />,
  },
  yield: {
    title: "Xe nào đi trước?",
    hint: "Mỗi lần một ngã tư mới do máy dựng. Chọn xe đi trước, xem lời giải từng bước theo luật.",
    to: "/nhuong-duong",
    more: "Luyện thêm / xếp hạng",
    view: () => <YieldQuiz />,
  },
  lanes: {
    title: "Chọn làn, chuyển làn đúng luật",
    hint: "Bấm vào làn xe của em phải đi, rồi chọn những việc phải làm khi chuyển làn. Mỗi câu có trích luật để xem lại.",
    to: "/chuyen-de/nhan-biet-xe",
    more: "Xe nào là xe thô sơ?",
    view: () => <LaneDrill />,
  },
  "blind-spot": {
    title: "Vùng mù của 6 loại xe lớn",
    hint: "Chọn từng loại xe để xem vùng tài xế không nhìn thấy và cách đứng an toàn.",
    to: "/chuyen-de/diem-mu",
    more: "Xem 3D trong chuyên đề Điểm mù",
    view: () => <BlindSpotExplorer showLink={false} />,
  },
};

/** Chỉ dựng nội dung khi khối sắp cuộn tới (cách 300px). */
function WhenNear({ children, minH }: { children: ReactNode; minH: string }) {
  const tx = useTx("kienThuc");
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") return setNear(true);
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return (
    <div ref={ref} style={near ? undefined : { minHeight: minH }}>
      {near && <Suspense fallback={<Spinner label={tx("Đang tải mô phỏng…")} />}>{children}</Suspense>}
    </div>
  );
}

export function LessonSituations({ ids }: { ids: readonly string[] }) {
  const tx = useTx("kienThuc");
  return (
    <section aria-labelledby="real-cases" className="grid gap-3">
      <div>
        <h2 id="real-cases" className="text-2xl">
          {tx("Tình huống thực tế – em xử lý thế nào?")}
        </h2>
        <p className="text-muted">{tx("Xem cảnh 3D, tới lúc nguy hiểm cảnh dừng lại để em chọn – rồi xem chuyện gì xảy ra với lựa chọn đó.")}</p>
      </div>
      <WhenNear minH="420px">
        <InlineSituations ids={ids} />
      </WhenNear>
    </section>
  );
}

export function LessonPracticeList({ kinds }: { kinds: readonly PracticeKind[] }) {
  const tx = useTx("kienThuc");
  if (kinds.length === 0) return null;
  return (
    <section aria-labelledby="practice" className="grid gap-6">
      <h2 id="practice" className="text-2xl">
        {tx("Tự tay mô phỏng")}
      </h2>
      {kinds.map((k) => {
        const p = PRACTICE[k];
        return (
          <div key={k} className="grid gap-3 rounded-[var(--radius-card)] border border-line bg-white p-4 md:p-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h3 className="text-xl">{tx(p.title)}</h3>
                <p className="text-muted">{tx(p.hint)}</p>
              </div>
              <Link to={p.to} className="inline-flex min-h-11 items-center gap-1 font-bold text-info">
                {tx(p.more)} <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <WhenNear minH="360px">{p.view()}</WhenNear>
          </div>
        );
      })}
    </section>
  );
}
