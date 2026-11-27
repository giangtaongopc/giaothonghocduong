// /goc-nhin-da-tinh-huong – màn "Góc nhìn đa tình huống" (trang riêng, không nằm trên bản đồ 3 trạm /choi).
// Dùng khung màn chơi chung (giới thiệu → chơi → kết quả, nộp điểm qua máy chủ như các màn khác). Xe lớn KHÔNG đặt ở đây:
// mỗi tình huống một loại xe (Game.tsx / DynGame.tsx gọi setHeavy) – trang vẽ lại giữa chừng không được đổi xe về xe tải.

import { lazy } from "react";
import { LevelShell } from "@/game/LevelShell";
import { LEVEL } from "@/game/levels/goc-nhin-da-tinh-huong/config";

const Game = lazy(() => import("@/game/levels/goc-nhin-da-tinh-huong/Game"));

export default function GocNhinDaTinhHuong() {
  return <LevelShell config={LEVEL} Game={Game} home={{ to: "/choi", label: "Góc nhìn tài xế", eyebrow: "Thử thách mới" }} />;
}
