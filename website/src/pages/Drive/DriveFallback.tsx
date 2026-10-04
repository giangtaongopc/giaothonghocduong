// Chế độ dự phòng của chế độ lái (đặc tả mục 10): máy không có WebGL, máy quá chậm, hoặc trình duyệt tắt đồ hoạ
// 3D giữa chừng → không để màn hình trắng: sơ đồ tĩnh vùng tài xế không thấy (tính từ cùng hình học tầm nhìn của
// trò chơi) + bài học bằng chữ + đường dẫn tới các trang chạy được không cần 3D.

import { Link } from "react-router";
import { ArrowLeft, BookOpen, Eye, Play, RotateCcw } from "lucide-react";
import { Button, HazardBar } from "@/components/ui";
import { DriverViewDiagram } from "@/game/drive/DriverViewDiagram";
import type { DriveRole } from "@/game/logic/scoring";

export type FallbackReason = "no-webgl" | "slow" | "lost";

const TITLES: Record<FallbackReason, { title: string; text: string }> = {
  "no-webgl": {
    title: "Máy chưa chạy được chế độ lái 3D",
    text: "Trình duyệt này không hỗ trợ WebGL nên không vẽ được góc nhìn người lái. Bạn vẫn học được điều quan trọng nhất qua sơ đồ dưới đây.",
  },
  slow: {
    title: "Máy đang chạy quá chậm cho chế độ lái 3D",
    text: "Đồ hoạ đã ở mức thấp nhất mà hình vẫn giật. Bạn có thể xem bản tóm tắt dưới đây, hoặc vẫn chơi tiếp bản 3D.",
  },
  lost: {
    title: "Trình duyệt vừa tắt đồ hoạ 3D",
    text: "Việc này hay xảy ra khi máy thiếu bộ nhớ. Đóng bớt các thẻ khác rồi bấm Thử lại, hoặc xem bản tóm tắt dưới đây.",
  },
};

export const ROLE_LESSONS: Record<DriveRole, string[]> = {
  motorbike: [
    "🪞 Nhìn gương và bật xi nhan TRƯỚC khi chuyển làn.",
    "🚛 Đừng chạy song song sát bên hông xe container.",
    "↪️ Giữ khoảng cách khi xe lớn bật xi nhan rẽ – chờ xe rẽ xong rồi mới đi.",
  ],
  container: [
    "🚛 Ngồi cao vẫn không thấy hết: xe máy sát đầu xe khuất dưới táp-lô.",
    "🪞 Bên phải xa tài xế – chủ yếu chỉ thấy qua gương, rất dễ sót xe máy.",
    "↪️ Khi rẽ, đuôi rơ-moóc cắt vào phía trong cua – nhìn kỹ gương phải trước khi rẽ.",
  ],
};

export function DriveFallback({
  reason,
  role,
  onContinue,
  onRetry,
}: {
  reason: FallbackReason;
  role: DriveRole;
  /** Máy chậm: vẫn chơi bản 3D. */
  onContinue?: () => void;
  /** Mất đồ hoạ 3D: dựng lại cảnh. */
  onRetry?: () => void;
}) {
  const t = TITLES[reason];
  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-cream">
      <HazardBar />
      <div className="mx-auto grid max-w-3xl gap-6 px-4 py-8">
        <section className="card p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl">{t.title}</h1>
          <p className="mt-3 text-muted">{t.text}</p>
          {(onContinue || onRetry) && (
            <div className="mt-5 flex flex-wrap gap-3">
              {onRetry && (
                <Button onClick={onRetry}>
                  <RotateCcw className="size-5" aria-hidden /> Thử lại
                </Button>
              )}
              {onContinue && (
                <Button variant="secondary" onClick={onContinue}>
                  <Play className="size-5" aria-hidden /> Vẫn chơi bản 3D
                </Button>
              )}
            </div>
          )}
        </section>

        <section className="card grid gap-6 p-6 md:grid-cols-[minmax(0,15rem)_1fr] md:p-8" aria-labelledby="so-do-vung-mu">
          <DriverViewDiagram className="mx-auto max-h-[70vh] w-full max-w-[15rem] rounded-2xl" />
          <div>
            <h2 id="so-do-vung-mu" className="text-xl">
              Tài xế xe container không thấy những chỗ nào?
            </h2>
            <p className="mt-2">
              Sơ đồ nhìn từ trên xuống, tính từ đúng tầm nhìn của buồng lái trong trò chơi: qua kính chắn gió, hai gương lớn và gương cầu lồi nhỏ bên phải. Chỉ tô vùng sát quanh thân xe – chỗ xe máy hay đi cạnh xe lớn.
            </p>
            <ul className="mt-3 grid gap-2">
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block size-4 shrink-0 rounded-sm bg-[#E5383B]" aria-hidden /> Ô đỏ: xe máy ở đây thì tài xế KHÔNG thấy – cả qua kính lẫn qua gương.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-block size-4 shrink-0 rounded-sm bg-[#FF922B]" aria-hidden /> Ô cam: chỉ thấy qua gương cầu lồi nhỏ – rất dễ bỏ sót.
              </li>
            </ul>
            <h3 className="mt-5 text-lg">{role === "motorbike" ? "Khi đi xe máy" : "Khi ngồi ghế tài xế"}</h3>
            <ul className="mt-2 grid gap-2 rounded-2xl bg-primary-soft p-4 font-bold">
              {ROLE_LESSONS[role].map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </section>

        <nav className="grid gap-3 sm:grid-cols-2" aria-label="Học tiếp không cần 3D">
          <Link to="/chuyen-de/diem-mu" className="card flex min-h-14 items-center gap-3 p-4 font-bold hover:bg-white">
            <Eye className="size-6 shrink-0" aria-hidden /> Chuyên đề Điểm mù (có bản 2D)
          </Link>
          <Link to="/kien-thuc/diem-mu-xe-lon" className="card flex min-h-14 items-center gap-3 p-4 font-bold hover:bg-white">
            <BookOpen className="size-6 shrink-0" aria-hidden /> Bài học: Điểm mù của xe lớn
          </Link>
          <Link to="/choi/lai-xe/demo" className="card flex min-h-14 items-center gap-3 p-4 font-bold hover:bg-white">
            <Eye className="size-6 shrink-0" aria-hidden /> Xem dòng xe từ trên cao (bản 2D)
          </Link>
          <Link to="/choi/lai-xe" className="card flex min-h-14 items-center gap-3 p-4 font-bold hover:bg-white">
            <ArrowLeft className="size-6 shrink-0" aria-hidden /> Chọn vai khác
          </Link>
        </nav>
      </div>
    </div>
  );
}
