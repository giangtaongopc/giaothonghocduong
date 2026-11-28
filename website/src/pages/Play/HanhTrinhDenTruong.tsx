// /hanh-trinh-den-truong – "My journey to school – Hành trình đến trường" (GĐ1 bản thử, chưa có trên menu).
// Tải chậm: Three.js và dữ liệu bản đồ chỉ tải khi vào trang này.

import { lazy, Suspense } from "react";

const JourneyGame = lazy(() => import("@/journey/ui/JourneyGame"));

export default function HanhTrinhDenTruong() {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-50 flex items-center justify-center bg-[#BFD7EA] font-extrabold text-ink">Đang tải trò chơi…</div>}>
      <JourneyGame />
    </Suspense>
  );
}
